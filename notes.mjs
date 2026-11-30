import { readdir, readFile, realpath, lstat } from 'node:fs/promises';
import { join, posix, resolve, sep } from 'node:path';
import { parseFrontmatter, renderMarkdown, initMarkdownHighlighter } from './markdown.mjs';

function readImageDimensions(bytes) {
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length >= 10 && /^GIF8[79]a/.test(bytes.subarray(0, 6).toString())) {
    return { width: bytes.readUInt16LE(6), height: bytes.readUInt16LE(8) };
  }
  if (bytes.length >= 30 && bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP') {
    const chunk = bytes.subarray(12, 16).toString();
    if (chunk === 'VP8X' && bytes.length >= 30) {
      const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
      const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
      return { width, height };
    }
    if (chunk === 'VP8 ' && bytes.length >= 30) {
      return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === 'VP8L' && bytes.length >= 25) {
      const bits = bytes.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const length = bytes.readUInt16BE(offset + 2);
      if ([0xc0, 0xc1, 0xc2, 0xc3].includes(marker) && offset + 9 <= bytes.length) {
        return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }
  return null;
}

function validateId(value, field) {
  if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error(`${field} must be a lowercase stable ID: ${value}`);
  }
}

function validateDate(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${field} must be YYYY-MM-DD: ${value}`);
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${field} is not a valid date: ${value}`);
  }
}

function validateUrl(value, field) {
  const parsed = new URL(value);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error(`${field} must be an http/https URL: ${value}`);
  }
  return parsed.href;
}

async function collectMarkdownFiles(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === '_meta.json' || entry.name === 'assets') continue;
    const relative = prefix ? posix.join(prefix, entry.name) : entry.name;
    const fullPath = join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Linked note content is not supported: ${relative}`);
    if (entry.isDirectory()) {
      files.push(...await collectMarkdownFiles(fullPath, relative));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push({ relative, fullPath });
    }
  }
  return files;
}

export async function loadNotesLibrary(notesDir) {
  await initMarkdownHighlighter();
  let metaConfig = { folders: {} };
  try {
    metaConfig = JSON.parse(await readFile(join(notesDir, '_meta.json'), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { notes: [], folders: new Map(), tree: [] };
  }

  const files = await collectMarkdownFiles(notesDir);
  const notes = [];
  const seenSlugs = new Set();
  const assets = new Map();
  const assetDimensions = new Map();
  const assetRoot = resolve(notesDir, 'assets');

  for (const file of files) {
    const raw = await readFile(file.fullPath, 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const folderPath = posix.dirname(file.relative);
    if (!folderPath || folderPath === '.') {
      throw new Error(`Note must be placed inside a topic folder: ${file.relative}`);
    }
    const defaultSlug = file.relative.split('/').pop().replace(/\.md$/, '');
    const slug = meta.slug || defaultSlug;
    validateId(slug, `note.slug (${file.relative})`);
    if (seenSlugs.has(slug)) throw new Error(`Duplicate note slug: ${slug}`);
    seenSlugs.add(slug);

    if (typeof meta.title !== 'string' || !meta.title.trim()) {
      throw new Error(`note.title is required: ${file.relative}`);
    }
    if (typeof meta.summary !== 'string' || !meta.summary.trim()) {
      throw new Error(`note.summary is required: ${file.relative}`);
    }
    validateDate(meta.date, `note.date (${file.relative})`);
    if (meta.updatedAt !== undefined) {
      validateDate(meta.updatedAt, `note.updatedAt (${file.relative})`);
      if (meta.updatedAt < meta.date) throw new Error(`note.updatedAt precedes date: ${file.relative}`);
    }
    const sourceUrl = meta.sourceUrl ? validateUrl(meta.sourceUrl, `note.sourceUrl (${file.relative})`) : null;
    if (!body.trim()) throw new Error(`Empty note body: ${file.relative}`);
    if (meta.featured !== undefined && typeof meta.featured !== 'boolean') throw new Error(`note.featured must be boolean: ${file.relative}`);
    if (meta.bodyEn !== undefined && (typeof meta.bodyEn !== 'string' || !meta.bodyEn.trim())) throw new Error(`note.bodyEn must be non-empty Markdown: ${file.relative}`);
    const pendingAssets = new Map();
    const resolveImage = value => {
      if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('/') || /[?#\\]/.test(value)) throw new Error(`Note images must be local: ${value}`);
      const source = resolve(notesDir, folderPath, decodeURIComponent(value));
      if (!source.startsWith(`${assetRoot}${sep}`)) throw new Error(`Note image must be inside notes/assets: ${value}`);
      const relative = source.slice(assetRoot.length + 1).split(sep).join('/');
      if (!/^[a-zA-Z0-9/_-]+\.(?:png|jpe?g|gif|webp)$/.test(relative)) throw new Error(`Unsupported note image path: ${value}`);
      const target = `assets/notes/${relative}`;
      pendingAssets.set(target, source);
      return target;
    };
    const rendered = renderMarkdown(body, { resolveImage, pageTitle: meta.title.trim() });
    const renderedEn = meta.bodyEn ? renderMarkdown(meta.bodyEn, { resolveImage, pageTitle: (meta.titleEn || meta.title).trim() }) : null;
    for (const [target, source] of pendingAssets) {
      if ((await lstat(source)).isSymbolicLink() || !(await realpath(source)).startsWith(`${await realpath(assetRoot)}${sep}`)) throw new Error(`Linked note image: ${source}`);
      const bytes = await readFile(source);
      const valid = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || bytes.subarray(0, 3).equals(Buffer.from([255,216,255])) || /^GIF8[79]a/.test(bytes.subarray(0, 6).toString()) || (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP');
      if (!valid) throw new Error(`Invalid image content: ${source}`);
      const dimensions = readImageDimensions(bytes);
      if (dimensions && dimensions.width > 0 && dimensions.height > 0) {
        assetDimensions.set(target, Object.freeze(dimensions));
      }
      assets.set(target, source);
    }

    const folderSegments = folderPath.split('/');
    for (let depth = 1; depth <= folderSegments.length; depth += 1) {
      const segmentPath = folderSegments.slice(0, depth).join('/');
      validateId(folderSegments[depth - 1], 'folder segment');
      if (!metaConfig.folders?.[segmentPath]) {
        throw new Error(`Missing folder metadata in notes/_meta.json for "${segmentPath}"`);
      }
    }

    notes.push(Object.freeze({
      slug,
      folderPath,
      folderSegments: Object.freeze(folderSegments),
      filePath: file.relative,
      title: meta.title.trim(),
      titleEn: typeof meta.titleEn === 'string' && meta.titleEn.trim() ? meta.titleEn.trim() : meta.title.trim(),
      summary: meta.summary.trim(),
      summaryEn: typeof meta.summaryEn === 'string' && meta.summaryEn.trim() ? meta.summaryEn.trim() : meta.summary.trim(),
      date: meta.date,
      updatedAt: meta.updatedAt || null,
      featured: meta.featured === true,
      chineseOnly: !meta.bodyEn,
      sourceLabel: typeof meta.sourceLabel === 'string' && meta.sourceLabel.trim() ? meta.sourceLabel.trim() : null,
      sourceLabelEn: typeof meta.sourceLabelEn === 'string' && meta.sourceLabelEn.trim() ? meta.sourceLabelEn.trim() : null,
      sourceUrl,
      html: rendered.html,
      htmlEn: renderedEn?.html || null,
      headingsEn: renderedEn?.headings || null,
      imageCount: rendered.images.length,
      readingMinutes: rendered.readingMinutes,
      headings: Object.freeze(rendered.headings.map(heading => Object.freeze(heading))),
    }));
  }

  notes.sort((first, second) => {
    const firstDate = first.updatedAt || first.date;
    const secondDate = second.updatedAt || second.date;
    return secondDate.localeCompare(firstDate) || first.slug.localeCompare(second.slug);
  });

  const folderMap = new Map();
  function ensureFolder(folderPath) {
    if (folderMap.has(folderPath)) return folderMap.get(folderPath);
    const info = metaConfig.folders?.[folderPath];
    if (!info) throw new Error(`Missing folder metadata for "${folderPath}"`);
    const parentPath = folderPath.includes('/') ? posix.dirname(folderPath) : null;
    const node = {
      path: folderPath,
      parentPath,
      name: info.name,
      nameEn: info.nameEn || info.name,
      description: info.description || '',
      descriptionEn: info.descriptionEn || info.description || '',
      order: Number.isFinite(info.order) ? info.order : 999,
      children: [],
      notes: [],
      totalCount: 0,
    };
    folderMap.set(folderPath, node);
    if (parentPath) {
      const parent = ensureFolder(parentPath);
      parent.children.push(node);
    }
    return node;
  }

  for (const folderPath of Object.keys(metaConfig.folders || {})) {
    for (const segment of folderPath.split('/')) validateId(segment, 'folder metadata path');
    const info = metaConfig.folders[folderPath];
    if (!info || typeof info.name !== 'string' || !info.name.trim()) throw new Error(`Folder name is required: ${folderPath}`);
    ensureFolder(folderPath);
  }
  for (const note of notes) {
    const folder = ensureFolder(note.folderPath);
    folder.notes.push(note);
  }

  function finalize(node) {
    node.children.sort((first, second) => first.order - second.order || first.path.localeCompare(second.path));
    let count = node.notes.length;
    for (const child of node.children) {
      count += finalize(child);
    }
    node.totalCount = count;
    return count;
  }

  const tree = [...folderMap.values()]
    .filter(node => node.parentPath === null)
    .sort((first, second) => first.order - second.order || first.path.localeCompare(second.path));
  for (const rootNode of tree) finalize(rootNode);

  return { notes: Object.freeze(notes), folders: folderMap, tree: Object.freeze(tree), assets, assetDimensions };
}

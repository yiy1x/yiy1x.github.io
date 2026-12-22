import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import sanitizeHtml from 'sanitize-html';
import { parseDocument } from 'yaml';
import { createHighlighter } from 'shiki';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

const CODE_THEME = 'everforest-light';
const SUPPORTED_LANGS = ['cpp', 'c', 'python', 'bash', 'shell', 'html', 'css', 'javascript', 'typescript', 'json', 'yaml', 'markdown', 'sql', 'diff'];
const LANG_ALIASES = new Map([
  ['c++', 'cpp'],
  ['cxx', 'cpp'],
  ['cc', 'cpp'],
  ['py', 'python'],
  ['python3', 'python'],
  ['sh', 'bash'],
  ['zsh', 'bash'],
  ['shellscript', 'bash'],
  ['js', 'javascript'],
  ['mjs', 'javascript'],
  ['ts', 'typescript'],
  ['yml', 'yaml'],
  ['md', 'markdown'],
  ['htm', 'html'],
  ['xml', 'html'],
]);

let highlighterInstance = null;
let highlighterPromise = null;

export async function initMarkdownHighlighter() {
  if (highlighterInstance) return highlighterInstance;
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({ themes: [CODE_THEME], langs: SUPPORTED_LANGS }).then(instance => {
      highlighterInstance = instance;
      return instance;
    });
  }
  return highlighterPromise;
}

function resolveCodeLanguage(rawInfo) {
  const token = String(rawInfo || '').trim().split(/\s+/)[0].toLowerCase();
  if (!token) return { display: '', shikiLang: 'text' };
  const normalized = LANG_ALIASES.get(token) || token;
  if (SUPPORTED_LANGS.includes(normalized)) return { display: normalized, shikiLang: normalized };
  if (token === 'cobol') return { display: 'text', shikiLang: 'text' };
  return { display: token, shikiLang: 'text' };
}

export function estimateReadingMinutes(source) {
  const withoutUrls = String(source || '').replace(/!\[[^\]]*\]\([^)]+\)/g, ' ').replace(/https?:\/\/\S+/g, ' ');
  const codeBlocks = [];
  const prose = withoutUrls.replace(/```[\s\S]*?```/g, match => {
    codeBlocks.push(match);
    return ' ';
  });
  const cjkChars = (prose.match(/\p{Script=Han}/gu) || []).length;
  const latinWords = (prose.replace(/\p{Script=Han}/gu, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  const codeLines = codeBlocks.reduce((sum, block) => sum + Math.max(0, block.split('\n').length - 2), 0);
  const minutes = Math.round(cjkChars / 340 + latinWords / 200 + codeLines / 35);
  return Math.max(1, minutes);
}

const mathTags = ['math', 'semantics', 'annotation', 'mrow', 'mi', 'mn', 'mo', 'mtext', 'mspace', 'msup', 'msub', 'msubsup', 'mfrac', 'msqrt', 'mroot', 'mover', 'munder', 'munderover', 'mtable', 'mtr', 'mtd', 'mstyle', 'mpadded', 'mphantom', 'menclose'];
const mathAttributes = ['xmlns', 'display', 'encoding', 'mathvariant', 'stretchy', 'fence', 'separator', 'accent', 'accentunder', 'form', 'lspace', 'rspace', 'width', 'height', 'depth', 'columnalign', 'rowalign', 'columnspacing', 'rowspacing', 'columnlines', 'rowlines', 'linethickness', 'displaystyle', 'scriptlevel', 'minsize', 'maxsize'];
const metadataFields = new Set(['slug', 'title', 'titleEn', 'date', 'summary', 'summaryEn', 'sourceLabel', 'sourceLabelEn', 'sourceUrl', 'updatedAt', 'featured', 'bodyEn']);

function safeLink(value) {
  if (!value || /[\u0000-\u0020\\]/.test(value)) return false;
  if (value.startsWith('//')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    try {
      const url = new URL(value);
      return ['https:', 'http:', 'mailto:'].includes(url.protocol) && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  return true;
}

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) throw new Error('Markdown note must start with YAML frontmatter (---)');
  const endIndex = normalized.indexOf('\n---\n', 4);
  if (endIndex < 0) throw new Error('Unterminated YAML frontmatter');
  const document = parseDocument(normalized.slice(4, endIndex), { uniqueKeys: true });
  if (document.errors.length) throw new Error(document.errors.map(error => error.message).join('; '));
  const meta = document.toJS({ maxAliasCount: 0 });
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw new Error('Frontmatter must be a mapping');
  for (const key of Object.keys(meta)) if (!metadataFields.has(key)) throw new Error(`Unknown note metadata: ${key}`);
  return { meta, body: normalized.slice(endIndex + 5) };
}

function normalizeTitleText(value) {
  return String(value || '')
    .replace(/^【[^】]+】\s*/, '')
    .replace(/[\s\u3000：:（）()·—-]+/g, '')
    .toLowerCase();
}

export function renderMarkdown(source, { resolveImage = value => value, pageTitle = '' } = {}) {
  const parser = new MarkdownIt({ html: true, linkify: true, typographer: false });
  parser.validateLink = safeLink;
  parser.use(texmath, { engine: katex, delimiters: ['dollars', 'brackets'], katexOptions: { output: 'mathml', trust: false, strict: 'ignore', maxExpand: 200, maxSize: 20 } });
  const headings = [];
  const images = [];
  parser.core.ruler.push('note-headings', state => {
    if (pageTitle && state.tokens.length >= 3 && state.tokens[0].type === 'heading_open' && state.tokens[0].tag === 'h1') {
      const firstInline = state.tokens[1];
      const firstText = (firstInline.children || []).filter(child => ['text', 'code_inline'].includes(child.type)).map(child => child.content).join('');
      const h1Count = state.tokens.filter(token => token.type === 'heading_open' && token.tag === 'h1').length;
      if (normalizeTitleText(firstText) === normalizeTitleText(pageTitle) || h1Count === 1) {
        state.tokens.splice(0, 3);
      }
    }
    let headingShift = 0;
    if (pageTitle) {
      const rawLevels = state.tokens
        .filter(token => token.type === 'heading_open')
        .map(token => Number(token.tag.slice(1)));
      if (rawLevels.length) {
        const minLevel = Math.min(...rawLevels);
        if (minLevel === 1) headingShift = 1;
        else if (minLevel > 2) headingShift = 2 - minLevel;
      }
    }
    for (let index = 0; index < state.tokens.length; index += 1) {
      const token = state.tokens[index];
      if (token.type !== 'heading_open') continue;
      const rawLevel = Number(token.tag.slice(1));
      const level = pageTitle
        ? Math.min(6, Math.max(2, rawLevel + headingShift))
        : Math.max(2, rawLevel);
      token.tag = `h${level}`;
      state.tokens[index + 2].tag = token.tag;
      const inline = state.tokens[index + 1];
      const text = (inline.children || []).filter(child => ['text', 'code_inline'].includes(child.type)).map(child => child.content).join('');
      const id = `sec-${headings.length + 1}`;
      token.attrSet('id', id);
      headings.push({ level, id, text });
    }
  });
  const fence = parser.renderer.rules.fence;
  parser.renderer.rules.fence = (tokens, index, options, environment, renderer) => {
    const { display, shikiLang } = resolveCodeLanguage(tokens[index].info);
    const code = tokens[index].content;
    const header = `<div class="code-header"><span class="code-lang">${escapeHtml(display || 'text')}</span><button type="button" class="code-copy" aria-label="Copy code">复制</button></div>`;
    if (highlighterInstance && shikiLang !== 'text') {
      const highlighted = highlighterInstance.codeToHtml(code.replace(/\n$/, ''), { lang: shikiLang, theme: CODE_THEME });
      return `<div class="code-block">${header}${highlighted}</div>`;
    }
    return `<div class="code-block">${header}${fence(tokens, index, options, environment, renderer)}</div>`;
  };
  const html = sanitizeHtml(parser.render(source), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'details', 'summary', 'del', 's', 'button', 'eq', 'eqn', ...mathTags],
    allowedAttributes: {
      '*': ['class', 'id'],
      a: ['href', 'title', 'rel'],
      img: ['src', 'alt', 'title', 'loading', 'decoding', 'width', 'height'],
      button: ['type', 'aria-label'],
      pre: ['tabindex'],
      span: ['style'],
      ol: ['start'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan', 'scope'],
      details: ['open'],
      ...Object.fromEntries(mathTags.map(tag => [tag, mathAttributes])),
    },
    allowedStyles: {
      span: {
        color: [/^#[0-9a-fA-F]{3,8}$/],
        'font-style': [/^(?:italic|normal)$/],
        'font-weight': [/^(?:bold|normal|[4-7]00)$/],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: (_, attributes) => ({ tagName: 'a', attribs: { ...attributes, href: safeLink(attributes.href) ? attributes.href : '', rel: 'noopener noreferrer' } }),
      h1: (_, attributes) => ({ tagName: 'h2', attribs: attributes }),
      img: (_, attributes) => {
        if (!safeLink(attributes.src) || attributes.src.startsWith('mailto:')) throw new Error('Unsafe image URL');
        const src = resolveImage(attributes.src);
        images.push(src);
        const rawAlt = (attributes.alt || '').trim();
        const cleanAlt = /^(?:在这里插入图片描述|img|image-\d+)$/i.test(rawAlt) ? '' : rawAlt;
        return { tagName: 'img', attribs: { src, alt: cleanAlt, ...(attributes.title ? { title: attributes.title } : {}), loading: 'lazy', decoding: 'async' } };
      },
    },
  });
  return { html, headings, images, hasMath: html.includes('<math'), readingMinutes: estimateReadingMinutes(source) };
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile, mkdir, mkdtemp, writeFile, rm, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { parseHTML } from 'linkedom';
import MarkdownIt from 'markdown-it';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSiteModel, noteKey, noteFolderKey } from './routes.mjs';
import { loadNotesLibrary } from './notes.mjs';
import { parseFrontmatter, renderMarkdown, initMarkdownHighlighter } from './markdown.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const content = JSON.parse(await readFile(resolve(root, 'content.json'), 'utf8'));
const library = await loadNotesLibrary(resolve(root, 'notes'));

test('markdown notes build folder tree and register bilingual routes without polluting homepage', () => {
  const model = createSiteModel(content, library);
  assert.ok(model.notes.length >= 15);
  assert.deepEqual(model.noteTree.map(folder => folder.path), ['deep-learning', 'engineering', 'algorithms']);
  for (const note of model.notes) {
    assert.equal(model.route(noteKey(note.slug)).path, `posts/${note.slug}/index.html`);
    assert.equal(model.route(model.localize(noteKey(note.slug), 'en')).path, `en/posts/${note.slug}/index.html`);
    assert.ok(!model.orderedEntries.some(entry => entry.slug === note.slug), `non-featured note should stay off homepage: ${note.slug}`);
  }
  assert.equal(model.route(noteFolderKey('algorithms/leetcode')).path, 'topics/notes/algorithms/leetcode/index.html');
  assert.equal(model.route(model.localize(noteFolderKey('algorithms/leetcode'), 'en')).path, 'en/topics/notes/algorithms/leetcode/index.html');
  assert.equal(model.route(noteFolderKey('deep-learning/frameworks/practice')).path, 'topics/notes/deep-learning/frameworks/practice/index.html');
  assert.equal(model.route(noteFolderKey('deep-learning/frameworks/pitfalls')).path, 'topics/notes/deep-learning/frameworks/pitfalls/index.html');
  assert.deepEqual(model.noteFolders.get('deep-learning/frameworks/practice').notes.map(note => note.slug), ['pytorch-liuer-notes', 'python-for-cpp-devs']);
  assert.deepEqual(model.noteFolders.get('deep-learning/frameworks/pitfalls').notes.map(note => note.slug), ['bert-config-mismatch']);
});

test('featured markdown notes appear in unified homepage and archive ordering', () => {
  const featuredLibrary = {
    ...library,
    notes: library.notes.map((note, index) => (index === 0 ? { ...note, featured: true, date: '2099-01-01' } : note)),
  };
  const model = createSiteModel(content, featuredLibrary);
  assert.equal(model.orderedEntries[0].slug, featuredLibrary.notes[0].slug);
  assert.equal(model.orderedEntries[0].topic, 'notes');
});

test('markdown parser handles headings, TOC ids, fenced code, blockquotes, lists and rejects unsafe links', () => {
  const parsed = parseFrontmatter('---\nslug: sample\ntitle: 示例\ndate: 2026-11-30\nsummary: 简介\nfeatured: false\n---\n\n## 第一节\n\n段落 `code` 与 **强调**。\n\n```cpp\nint x = 1;\n```\n\n### 子节\n\n- 列表项\n');
  assert.equal(parsed.meta.featured, false);
  const rendered = renderMarkdown(parsed.body);
  assert.equal(rendered.headings.length, 2);
  assert.equal(rendered.headings[0].id, 'sec-1');
  assert.ok(rendered.html.includes('class="code-lang">cpp</span>'));
  assert.ok(rendered.html.includes('class="shiki everforest-light"'));
  assert.ok(rendered.html.includes('<strong>强调</strong>'));
  assert.ok(!renderMarkdown('[bad](javascript:alert(1))').html.includes('href="javascript:'));
});

test('rendered notes pages use editorial topic directory on lists and contextual TOC on reading pages', async () => {
  const zhNotesHome = await readFile(resolve(root, 'site/topics/notes/index.html'), 'utf8');
  assert.ok(!zhNotesHome.includes('class="notes-sidebar"'));
  assert.ok(zhNotesHome.includes('class="note-topic-index"'));
  assert.ok(zhNotesHome.includes('id="about-heading"'));
  assert.ok(zhNotesHome.includes('深度学习'));
  assert.ok(zhNotesHome.includes('Git 学习笔记'));
  assert.ok(!zhNotesHome.includes('【PyTorch】'));
  assert.ok(!zhNotesHome.includes('【LeetCode】'));
  assert.ok(!zhNotesHome.includes('subtopic-nested'));
  const { document: notesDoc } = parseHTML(zhNotesHome);
  assert.equal(notesDoc.querySelectorAll('.note-stream li[data-note-key]').length, library.notes.length);
  assert.equal(notesDoc.querySelectorAll('.note-topic-index .topic-index-row').length, 3);
  const zhFrameworks = await readFile(resolve(root, 'site/topics/notes/deep-learning/frameworks/index.html'), 'utf8');
  assert.ok(zhFrameworks.includes('class="folder-filter-bar"'));
  assert.ok(zhFrameworks.includes('class="entry-list entry-list-plain note-stream"'));
  const zhLeetcode = await readFile(resolve(root, 'site/topics/notes/algorithms/leetcode/index.html'), 'utf8');
  assert.ok(zhLeetcode.includes('class="folder-filter-bar"'));
  assert.ok(zhLeetcode.includes('class="entry-list note-stream"'));
  assert.ok(!zhLeetcode.includes('entry-list-plain'));
  const enNotesHome = await readFile(resolve(root, 'site/en/topics/notes/index.html'), 'utf8');
  assert.ok(!enNotesHome.includes('Original Chinese study notes:'));
  const zhHome = await readFile(resolve(root, 'site/index.html'), 'utf8');
  assert.ok(zhHome.includes('class="update-row"'));
  assert.ok(zhHome.includes('class="entry-type update-topic"'));
  assert.ok(zhHome.includes('class="update-body"'));
  assert.ok(zhHome.includes('<ul class="overview-list"><li data-entry-key="entry:'));
  assert.ok(zhHome.includes('<h2><span class="entry-type">项目</span>'));
  assert.ok(zhHome.includes('class="venue-link">EMNLP 2026</a>'));
  const zhArchive = await readFile(resolve(root, 'site/archive/index.html'), 'utf8');
  assert.ok(zhArchive.includes('class="entry-list entry-list-plain"'));
  assert.ok(zhArchive.includes('class="entry-type"'));
  const zhPapers = await readFile(resolve(root, 'site/topics/papers/index.html'), 'utf8');
  assert.ok(zhPapers.includes('class="entry-list"'));
  assert.ok(!zhPapers.includes('entry-list-plain'));
  assert.ok(!zhPapers.includes('class="entry-type"'));
  const enNote = await readFile(resolve(root, 'site/en/posts/lc-437-path-sum-iii/index.html'), 'utf8');
  assert.ok(enNote.includes('This note is currently written in Chinese.'));
  assert.ok(enNote.includes('class="code-block"'));
});

test('all fifteen original notes retain code, images, dates and source links', async () => {
  const expectedIds = ['153829685', '145169216', '145116018', '144770317', '142929771', '140873595', '140718474', '140361184', '138620112', '138317667', '138314932', '126808520', '126796996', '123949718', '122704975'];
  const imported = library.notes.filter(note => expectedIds.includes(note.sourceUrl?.split('/').at(-1)));
  assert.equal(imported.length, 15);
  assert.equal(new Set(imported.map(note => note.sourceUrl)).size, 15);
  assert.equal(imported.reduce((total, note) => total + note.imageCount, 0), 517);
  const parser = new MarkdownIt({ html: true });
  for (const note of imported) {
    assert.equal(note.featured, false);
    const { body } = parseFrontmatter(await readFile(resolve(root, 'notes', note.filePath), 'utf8'));
    const blocks = parser.parse(body, {}).filter(token => ['fence', 'code_block'].includes(token.type)).map(token => token.content);
    for (const prefix of ['', 'en/']) {
      const html = await readFile(resolve(root, `site/${prefix}posts/${note.slug}/index.html`), 'utf8');
      const { document } = parseHTML(html);
      const article = document.querySelector('.markdown-body');
      const rendered = [...article.querySelectorAll('pre code')].map(code => code.textContent.replace(/\n+$/, ''));
      assert.deepEqual(rendered, blocks.map(code => code.replace(/\n+$/, '')), `Code changed: ${note.slug}`);
      assert.equal(article.querySelectorAll('img').length, note.imageCount, note.slug);
      assert.ok(!article.innerHTML.includes('在这里插入图片描述'), `placeholder alt left in ${note.slug}`);
      assert.equal(document.querySelectorAll('h1').length, 1, note.slug);
      assert.equal(document.querySelector('article .article-meta time').getAttribute('datetime'), note.date);
      assert.ok(document.querySelector(`article a[href="${note.sourceUrl}"]`));
      assert.equal(article.getAttribute('lang'), 'zh-CN');
      assert.equal(document.querySelectorAll('script').length, 2);
      for (const image of article.querySelectorAll('img')) {
        assert.ok(image.getAttribute('src').startsWith(prefix ? '../../../assets/notes/' : '../../assets/notes/'));
        assert.ok(Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0, `missing dimensions in ${note.slug}`);
      }
    }
  }
});

test('notes apply Shiki build-time highlighting, deduplicate leading H1, and render contextual left TOC sidebar', async () => {
  await initMarkdownHighlighter();
  const highlighted = renderMarkdown('# 标题\n\n```cpp\nint x = 1;\n```\n', { pageTitle: '标题' });
  assert.equal(highlighted.headings.length, 0);
  assert.ok(highlighted.html.includes('class="shiki everforest-light"'));
  assert.ok(highlighted.html.includes('class="code-copy"'));
  const pytorchHtml = await readFile(resolve(root, 'site/posts/pytorch-liuer-notes/index.html'), 'utf8');
  assert.ok(pytorchHtml.includes('class="sidebar-toc"'));
  assert.ok(pytorchHtml.includes('class="sidebar-switch"'));
  assert.ok(!pytorchHtml.includes('class="note-toc-rail"'));
  assert.ok(pytorchHtml.includes('class="shiki everforest-light"'));
  assert.ok(pytorchHtml.includes('notes-ui.js'));
  const { document } = parseHTML(pytorchHtml);
  assert.notEqual(document.querySelector('.markdown-body h2')?.textContent?.trim(), document.querySelector('h1')?.textContent?.trim());
  assert.ok(!pytorchHtml.includes('toc-section'));
  const andrewHtml = await readFile(resolve(root, 'site/posts/andrew-ng-ml-notes/index.html'), 'utf8');
  const { document: andrewDoc } = parseHTML(andrewHtml);
  assert.equal(andrewDoc.querySelectorAll('.markdown-body h2').length, 2);
  assert.equal(andrewDoc.querySelectorAll('.markdown-body h3').length, 13);
  const pat1020Html = await readFile(resolve(root, 'site/posts/pat-b-1020/index.html'), 'utf8');
  const { document: patDoc } = parseHTML(pat1020Html);
  assert.equal(patDoc.querySelectorAll('.markdown-body h2').length, 5);
  const bertHtml = await readFile(resolve(root, 'site/posts/bert-config-mismatch/index.html'), 'utf8');
  assert.ok(!bertHtml.includes('class="sidebar-toc"'));
  assert.ok(!bertHtml.includes('class="notes-sidebar"'));
  assert.ok(bertHtml.includes('id="about-heading"'));
  assert.ok(bertHtml.includes('notes-ui.js'));
});

test('Markdown supports full heading depth, nested lists, tables and offline math without running HTML', () => {
  const source = '# Title\n\n## Repeated\n\n## Repeated\n\n##### Depth five\n\n###### Depth six\n\n- Parent\n  - Child\n\n| one | two |\n| --- | --- |\n| 1 | 2 |\n\n$x^2$\n\n$$\\frac{1}{2}$$\n\n<script>alert(1)</script>\n\n<a href="javascript:alert(1)">unsafe</a>\n\n<iframe src="https://example.com"></iframe>';
  const rendered = renderMarkdown(source);
  const { document } = parseHTML(rendered.html);
  assert.equal(document.querySelectorAll('h1').length, 0);
  assert.equal(document.querySelectorAll('h5').length, 1);
  assert.equal(document.querySelectorAll('h6').length, 1);
  assert.equal(new Set(rendered.headings.map(heading => heading.id)).size, 5);
  assert.ok(document.querySelector('ul li ul li'));
  assert.ok(document.querySelector('table tbody td'));
  assert.equal(document.querySelectorAll('math').length, 2);
  assert.equal(document.querySelectorAll('script, iframe, [onclick], [onerror]').length, 0);
  assert.doesNotMatch(rendered.html, /href="javascript:/);
  assert.throws(() => parseFrontmatter('---\ntitle: A\ntitle: B\n---\ntext'), /unique/i);
  assert.throws(() => renderMarkdown('<img src="data:image/svg+xml,test" onerror="alert(1)">'), /Unsafe/);
});

test('note metadata rejects accidental promotion, invalid dates, broken assets and path traversal', async () => {
  const directory = await mkdtemp(resolve(tmpdir(), 'notes-validation-'));
  try {
    await mkdir(resolve(directory, 'topic'));
    await writeFile(resolve(directory, '_meta.json'), JSON.stringify({ folders: { topic: { name: '主题', nameEn: 'Topic' } } }));
    const notePath = resolve(directory, 'topic/sample.md');
    const base = '---\nslug: sample\ntitle: 示例\nsummary: 简介\ndate: 2026-11-30\n';
    for (const [metadata, body] of [
      ['featured: "false"\n', 'Text'],
      ['', '![escape](../../private.png)'],
      ['', '![missing](../assets/missing.png)'],
      ['', '![remote](https://example.com/private.png)'],
    ]) {
      await writeFile(notePath, `${base}${metadata}---\n${body}`);
      await assert.rejects(loadNotesLibrary(directory));
    }
    await writeFile(notePath, `${base}bodyEn: English body.\n---\n中文正文`);
    const translated = await loadNotesLibrary(directory);
    assert.equal(translated.notes[0].chineseOnly, false);
    assert.match(translated.notes[0].htmlEn, /English body/);
    await copyFile(notePath, resolve(directory, 'topic/duplicate.md'));
    await assert.rejects(loadNotesLibrary(directory), /Duplicate note slug/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

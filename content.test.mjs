import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createSiteModel, entryKey, entryTitle } from './routes.mjs';
import { articleFor, briefTitleFor } from './i18n.mjs';

const content = JSON.parse(await readFile(new URL('./content.json', import.meta.url), 'utf8'));

test('friend links resolve through the global registry without mutating input', () => {
  const input = structuredClone(content);
  input.links['test-friend'] = 'https://example.org/';
  input.friendLinks = [{ label: 'A & B', urlKey: 'test-friend' }];
  const model = createSiteModel(input);
  assert.equal(model.content.friendLinks[0].url, 'https://example.org/');
  assert.equal(input.friendLinks[0].url, undefined);
  assert.ok(Object.isFrozen(model.content.friendLinks[0]));
  delete input.friendLinks;
  assert.deepEqual(createSiteModel(input).content.friendLinks, []);
  input.friendLinks = [];
  assert.deepEqual(createSiteModel(input).content.friendLinks, []);
});

test('friend links reject malformed, duplicate, unsafe and unregistered references', () => {
  const input = structuredClone(content);
  input.links['test-friend'] = 'https://example.org/';
  for (const friendLinks of [
    null,
    {},
    [null],
    [{ label: '', urlKey: 'test-friend' }],
    [{ label: 'Friend', urlKey: 'missing-friend' }],
    [{ label: 'Friend', url: 'https://example.org/' }],
    [{ label: 'Friend', urlKey: 'test-friend' }, { label: 'Again', urlKey: 'test-friend' }],
  ]) {
    assert.throws(() => createSiteModel({ ...input, friendLinks }));
  }
  input.friendLinks = [{ label: 'Friend', urlKey: 'test-friend' }];
  input.links['test-friend'] = 'javascript:alert(1)';
  assert.throws(() => createSiteModel(input));
});

test('health journal uses shared bilingual routes and project news without changing paper priority', () => {
  const model = createSiteModel(content);
  assert.equal(model.entry('health-journal').topic, 'projects');
  assert.equal(model.route(entryKey('health-journal')).path, 'posts/health-journal/index.html');
  assert.equal(model.route(model.localize(entryKey('health-journal'), 'en')).path, 'en/posts/health-journal/index.html');
  const update = model.orderedUpdates.find(item => item.id === 'health-journal-introduction');
  assert.equal(update.entrySlug, 'health-journal');
  assert.equal(update.topicId, 'projects');
  assert.ok(update.text && update.textEn);
  assert.notEqual(update.showOnHome, false);
  assert.deepEqual(model.entriesForTopic('papers').map(entry => entry.slug), content.paperOrder);
  assert.deepEqual(model.orderedEntries.map(entry => entry.slug), [
    'wanxiang-archive',
    'aepo',
    'health-journal',
    'ocsd',
    'project-manager',
    'multilcr',
    'skill-or-skip',
    'futurebridge-opd',
    'lawre',
    'qr-ljp',
    'lawshift',
    'personal-blog',
  ]);
});

test('unified ordering interleaves entries chronologically while papers page preserves pinned paper order', () => {
  const input = structuredClone(content);
  const template = input.entries.find(entry => entry.topic === 'projects');
  input.entries.push({ ...structuredClone(template), slug: 'newest-work', publishedAt: '2099-12-31', updatedAt: '2099-12-31' });
  const before = structuredClone(input);
  const model = createSiteModel(input);
  assert.equal(model.homeEntries, undefined);
  assert.equal(model.orderedEntries[0].slug, 'newest-work');
  assert.deepEqual(input, before);
  assert.ok(Object.isFrozen(model.orderedEntries));
  assert.ok(Object.isFrozen(model.orderedPapers));
  assert.deepEqual(model.entriesForTopic('papers').map(entry => entry.slug), input.paperOrder);
});

test('unified ordering handles partial dates, pinned papers, and later-added same-day entries', () => {
  const input = structuredClone(content);
  const project = input.entries.find(entry => entry.topic === 'projects');
  delete project.updatedAt;
  const paper = input.entries.find(entry => entry.topic === 'papers');
  input.entries = [
    { ...structuredClone(project), slug: 'undated', publishedAt: null },
    { ...structuredClone(project), slug: 'same-day-z', publishedAt: '2026-11-22' },
    { ...structuredClone(paper), slug: 'year-only', publishedAt: null, publication: { status: 'preprint', year: 2026 } },
    { ...structuredClone(paper), slug: 'month-only', publishedAt: null, publication: { status: 'preprint', year: 2026, month: 10 } },
    { ...structuredClone(project), slug: 'same-day-a', publishedAt: '2026-11-22' },
  ];
  input.paperOrder = ['year-only', 'month-only'];
  input.featuredEntry = null;
  input.updates = [];
  const firstModel = createSiteModel(input);
  assert.deepEqual(firstModel.orderedEntries.map(entry => entry.slug), ['same-day-a', 'same-day-z', 'month-only', 'year-only', 'undated']);
  assert.deepEqual(firstModel.entriesForTopic('papers').map(entry => entry.slug), ['year-only', 'month-only']);
  input.entries.reverse();
  const reversedModel = createSiteModel(input);
  assert.deepEqual(reversedModel.orderedEntries.map(entry => entry.slug), ['same-day-z', 'same-day-a', 'month-only', 'year-only', 'undated']);
  assert.deepEqual(reversedModel.entriesForTopic('papers').map(entry => entry.slug), ['year-only', 'month-only']);
});

test('project manager uses separate translations and leads same-day homepage additions', () => {
  const model = createSiteModel(content);
  const project = model.entry('project-manager');
  assert.ok(project, 'Project Manager must be included');
  assert.equal(project.topic, 'projects');
  assert.equal(project.title, '项目总管');
  assert.equal(project.titleEn, 'Project Manager');
  assert.equal(model.route(entryKey(project.slug)).path, 'posts/project-manager/index.html');
  assert.equal(model.route(model.localize(entryKey(project.slug), 'en')).path, 'en/posts/project-manager/index.html');
  const update = model.orderedUpdates.find(update => update.entrySlug === project.slug);
  assert.equal(update.topicId, 'projects');
  assert.ok(update.text && update.textEn);
  const sameDay = structuredClone(content);
  sameDay.entries.find(entry => entry.slug === 'health-journal').updatedAt = project.updatedAt;
  const sameDayModel = createSiteModel(sameDay);
  assert.ok(sameDayModel.orderedEntries.indexOf(sameDayModel.entry('project-manager')) < sameDayModel.orderedEntries.indexOf(sameDayModel.entry('health-journal')));
  const next = structuredClone(content);
  const newestProject = next.entries.find(entry => entry.slug === project.slug);
  next.entries.push({ ...structuredClone(newestProject), slug: 'next-same-day-project', updatedAt: '2099-12-31' });
  next.entries.push({ ...structuredClone(newestProject), slug: 'later-same-day-project', updatedAt: '2099-12-31' });
  assert.equal(createSiteModel(next).orderedEntries[0].slug, 'later-same-day-project');
  assert.equal(createSiteModel(next).orderedEntries[1].slug, 'next-same-day-project');
});

test('projects select complete locale-specific copy while sharing identity and resource URLs', () => {
  const model = createSiteModel(content);
  for (const entry of model.content.entries.filter(entry => entry.topic !== 'papers')) {
    const chinese = articleFor(entry, 'zh-CN');
    const english = articleFor(entry, 'en');
    assert.equal(chinese.title, entry.title);
    assert.equal(english.title, entry.titleEn);
    assert.equal(chinese.summary, entry.summaryZh);
    assert.equal(english.summary, entry.summary);
    assert.equal(chinese.sections, entry.sections);
    assert.equal(english.sections, entry.sectionsEn);
    assert.equal(chinese.lang, 'zh-CN');
    assert.equal(english.lang, 'en');
    assert.deepEqual(chinese.resources.map(resource => resource.url), english.resources.map(resource => resource.url));
    assert.deepEqual(english.resources.map(resource => resource.label), entry.resources.map(resource => resource.labelEn));
    assert.equal(briefTitleFor(entry, 'en'), entry.brief?.titleEn || entry.titleEn);
    assert.ok(Object.isFrozen(entry.sectionsEn));
  }
  const paper = model.content.entries.find(entry => entry.topic === 'papers');
  assert.deepEqual(articleFor(paper, 'zh-CN'), articleFor(paper, 'en'));
  assert.equal(entryTitle(paper, 'zh-CN'), paper.originalTitle);
  assert.throws(() => articleFor(paper, 'fr'));
  assert.throws(() => entryTitle(paper, 'fr'));
  assert.throws(() => briefTitleFor(paper, 'fr'));
});

test('news keeps latest same-day additions first without losing history or mutating content', () => {
  const input = structuredClone(content);
  input.updates = [
    { id: 'first-z', date: '2026-11-22', text: '较早添加', textEn: 'Earlier addition' },
    { id: 'second-a', date: '2026-11-22', text: '较晚添加', textEn: 'Later addition' },
    { id: 'archive-only', date: '2026-11-23', text: '仅历史', textEn: 'History only', showOnHome: false },
    { id: 'month-only', date: '2026-10', text: '月份记录', textEn: 'Month-only date' },
    { id: 'autumn', date: '2026-09-15', text: '九月记录', textEn: 'September record' },
    { id: 'summer', date: '2026-08-10', text: '八月记录', textEn: 'August record' },
    { id: 'spring', date: '2026-05-01', text: '五月记录', textEn: 'May record' },
    { id: 'older', date: '2025-12-31', text: '旧记录', textEn: 'Older record' },
    { id: 'new-year', date: '2027-01-01', text: '跨年', textEn: 'New year' },
    { id: 'newest', date: '2027-01-02', text: '最新', textEn: 'Newest' },
  ];
  const before = structuredClone(input);
  const model = createSiteModel(input);
  assert.deepEqual(model.orderedUpdates.map(update => update.id), ['newest', 'new-year', 'archive-only', 'second-a', 'first-z', 'month-only', 'autumn', 'summer', 'spring', 'older']);
  assert.deepEqual(model.homeUpdates.map(update => update.id), ['newest', 'new-year', 'second-a', 'first-z', 'month-only', 'autumn', 'summer', 'spring']);
  assert.deepEqual(input, before);
  assert.ok(Object.isFrozen(model.orderedUpdates));
  assert.ok(Object.isFrozen(model.homeUpdates));
});

test('bilingual homepages and histories retain project news exactly once in shared order', async () => {
  const model = createSiteModel(content);
  for (const prefix of ['', 'en/']) {
    for (const page of ['index.html', 'updates/index.html']) {
      const html = await readFile(new URL(`site/${prefix}${page}`, import.meta.url), 'utf8');
      const ids = [...html.matchAll(/data-update-key="([^"]+)"/g)].map(match => match[1]);
      const expected = page === 'index.html' ? model.homeUpdates : model.orderedUpdates;
      assert.deepEqual(ids, expected.map(update => update.id));
      if (page === 'updates/index.html') {
        for (const id of ['project-manager-introduction', 'health-journal-introduction', 'personal-blog-introduction', 'health-journal-v150']) {
          assert.equal(ids.filter(existing => existing === id).length, 1);
        }
      }
    }
  }
});

test('personal blog introduces this site with shared resources and distinct language pages', () => {
  const model = createSiteModel(content);
  const entry = model.entry('personal-blog');
  assert.equal(entry.topic, 'projects');
  assert.equal(entry.title, '个人技术博客');
  assert.equal(entry.titleEn, 'Personal Technical Blog');
  assert.equal(entry.resources[0].url, 'https://github.com/yiy1x/yiy1x.github.io');
  assert.equal(model.route(entryKey(entry.slug)).path, 'posts/personal-blog/index.html');
  assert.equal(model.route(model.localize(entryKey(entry.slug), 'en')).path, 'en/posts/personal-blog/index.html');
  const update = model.orderedUpdates.find(update => update.id === 'personal-blog-introduction');
  assert.equal(update.entrySlug, entry.slug);
  assert.equal(update.topicId, 'projects');
  assert.equal(update.date, entry.publishedAt);
  assert.ok(update.text && update.textEn);
  assert.equal(entry.listPlacement, 'last');
  assert.equal(model.orderedEntries.at(-1).slug, entry.slug);
  assert.equal(model.orderedEntries.filter(item => item.topic === 'projects').at(-1).slug, entry.slug);
  assert.ok(model.orderedUpdates.indexOf(update) < model.orderedUpdates.findIndex(item => item.id === 'project-manager-introduction'));
  assert.equal(update.showOnHome, false);
  assert.ok(!model.homeUpdates.includes(update));
  assert.equal(model.homeUpdates.length, 8);
  assert.equal(model.content.entries.filter(item => item.slug === entry.slug).length, 1);
  assert.equal(model.orderedUpdates.filter(item => item.id === update.id).length, 1);
});

test('last placement survives future updates while preserving other ordering and input', () => {
  const input = structuredClone(content);
  const blog = input.entries.find(entry => entry.slug === 'personal-blog');
  blog.updatedAt = '2099-12-31';
  const before = structuredClone(input);
  const model = createSiteModel(input);
  assert.deepEqual(input, before);
  const normalInput = structuredClone(input);
  normalInput.entries.find(entry => entry.slug === blog.slug).listPlacement = 'normal';
  const normal = createSiteModel(normalInput);
  assert.equal(normal.orderedEntries[0].slug, blog.slug);
  assert.equal(model.orderedEntries.at(-1).slug, blog.slug);
  assert.deepEqual(model.orderedEntries.filter(entry => entry.slug !== blog.slug), normal.orderedEntries.filter(entry => entry.slug !== blog.slug));
  delete normalInput.entries.find(entry => entry.slug === blog.slug).listPlacement;
  assert.deepEqual(createSiteModel(normalInput).orderedEntries.map(entry => entry.slug), normal.orderedEntries.map(entry => entry.slug));
  for (const value of [null, '', true, 1, {}, 'first']) {
    const invalid = structuredClone(content);
    invalid.entries.find(entry => entry.slug === blog.slug).listPlacement = value;
    assert.throws(() => createSiteModel(invalid), /entry.listPlacement/);
  }
  const paperInput = structuredClone(content);
  paperInput.entries.find(entry => entry.topic === 'papers').listPlacement = 'last';
  assert.throws(() => createSiteModel(paperInput), /paperOrder/);
});

test('both languages place the blog last in lists and keep its news only in full history', async () => {
  const model = createSiteModel(content);
  for (const prefix of ['', 'en/']) {
    for (const page of ['index.html', 'archive/index.html', 'topics/projects/index.html']) {
      const html = await readFile(new URL(`site/${prefix}${page}`, import.meta.url), 'utf8');
      const keys = [...html.matchAll(/data-entry-key="([^"]+)"/g)].map(match => match[1]);
      const expected = page === 'topics/projects/index.html' ? model.orderedEntries.filter(entry => entry.topic === 'projects') : model.orderedEntries;
      assert.deepEqual(keys, expected.map(entry => entryKey(entry.slug)));
      assert.equal(keys.at(-1), entryKey('personal-blog'));
    }
    const homeKeys = [...(await readFile(new URL(`site/${prefix}index.html`, import.meta.url), 'utf8')).matchAll(/data-entry-key="([^"]+)"/g)].map(match => match[1]);
    const archiveKeys = [...(await readFile(new URL(`site/${prefix}archive/index.html`, import.meta.url), 'utf8')).matchAll(/data-entry-key="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(homeKeys, archiveKeys);
    const homepage = await readFile(new URL(`site/${prefix}index.html`, import.meta.url), 'utf8');
    assert.ok(!homepage.includes('data-update-key="personal-blog-introduction"'));
    const history = await readFile(new URL(`site/${prefix}updates/index.html`, import.meta.url), 'utf8');
    assert.equal([...history.matchAll(/data-update-key="personal-blog-introduction"/g)].length, 1);
  }
});

test('missing or malformed project and note translations fail before generating pages', () => {
  for (const topic of ['projects', 'notes']) {
    for (const mutate of [
      entry => { delete entry.titleEn; },
      entry => { entry.titleEn = ''; },
      entry => { delete entry.summaryZh; },
      entry => { delete entry.brief.titleEn; },
      entry => { delete entry.sectionsEn; },
      entry => { entry.sectionsEn = []; },
      entry => { entry.sectionsEn = {}; },
      entry => { entry.sectionsEn[0].title = ''; },
      entry => { entry.sectionsEn[0].items = ['']; },
      entry => { delete entry.resources[0].labelEn; },
    ]) {
      const input = structuredClone(content);
      const entry = input.entries.find(entry => entry.slug === 'health-journal');
      entry.topic = topic;
      mutate(entry);
      assert.throws(() => createSiteModel(input));
    }
  }
});

test('rendered project pages do not mix translated body text and keep locale on related links', async () => {
  const model = createSiteModel(content);
  const escape = value => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  for (const entry of model.content.entries.filter(entry => entry.topic === 'projects')) {
    for (const locale of ['zh-CN', 'en']) {
      const route = model.route(model.localize(entryKey(entry.slug), locale));
      const html = await readFile(new URL(`site/${route.path}`, import.meta.url), 'utf8');
      const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
      assert.ok(article, route.path);
      const own = articleFor(entry, locale);
      const other = articleFor(entry, locale === 'en' ? 'zh-CN' : 'en');
      assert.ok(html.includes(`<title>${escape(own.title)} — `), route.path);
      assert.ok(html.includes(`<meta name="description" content="${escape(own.summary)}">`), route.path);
      assert.ok(article.includes(`<h1>${escape(own.title)}</h1>`), route.path);
      assert.ok(article.includes(`<div class="article-body" lang="${locale}">`), route.path);
      const ownText = [own.summary, ...own.sections.flatMap(section => [section.title, ...(section.paragraphs || []), ...(section.items || [])]), ...own.resources.map(resource => resource.label)];
      for (const text of ownText) assert.ok(article.includes(escape(text)), `${route.path}: missing ${text}`);
      const otherText = [other.summary, ...other.sections.flatMap(section => [section.title, ...(section.paragraphs || []), ...(section.items || [])]), ...other.resources.map(resource => resource.label)];
      for (const text of otherText.filter(text => !ownText.includes(text))) assert.ok(!article.includes(escape(text)), `${route.path}: mixed locale ${text}`);
      if (locale === 'en') assert.doesNotMatch(article, /\p{Script=Han}/u, route.path);
      const navigation = html.match(/<nav class="article-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      for (const related of model.content.entries.filter(other => other.topic === entry.topic && other.slug !== entry.slug)) {
        if (navigation.includes(`data-route-key="${model.localize(entryKey(related.slug), locale)}"`)) assert.ok(navigation.includes(escape(entryTitle(related, locale))), route.path);
      }
    }
  }
});

test('project update dates are validated without changing original publication dates or paper priority', () => {
  const input = structuredClone(content);
  const entry = input.entries.find(entry => entry.slug === 'health-journal');
  const originalDate = entry.publishedAt;
  entry.updatedAt = '2099-01-01';
  const model = createSiteModel(input);
  assert.equal(model.entry(entry.slug).publishedAt, originalDate);
  assert.equal(model.orderedEntries[0].slug, entry.slug);
  assert.deepEqual(model.entriesForTopic('papers').map(entry => entry.slug), input.paperOrder);
  for (const value of [null, '', '2026-11', '2026-02-30', '2026-11-21', 123]) {
    const invalid = structuredClone(content);
    invalid.entries.find(entry => entry.slug === 'health-journal').updatedAt = value;
    assert.throws(() => createSiteModel(invalid));
  }
  const paperInput = structuredClone(content);
  paperInput.entries.find(entry => entry.topic === 'papers').updatedAt = '2026-11-25';
  assert.throws(() => createSiteModel(paperInput));
});

test('Health Journal v1.6.0 leads recent work without replacing the pinned paper or previous releases', async () => {
  const model = createSiteModel(content);
  const wanxiang = model.entry('wanxiang-archive');
  const health = model.entry('health-journal');
  const manager = model.entry('project-manager');
  assert.equal(wanxiang.publishedAt, '2026-12-22');
  assert.equal(wanxiang.updatedAt, '2026-12-23');
  assert.equal(wanxiang.sourceCheckedAt, wanxiang.updatedAt);
  assert.equal(wanxiang.resources[0].url, 'https://yiy1x.github.io/wanxiang-archive/');
  assert.equal(wanxiang.resources[1].url, 'https://github.com/yiy1x/wanxiang-archive');
  assert.equal(health.publishedAt, '2026-11-22');
  assert.equal(manager.publishedAt, '2026-11-22');
  assert.equal(health.updatedAt, '2026-12-17');
  assert.equal(health.sourceCheckedAt, health.updatedAt);
  assert.equal(manager.updatedAt, '2026-12-01');
  const ocsd = model.entry('ocsd');
  const aepo = model.entry('aepo');
  assert.equal(aepo.publication.status, 'accepted');
  assert.equal(aepo.publication.venue, 'ICLR');
  assert.equal(aepo.publication.year, 2027);
  assert.deepEqual(aepo.authors.map(author => author.name), [
    'Cong Qin', 'Yi Yang', 'Yangyi Fang', 'Xiaoliang Fu', 'Chishui Chen', 'Lichao Ma',
    'Chaowen Hu', 'Jiawen Kang', 'Jiaxing Song', 'Lu Pan', 'Ke Zeng', 'Jiaye Lin',
  ]);
  assert.deepEqual(aepo.authors.filter(author => author.equalContribution).map(author => author.name), [
    'Cong Qin', 'Yi Yang', 'Yangyi Fang', 'Xiaoliang Fu',
  ]);
  assert.deepEqual(aepo.authors.filter(author => author.corresponding).map(author => author.name), ['Jiaye Lin']);
  assert.deepEqual(aepo.authors.filter(author => author.isSelf).map(author => author.name), ['Yi Yang']);
  assert.equal(ocsd.publication.status, 'accepted');
  assert.equal(ocsd.publication.venue, 'AAAI');
  assert.equal(ocsd.publication.year, 2027);
  assert.equal(model.orderedEntries[0].slug, wanxiang.slug);
  assert.equal(model.orderedEntries[1].slug, aepo.slug);
  assert.equal(model.orderedEntries[2].slug, health.slug);
  const projectSlugs = model.orderedEntries.filter(entry => entry.topic === 'projects').map(entry => entry.slug);
  assert.equal(projectSlugs[0], wanxiang.slug);
  assert.equal(projectSlugs[1], health.slug);
  assert.equal(projectSlugs[2], manager.slug);
  const recent = model.orderedUpdates.find(update => update.id === 'health-journal-v150');
  assert.equal(recent.entrySlug, health.slug);
  assert.equal(recent.date, '2026-11-25');
  assert.equal(recent.topicId, 'projects');
  assert.match(recent.text, /v1\.5\.0/);
  assert.match(recent.text, /DeepSeek/);
  assert.match(recent.text, /11 月 30 日/);
  assert.match(recent.textEn, /v1\.5\.0/);
  assert.match(recent.textEn, /DeepSeek/);
  assert.match(recent.textEn, /November 30/);
  const release = model.orderedUpdates.find(update => update.id === 'health-journal-v160');
  assert.equal(release.entrySlug, health.slug);
  assert.equal(release.date, health.updatedAt);
  assert.equal(release.topicId, 'projects');
  for (const text of [release.text, release.textEn, health.summaryZh, health.summary]) {
    assert.match(text, /v1\.6\.0/);
    assert.doesNotMatch(text, /169|250|测试通过|tests passing|GitHub Actions/i);
  }
  const wanxiangUpdate = model.orderedUpdates.find(update => update.id === 'wanxiang-archive-v160');
  assert.equal(wanxiangUpdate.entrySlug, wanxiang.slug);
  assert.equal(wanxiangUpdate.date, wanxiang.updatedAt);
  assert.equal(wanxiangUpdate.topicId, 'projects');
  for (const text of [wanxiangUpdate.text, wanxiangUpdate.textEn, wanxiang.summaryZh, wanxiang.summary]) {
    assert.doesNotMatch(text, /109|165|355|测试通过|tests passing|GitHub Actions/i);
  }
  assert.deepEqual(model.orderedUpdates.filter(update => update.entrySlug === health.slug).map(update => update.id), [
    release.id, 'health-journal-2026-12-01', 'health-journal-v150', 'health-journal-introduction',
  ]);
  assert.equal(model.homeUpdates.filter(update => update.entrySlug === health.slug).length, 1);
  assert.equal(model.homeUpdates[0].id, 'aepo-iclr-2027');
  assert.equal(model.homeUpdates[0].pinned, true);
  assert.equal(model.homeUpdates[1].id, 'ocsd-aaai-2027');
  assert.equal(model.homeUpdates[1].pinned, true);
  assert.equal(model.homeUpdates[2].id, wanxiangUpdate.id);
  assert.equal(model.homeUpdates[3].id, release.id);
  assert.equal(model.homeUpdates[4].id, 'project-manager-2026-12-01');
  assert.ok(!model.homeUpdates.some(update => update.id === 'ocsd-arxiv-preprint'));
  assert.ok(!model.homeUpdates.some(update => update.id === 'health-journal-introduction'));
  assert.ok(!model.homeUpdates.some(update => update.id === 'health-journal-v150'));
  assert.equal(model.orderedUpdates.filter(update => update.entrySlug === manager.slug).length, 3);
  assert.equal(model.homeUpdates.filter(update => update.entrySlug === manager.slug).length, 1);
  assert.ok(!model.homeUpdates.some(update => update.id === 'project-manager-introduction'));
  assert.ok(!model.homeUpdates.some(update => update.id === 'project-manager-2026-11-30'));
  const maintenance = model.orderedUpdates.find(update => update.id === 'project-manager-introduction');
  assert.equal(maintenance.id, 'project-manager-introduction');
  assert.equal(maintenance.date, '2026-11-22');
  assert.match(maintenance.text, /11 月 25 日/);
  for (const [prefix, label] of [['', '更新于'], ['en/', 'Updated']]) {
    for (const { slug, publishedAt: published, updatedAt: updated } of [wanxiang, health, manager]) {
      const html = await readFile(new URL(`site/${prefix}posts/${slug}/index.html`, import.meta.url), 'utf8');
      assert.ok(html.includes(`<time datetime="${published}">${published}</time>`));
      assert.ok(html.includes(`${label} <time datetime="${updated}">${updated}</time>`));
    }
  }
});
test('paper lists show concise inline venues and a single bottom resource row', async () => {
  for (const page of ['topics/papers/index.html', 'en/topics/papers/index.html', 'archive/index.html']) {
    const html = await readFile(new URL(`site/${page}`, import.meta.url), 'utf8');
    assert.ok(!html.includes('class="publication-status"'), `${page} should not render a middle venue pill row`);
    assert.ok(html.includes('<span class="entry-venue" lang="en"> (ICLR 2027)</span>'), page);
    assert.ok(html.includes('class="venue-link">AAAI 2027</a>'), page);
    assert.ok(html.includes('class="venue-link">arXiv</a>'), page);
    assert.ok(html.includes('class="venue-link">EMNLP 2026</a>'), page);
    assert.ok(html.includes('class="venue-link">Findings of EMNLP 2026</a>'), page);
    assert.ok(html.includes('class="venue-link">NeurIPS 2025</a>'), page);
    assert.ok(!html.includes('NeurIPS D&amp;B'), page);
    assert.ok(html.includes('class="venue-link">ACM TKDD 2026</a>'), page);
    assert.ok(html.includes('class="resource-pill">PDF</a>'), page);
    assert.ok(html.includes('class="resource-pill">GitHub</a>'), page);
  }
});

test('a newer update for the same paper cannot silently replace a pinned announcement', () => {
  const input = structuredClone(content);
  input.updates.push({ id: 'ocsd-followup', date: '2099-01-01', entrySlug: 'ocsd', text: '代码更新', textEn: 'Code update' });
  const before = structuredClone(input);
  const model = createSiteModel(input);
  assert.equal(model.homeUpdates[0].id, 'aepo-iclr-2027');
  assert.equal(model.homeUpdates[1].id, 'ocsd-aaai-2027');
  assert.equal(model.homeUpdates.filter(update => update.entrySlug === 'ocsd').length, 1);
  assert.equal(model.orderedUpdates[0].id, 'ocsd-followup');
  assert.deepEqual(input, before);
  input.updates.find(update => update.id === 'ocsd-aaai-2027').pinned = false;
  const unpinnedModel = createSiteModel(input);
  assert.equal(unpinnedModel.homeUpdates[0].id, 'aepo-iclr-2027');
  assert.equal(unpinnedModel.homeUpdates[1].id, 'ocsd-followup');
});

test('same-day interleaved papers honor paper priority without a cyclic comparator', () => {
  const input = structuredClone(content);
  const first = structuredClone(input.entries.find(entry => entry.slug === 'ocsd'));
  const second = structuredClone(input.entries.find(entry => entry.slug === 'futurebridge-opd'));
  const project = structuredClone(input.entries.find(entry => entry.slug === 'project-manager'));
  for (const entry of [first, second, project]) entry.publishedAt = '2026-12-16';
  project.updatedAt = '2026-12-16';
  input.paperOrder = [first.slug, second.slug];
  input.updates = [];
  input.featuredEntry = null;
  const permutations = [
    [first, project, second], [second, project, first],
    [first, second, project], [second, first, project],
    [project, first, second], [project, second, first],
  ];
  for (const entries of permutations) {
    input.entries = entries;
    const model = createSiteModel(input);
    assert.deepEqual(model.orderedEntries.filter(entry => entry.topic === 'papers').map(entry => entry.slug), input.paperOrder);
    assert.equal(model.orderedEntries.findIndex(entry => entry.slug === project.slug), 2 - entries.indexOf(project));
    assert.deepEqual(model.entriesForTopic('papers').map(entry => entry.slug), input.paperOrder);
  }
});

test('pinned news stays first on homepage even when newer updates arrive while history stays chronological', async () => {
  const input = structuredClone(content);
  input.updates.push({
    id: 'future-news',
    date: '2099-01-01',
    text: '未来动态',
    textEn: 'Future update',
  });
  const model = createSiteModel(input);
  assert.equal(model.homeUpdates[0].id, 'aepo-iclr-2027');
  assert.equal(model.homeUpdates[1].id, 'ocsd-aaai-2027');
  assert.equal(model.homeUpdates[2].id, 'future-news');
  assert.equal(model.orderedUpdates[0].id, 'future-news');
  const invalidHiddenPin = structuredClone(content);
  invalidHiddenPin.updates.find(update => update.id === 'ocsd-aaai-2027').showOnHome = false;
  assert.throws(() => createSiteModel(invalidHiddenPin), /pinned/i);
  const zhHome = await readFile(new URL('site/index.html', import.meta.url), 'utf8');
  assert.ok(zhHome.includes('data-pinned="true"'));
  assert.ok(!zhHome.includes('class="update-pin"'));
  const enHome = await readFile(new URL('site/en/index.html', import.meta.url), 'utf8');
  assert.ok(enHome.includes('data-pinned="true"'));
  assert.ok(!enHome.includes('class="update-pin"'));
  const zhUpdates = await readFile(new URL('site/updates/index.html', import.meta.url), 'utf8');
  assert.ok(!zhUpdates.includes('data-pinned="true"'));
});

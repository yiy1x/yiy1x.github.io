import { posix } from 'node:path';

export const PAGE_KEYS = Object.freeze({ HOME: 'page:home', ARCHIVE: 'page:archive', UPDATES: 'page:updates' });
export const LOCALES = Object.freeze(['zh-CN', 'en']);
export const topicKey = identity => `topic:${identity}`;
export const entryKey = identity => `entry:${identity}`;
export const noteKey = identity => `note:${identity}`;
export const noteFolderKey = folderPath => `note-folder:${folderPath}`;
export function entryTitle(entry, locale = 'zh-CN') {
  if (!LOCALES.includes(locale)) throw new Error(`Unknown locale: ${locale}`);
  return entry.topic === 'papers' ? entry.originalTitle : locale === 'en' ? entry.titleEn : entry.title;
}

function authorPriority(entry) {
  if (entry.topic !== 'papers') return [3, 0];
  const position = entry.authors?.findIndex(author => author.isSelf) ?? -1;
  if (position < 0) return [3, 0];
  if (position === 0) return [0, 0];
  if (entry.authors[position].equalContribution) return [1, position];
  return [2, position];
}

function entryDate(entry) {
  if (entry.topic !== 'papers' && entry.updatedAt) return entry.updatedAt;
  return entry.publishedAt || (entry.publication?.year ? `${entry.publication.year}-${String(entry.publication.month || 0).padStart(2, '0')}` : '');
}

function comparePlacement(first, second) {
  return Number(first.listPlacement === 'last') - Number(second.listPlacement === 'last');
}

function entrySortDate(entry, pinnedPaperDate) {
  return pinnedPaperDate ?? entryDate(entry);
}

function text(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} must be non-empty text`);
}

function identity(value, field) {
  text(value, field);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) throw new Error(`${field} must be a lowercase stable ID`);
}

function array(value, field) {
  if (!Array.isArray(value)) throw new Error(`${field} must be an array`);
}

function record(value, field) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${field} must be an object`);
}

function date(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${field} must be YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) throw new Error(`${field} is not a valid date`);
}

export function safeUrl(value) {
  text(value, 'URL');
  const parsed = new URL(value);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error(`Unsupported URL: ${value}`);
  return parsed.href;
}

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export function createSiteModel(input, notesLibrary = { notes: [], folders: new Map(), tree: [] }) {
  const content = structuredClone(input);
  record(content, 'content');
  for (const field of ['name', 'nameZh', 'title', 'titleEn']) text(content[field], field);
  record(content.links, 'links');
  const links = new Map();
  const linkUrls = new Set();
  for (const [key, value] of Object.entries(content.links)) {
    identity(key, 'link key');
    const url = safeUrl(value);
    if (linkUrls.has(url)) throw new Error(`Duplicate external URL; reuse its existing key: ${key}`);
    links.set(key, url);
    linkUrls.add(url);
  }
  function resolveLink(owner, field, optional = false) {
    const keyField = `${field}Key`;
    if (Object.hasOwn(owner, field)) throw new Error(`Use ${keyField} and the global links registry instead of ${field}`);
    if (optional && !Object.hasOwn(owner, keyField)) return;
    identity(owner[keyField], keyField);
    if (!links.has(owner[keyField])) throw new Error(`Unknown link key: ${owner[keyField]}`);
    owner[field] = links.get(owner[keyField]);
  }
  resolveLink(content, 'github');
  if (content.friendLinks === undefined) content.friendLinks = [];
  array(content.friendLinks, 'friendLinks');
  const friendKeys = new Set();
  for (const friend of content.friendLinks) {
    record(friend, 'friendLink');
    text(friend.label, 'friendLink.label');
    resolveLink(friend, 'url');
    if (friendKeys.has(friend.urlKey)) throw new Error(`Duplicate friend link: ${friend.urlKey}`);
    friendKeys.add(friend.urlKey);
  }
  for (const field of ['topics', 'entries', 'updates']) array(content[field], field);
  if (content.paperOrder === undefined) content.paperOrder = [];
  array(content.paperOrder, 'paperOrder');
  if (content.topicAliases === undefined) content.topicAliases = [];
  array(content.topicAliases, 'topicAliases');
  const topics = new Map();
  const entries = new Map();
  const routes = new Map();
  const paths = new Set();
  const notesBySlug = new Map();

  function registerVariant(route) {
    if (routes.has(route.key) || paths.has(route.path)) throw new Error(`Duplicate route: ${route.key}`);
    routes.set(route.key, Object.freeze(route));
    paths.add(route.path);
  }

  function register(route) {
    for (const locale of LOCALES) {
      registerVariant({ ...route, pageKey: route.canonicalKey || route.key, locale,
        key: locale === 'en' ? `en:${route.key}` : route.key,
        path: locale === 'en' ? `en/${route.path}` : route.path });
    }
  }

  register({ key: PAGE_KEYS.HOME, path: 'index.html', kind: 'home' });
  register({ key: PAGE_KEYS.ARCHIVE, path: 'archive/index.html', kind: 'archive' });
  register({ key: PAGE_KEYS.UPDATES, path: 'updates/index.html', kind: 'updates' });

  for (const topic of content.topics) {
    record(topic, 'topic');
    identity(topic.id, 'topic.id');
    if (topics.has(topic.id)) throw new Error(`Duplicate topic ID: ${topic.id}`);
    for (const field of ['name', 'description', 'empty']) text(topic[field], `topic.${field}`);
    record(topic.en, 'topic.en');
    for (const field of ['name', 'description', 'empty']) text(topic.en[field], `topic.en.${field}`);
    topics.set(topic.id, topic);
    register({ key: topicKey(topic.id), path: `topics/${topic.id}/index.html`, kind: 'topic', topicId: topic.id });
  }

  for (const alias of content.topicAliases) {
    record(alias, 'topicAlias');
    identity(alias.id, 'topicAlias.id');
    if (topics.has(alias.id)) throw new Error(`Topic alias conflicts with a topic: ${alias.id}`);
    if (!topics.has(alias.target)) throw new Error(`Unknown topic alias target: ${alias.target}`);
    register({ key: topicKey(alias.id), canonicalKey: topicKey(alias.target), path: `topics/${alias.id}/index.html`, kind: 'topic', topicId: alias.target });
  }

  for (const entry of content.entries) {
    record(entry, 'entry');
    identity(entry.slug, 'entry.slug');
    if (entries.has(entry.slug)) throw new Error(`Duplicate entry ID: ${entry.slug}`);
    if (!topics.has(entry.topic)) throw new Error(`Unknown topic: ${entry.topic}`);
    for (const field of ['title', 'originalTitle', 'relation', 'summary', 'sourceNote']) text(entry[field], `entry.${field}`);
    if (entry.topic !== 'papers') {
      for (const field of ['titleEn', 'summaryZh']) text(entry[field], `entry.${field}`);
    }
    if (entry.summaryZh !== undefined) text(entry.summaryZh, 'entry.summaryZh');
    if (entry.listPlacement !== undefined) {
      if (entry.topic === 'papers') throw new Error('Paper placement is controlled by paperOrder');
      if (!['normal', 'last'].includes(entry.listPlacement)) throw new Error('entry.listPlacement must be normal or last');
    }
    if (entry.brief !== undefined) {
      record(entry.brief, 'entry.brief');
      for (const field of ['title', 'summary', 'summaryZh']) text(entry.brief[field], `entry.brief.${field}`);
      if (entry.topic !== 'papers') text(entry.brief.titleEn, 'entry.brief.titleEn');
    }
    date(entry.sourceCheckedAt, 'entry.sourceCheckedAt');
    if (entry.publishedAt != null) date(entry.publishedAt, 'entry.publishedAt');
    if (entry.updatedAt !== undefined) {
      if (entry.topic === 'papers') throw new Error('Project update dates do not apply to papers');
      date(entry.updatedAt, 'entry.updatedAt');
      if (entry.publishedAt && entry.updatedAt < entry.publishedAt) throw new Error('updatedAt must not precede publishedAt');
    }
    if (entry.topic === 'papers' || entry.authors !== undefined) {
      array(entry.authors, 'entry.authors');
      if (!entry.authors.length) throw new Error('A paper must have at least one author');
      resolveLink(entry, 'authorSource', true);
      for (const author of entry.authors) {
        record(author, 'author');
        text(author.name, 'author.name');
        for (const field of ['isSelf', 'equalContribution', 'corresponding']) {
          if (author[field] !== undefined && typeof author[field] !== 'boolean') throw new Error(`author.${field} must be boolean`);
        }
      }
      if (entry.authors.filter(author => author.isSelf).length > 1) throw new Error('A paper cannot identify more than one author as self');
    }
    if (entry.publication != null) {
      record(entry.publication, 'entry.publication');
      const { status, venue, year, month } = entry.publication;
      if (entry.topic !== 'papers') throw new Error('Publication metadata is only valid for papers');
      if (!['accepted', 'published', 'preprint'].includes(status)) throw new Error('Unknown publication status');
      if (['accepted', 'published'].includes(status)) text(venue, 'publication.venue');
      else if (venue != null) text(venue, 'publication.venue');
      if (year != null && (!Number.isInteger(year) || year < 1900 || year > 2100)) throw new Error('Invalid publication year');
      if (month != null && (year == null || !Number.isInteger(month) || month < 1 || month > 12)) throw new Error('Invalid publication month');
      resolveLink(entry.publication, 'url', true);
    }
    for (const sectionField of entry.topic === 'papers' ? ['sections'] : ['sections', 'sectionsEn']) {
      array(entry[sectionField], `entry.${sectionField}`);
      for (const section of entry[sectionField]) {
        record(section, sectionField);
        text(section.title, `${sectionField}.title`);
        for (const field of ['paragraphs', 'items']) {
          if (section[field] !== undefined) {
            array(section[field], `${sectionField}.${field}`);
            section[field].forEach(value => text(value, `${sectionField}.${field}`));
          }
        }
      }
    }
    if (entry.topic !== 'papers' && Boolean(entry.sections.length) !== Boolean(entry.sectionsEn.length)) throw new Error('Both article languages must include body sections');
    array(entry.resources, 'entry.resources');
    for (const resource of entry.resources) {
      record(resource, 'resource');
      text(resource.label, 'resource.label');
      if (entry.topic !== 'papers') text(resource.labelEn, 'resource.labelEn');
      resolveLink(resource, 'url');
    }
    entries.set(entry.slug, entry);
    register({ key: entryKey(entry.slug), path: `posts/${entry.slug}/index.html`, kind: 'entry', topicId: entry.topic, entryId: entry.slug });
  }

  const paperRanks = new Map();
  for (const folder of notesLibrary.folders?.values?.() || []) {
    register({
      key: noteFolderKey(folder.path),
      path: `topics/notes/${folder.path}/index.html`,
      kind: 'note-folder',
      topicId: 'notes',
      folderPath: folder.path,
    });
  }

  for (const note of notesLibrary.notes || []) {
    if (entries.has(note.slug)) throw new Error(`Note slug conflicts with content entry: ${note.slug}`);
    notesBySlug.set(note.slug, note);
    register({
      key: noteKey(note.slug),
      path: `posts/${note.slug}/index.html`,
      kind: 'note',
      topicId: 'notes',
      noteSlug: note.slug,
      folderPath: note.folderPath,
    });
  }

  for (const slug of content.paperOrder) {
    identity(slug, 'paperOrder slug');
    if (paperRanks.has(slug)) throw new Error(`Duplicate paper order entry: ${slug}`);
    if (entries.get(slug)?.topic !== 'papers') throw new Error(`Unknown paper order entry: ${slug}`);
    paperRanks.set(slug, paperRanks.size);
  }
  const pinnedPaperDate = content.paperOrder.reduce((latest, slug) => {
    const currentDate = entryDate(entries.get(slug));
    return currentDate > latest ? currentDate : latest;
  }, '');
  const featuredNotes = (notesLibrary.notes || []).filter(note => note.featured).map(noteToFeaturedEntry);
  const allOrderedCandidates = [...content.entries, ...featuredNotes];
  const entryOrder = new Map(allOrderedCandidates.map((entry, index) => [entry.slug, index]));
  const orderedEntries = [...allOrderedCandidates].sort((first, second) => {
    const placementDifference = comparePlacement(first, second);
    if (placementDifference) return placementDifference;
    const dateDifference = entryDate(second).localeCompare(entryDate(first));
    if (dateDifference) return dateDifference;
    return entryOrder.get(second.slug) - entryOrder.get(first.slug);
  });
  for (let start = 0; start < orderedEntries.length;) {
    let end = start + 1;
    while (end < orderedEntries.length && !comparePlacement(orderedEntries[start], orderedEntries[end]) && entryDate(orderedEntries[start]) === entryDate(orderedEntries[end])) end += 1;
    const paperSlots = [];
    for (let index = start; index < end; index += 1) {
      if (orderedEntries[index].topic === 'papers') paperSlots.push(index);
    }
    const sameDayPapers = paperSlots.map(index => orderedEntries[index]).sort((first, second) => {
      const firstRank = paperRanks.get(first.slug);
      const secondRank = paperRanks.get(second.slug);
      if (firstRank !== undefined || secondRank !== undefined) return (firstRank ?? paperRanks.size) - (secondRank ?? paperRanks.size);
      const firstAuthor = authorPriority(first);
      const secondAuthor = authorPriority(second);
      const priorityDifference = firstAuthor[0] - secondAuthor[0] || firstAuthor[1] - secondAuthor[1];
      if (priorityDifference) return priorityDifference;
      return entryOrder.get(second.slug) - entryOrder.get(first.slug);
    });
    paperSlots.forEach((index, position) => { orderedEntries[index] = sameDayPapers[position]; });
    start = end;
  }
  const orderedPapers = allOrderedCandidates.filter(entry => entry.topic === 'papers').sort((first, second) => {
    const firstRank = paperRanks.get(first.slug);
    const secondRank = paperRanks.get(second.slug);
    if (firstRank !== undefined && secondRank !== undefined) return firstRank - secondRank;
    const firstDate = entrySortDate(first, firstRank !== undefined ? pinnedPaperDate : null);
    const secondDate = entrySortDate(second, secondRank !== undefined ? pinnedPaperDate : null);
    const dateDifference = secondDate.localeCompare(firstDate);
    if (dateDifference) return dateDifference;
    if (firstRank !== undefined || secondRank !== undefined) return (firstRank ?? paperRanks.size) - (secondRank ?? paperRanks.size);
    const firstAuthor = authorPriority(first);
    const secondAuthor = authorPriority(second);
    const priorityDifference = firstAuthor[0] - secondAuthor[0] || firstAuthor[1] - secondAuthor[1];
    if (priorityDifference) return priorityDifference;
    return entryOrder.get(second.slug) - entryOrder.get(first.slug);
  });

  if (content.featuredEntry != null && !entries.has(content.featuredEntry)) throw new Error(`Unknown featured entry: ${content.featuredEntry}`);
  const updateIds = new Set();
  for (const update of content.updates) {
    record(update, 'update');
    identity(update.id, 'update.id');
    if (updateIds.has(update.id)) throw new Error(`Duplicate update ID: ${update.id}`);
    updateIds.add(update.id);
    text(update.text, 'update.text');
    text(update.textEn, 'update.textEn');
    if (update.showOnHome !== undefined && typeof update.showOnHome !== 'boolean') throw new Error('update.showOnHome must be boolean');
    if (update.pinned !== undefined && typeof update.pinned !== 'boolean') throw new Error('update.pinned must be boolean');
    if (update.pinned && update.showOnHome === false) throw new Error('A pinned update cannot set showOnHome to false');
    if (typeof update.date === 'string' && /^\d{4}-\d{2}$/.test(update.date)) date(`${update.date}-01`, 'update.date');
    else date(update.date, 'update.date');
    if (update.entrySlug !== undefined && !entries.has(update.entrySlug)) throw new Error(`Unknown update entry: ${update.entrySlug}`);
    if (update.entrySlug !== undefined) {
      if (update.topicId !== undefined) throw new Error('An entry-linked update inherits its topic; do not specify topicId');
      update.topicId = entries.get(update.entrySlug).topic;
    } else if (update.topicId !== undefined && !topics.has(update.topicId)) {
      throw new Error(`Unknown update topic: ${update.topicId}`);
    }
    resolveLink(update, 'url', true);
    if (update.url !== undefined && update.entrySlug !== undefined) throw new Error('An update must not have both an entry and an external URL');
  }
  const orderedUpdates = [...content.updates].reverse().sort((first, second) => second.date.localeCompare(first.date));
  const homeCandidates = [
    ...orderedUpdates.filter(update => update.pinned),
    ...orderedUpdates.filter(update => !update.pinned),
  ];
  const seenHomeEntries = new Set();
  const homeUpdates = homeCandidates.filter(update => {
    if (update.showOnHome === false) return false;
    if (update.entrySlug) {
      if (seenHomeEntries.has(update.entrySlug)) return false;
      seenHomeEntries.add(update.entrySlug);
    }
    return true;
  }).slice(0, 5);

  function route(key) {
    const result = routes.get(key);
    if (!result) throw new Error(`Unknown page key: ${key}`);
    return result;
  }

  function href(fromKey, toKey) {
    return posix.relative(posix.dirname(route(fromKey).path), route(toKey).path);
  }

  function localize(key, locale) {
    if (!LOCALES.includes(locale)) throw new Error(`Unknown locale: ${locale}`);
    const baseKey = route(key).pageKey;
    return route(locale === 'en' ? `en:${baseKey}` : baseKey).key;
  }

  function current(fromKey, toKey) {
    const from = route(fromKey);
    const to = route(toKey);
    if (from.locale === to.locale && from.pageKey === to.pageKey) return 'page';
    if (from.locale === to.locale && ['entry', 'note', 'note-folder'].includes(from.kind) && to.kind === 'topic' && from.topicId === to.topicId) return 'location';
    return null;
  }

  const navigation = Object.freeze([PAGE_KEYS.HOME, PAGE_KEYS.ARCHIVE, ...content.topics.map(topic => topicKey(topic.id))]);
  freeze(content);
  return Object.freeze({
    content,
    orderedEntries: Object.freeze(orderedEntries),
    orderedPapers: Object.freeze(orderedPapers),
    entriesForTopic: topicId => (topicId === 'papers' ? orderedPapers : orderedEntries.filter(entry => entry.topic === topicId)),
    orderedUpdates: Object.freeze(orderedUpdates),
    homeUpdates: Object.freeze(homeUpdates),
    notes: Object.freeze([...(notesLibrary.notes || [])]),
    noteFolders: notesLibrary.folders || new Map(),
    noteTree: Object.freeze([...(notesLibrary.tree || [])]),
    routes: Object.freeze([...routes.values()]),
    navigation,
    navigationFor: locale => Object.freeze(navigation.map(key => localize(key, locale))),
    localize,
    route,
    href,
    current,
    asset: (fromKey, path) => posix.relative(posix.dirname(route(fromKey).path), path),
    topic: topicId => topics.get(topicId),
    entry: entryId => entries.get(entryId),
    note: slug => notesBySlug.get(slug),
    featured: content.featuredEntry ? entries.get(content.featuredEntry) : null,
  });
}

function noteToFeaturedEntry(note) {
  return {
    slug: note.slug,
    topic: 'notes',
    title: note.title,
    titleEn: note.titleEn,
    originalTitle: note.titleEn || note.title,
    brief: {
      title: note.title,
      titleEn: note.titleEn,
      summary: note.summaryEn,
      summaryZh: note.summary,
    },
    summary: note.summaryEn,
    summaryZh: note.summary,
    publishedAt: note.date,
    updatedAt: note.updatedAt || undefined,
    resources: [],
    isMarkdownNote: true,
  };
}


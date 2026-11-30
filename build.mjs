import { readFile, writeFile, mkdir, readdir, lstat, mkdtemp, rename, rm } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSiteModel, PAGE_KEYS, LOCALES, topicKey, entryKey, noteKey, noteFolderKey, entryTitle, safeUrl } from './routes.mjs';
import { copyFor, summaryFor, articleFor, briefTitleFor } from './i18n.mjs';
import { analyticsSettings, analyticsPath, ANALYTICS_PRIVACY_URL, ANALYTICS_SCRIPT_URL } from './analytics.mjs';
import { loadNotesLibrary } from './notes.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(root, 'site');
const notesLibrary = await loadNotesLibrary(resolve(root, 'notes'));
const model = createSiteModel(JSON.parse(await readFile(resolve(root, 'content.json'), 'utf8')), notesLibrary);
const { content } = model;
const analytics = analyticsSettings(JSON.parse(await readFile(resolve(root, 'analytics.json'), 'utf8')));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function externalLink(url, label, className = '') {
  return `<a href="${escapeHtml(safeUrl(url))}"${className ? ` class="${className}"` : ''}>${escapeHtml(label)}</a>`;
}

function link(fromKey, toKey, label, className = '', indicateCurrent = false) {
  const targetKey = model.localize(toKey, model.route(fromKey).locale);
  const current = indicateCurrent ? model.current(fromKey, targetKey) : null;
  return `<a href="${escapeHtml(model.href(fromKey, targetKey))}" data-route-key="${escapeHtml(targetKey)}"${className ? ` class="${className}"` : ''}${current ? ` aria-current="${current}"` : ''}>${escapeHtml(label)}</a>`;
}

function topicLabels(topicId, locale) {
  const topic = model.topic(topicId);
  return locale === 'en' ? topic.en : topic;
}

function languageSwitcher(pageKey) {
  const { locale } = model.route(pageKey);
  return `<nav class="language-switch" aria-label="${copyFor(locale).language}">${LOCALES.map(language => {
    const targetKey = model.localize(pageKey, language);
    return `<a href="${escapeHtml(model.href(pageKey, targetKey))}" data-route-key="${escapeHtml(targetKey)}" lang="${language}" hreflang="${language}"${locale === language ? ' aria-current="page"' : ''}>${language === 'en' ? 'English' : '中文'}</a>`;
  }).join('<span aria-hidden="true">/</span>')}</nav>`;
}

function navigation(pageKey) {
  const { locale } = model.route(pageKey);
  const labels = copyFor(locale);
  return `<nav class="topic-navigation" aria-label="${labels.browseTopics}"><ul>${model.navigation.map(key => {
    const label = key === PAGE_KEYS.HOME ? labels.home : key === PAGE_KEYS.ARCHIVE ? labels.archive : topicLabels(model.route(key).topicId, locale).name;
    return `<li>${link(pageKey, key, label, '', true)}</li>`;
  }).join('')}</ul></nav>`;
}

function updateList(updates, pageKey) {
  const { locale } = model.route(pageKey);
  const labels = copyFor(locale);
  return `<ul class="update-list">${updates.map(update => {
    const text = locale === 'en' ? update.textEn : update.text;
    const message = update.entrySlug ? link(pageKey, entryKey(update.entrySlug), text) : update.url ? externalLink(update.url, text) : escapeHtml(text);
    const category = update.topicId ? link(pageKey, topicKey(update.topicId), topicLabels(update.topicId, locale).name) : labels.generalUpdate;
    return `<li data-update-key="${escapeHtml(update.id)}"><div class="update-meta"><time datetime="${escapeHtml(update.date)}">${escapeHtml(update.date.replaceAll('-', '.'))}</time><span class="update-topic">${category}</span></div><p class="update-body">${message}</p></li>`;
  }).join('')}</ul>`;
}

function recentUpdates(pageKey) {
  const labels = copyFor(model.route(pageKey).locale);
  return model.route(pageKey).kind === 'home' && model.orderedUpdates.length ? `<aside class="updates" aria-labelledby="updates-heading"><div class="updates-heading"><h2 id="updates-heading">${labels.updates}</h2>${link(pageKey, PAGE_KEYS.UPDATES, labels.moreUpdates, 'updates-more')}</div>${model.homeUpdates.length ? updateList(model.homeUpdates, pageKey) : `<p>${labels.homeUpdatesEmpty}</p>`}</aside>` : '';
}

function allUpdates(pageKey) {
  const years = new Map();
  for (const update of model.orderedUpdates) {
    const year = update.date.slice(0, 4);
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(update);
  }
  return `<div class="updates-archive">${[...years].map(([year, updates]) => `<section aria-labelledby="updates-${year}"><h2 id="updates-${year}">${year}</h2>${updateList(updates, pageKey)}</section>`).join('')}</div>`;
}

function folderLabel(folder, locale) {
  return locale === 'en' ? folder.nameEn : folder.name;
}

function folderDescription(folder, locale) {
  return locale === 'en' ? folder.descriptionEn : folder.description;
}

function noteTitleFor(note, locale) {
  return locale === 'en' ? note.titleEn : note.title;
}

function noteSummaryFor(note, locale) {
  return locale === 'en' ? note.summaryEn : note.summary;
}

function isNotesWorkspaceRoute(route) {
  return route.kind === 'note' || route.kind === 'note-folder' || (route.kind === 'topic' && route.topicId === 'notes');
}

const CHEVRON_ICON = '<svg class="folder-chevron" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';
const SIDEBAR_OPEN_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1.6"/><path d="M6 2.5v11"/></svg>';
const SIDEBAR_CLOSE_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1.6"/><path d="M6 2.5v11"/><path d="M10.5 6.2 8.7 8l1.8 1.8"/></svg>';

function renderExplorerNodes(nodes, pageKey, activeFolderPath, activeNoteSlug, depth = 0) {
  const { locale } = model.route(pageKey);
  const labels = copyFor(locale);
  return `<ul class="explorer-tree">${nodes.map(folder => {
    const isActiveFolder = activeFolderPath === folder.path && !activeNoteSlug;
    const childrenHtml = folder.children.length ? renderExplorerNodes(folder.children, pageKey, activeFolderPath, activeNoteSlug, depth + 1) : '';
    const filesHtml = folder.notes.length
      ? `<ul class="explorer-files">${folder.notes.map(note => {
        const isCurrent = activeNoteSlug === note.slug;
        const badge = locale === 'en' && note.chineseOnly ? `<span class="lang-badge" aria-label="Chinese">${labels.noteLangBadge}</span>` : '';
        const targetKey = model.localize(noteKey(note.slug), locale);
        const title = noteTitleFor(note, locale);
        return `<li class="${isCurrent ? 'is-active' : ''}"><a href="${escapeHtml(model.href(pageKey, targetKey))}" data-route-key="${escapeHtml(targetKey)}" title="${escapeHtml(title)}"${isCurrent ? ' aria-current="page"' : ''}><span class="explorer-file-label">${escapeHtml(title)}</span>${badge}</a></li>`;
      }).join('')}</ul>`
      : '';
    return `<li class="explorer-folder"><details class="explorer-branch" data-folder-path="${escapeHtml(folder.path)}" open><summary${isActiveFolder ? ' class="is-current-folder"' : ''}>${CHEVRON_ICON}<span class="explorer-folder-label">${escapeHtml(folderLabel(folder, locale))}</span></summary>${childrenHtml}${filesHtml}</details></li>`;
  }).join('')}</ul>`;
}

function notesExplorer(pageKey) {
  const route = model.route(pageKey);
  const labels = copyFor(route.locale);
  const activeFolderPath = route.folderPath || '';
  const activeNoteSlug = route.noteSlug || '';
  const notesRootKey = model.localize(topicKey('notes'), route.locale);
  const isRoot = route.kind === 'topic' && route.topicId === 'notes';
  return `<aside class="notes-sidebar" id="notes-sidebar" aria-labelledby="notes-explorer-heading">
    <div class="sidebar-header">
      <h2 id="notes-explorer-heading">${labels.notesExplorer}<span class="sidebar-count"> · ${model.notes.length}</span></h2>
      <div class="sidebar-actions">
        <button type="button" class="sidebar-tree-toggle" data-tree-toggle aria-label="${escapeHtml(labels.collapseAllFoldersTitle)}" title="${escapeHtml(labels.collapseAllFoldersTitle)}">${escapeHtml(labels.collapseAllFolders)}</button>
        <button type="button" class="sidebar-collapse-btn" data-sidebar-close aria-label="${escapeHtml(labels.collapseSidebar)}" title="${escapeHtml(labels.collapseSidebar)}">${SIDEBAR_CLOSE_ICON}</button>
      </div>
    </div>
    <div class="sidebar-nav-root">
      <a class="explorer-all" href="${escapeHtml(model.href(pageKey, notesRootKey))}" data-route-key="${escapeHtml(notesRootKey)}"${isRoot ? ' aria-current="page"' : ''}>${labels.allNotes}</a>
    </div>
    ${renderExplorerNodes(model.noteTree, pageKey, activeFolderPath, activeNoteSlug)}
  </aside><div class="sidebar-backdrop" data-sidebar-close hidden></div>`;
}

function buildOutlineTree(headings) {
  const roots = [];
  const stack = [];
  for (const heading of headings) {
    const node = { heading, children: [] };
    while (stack.length && stack[stack.length - 1].heading.level >= heading.level) {
      stack.pop();
    }
    if (stack.length) {
      stack[stack.length - 1].children.push(node);
    } else {
      roots.push(node);
    }
    stack.push(node);
  }
  return roots;
}

function renderOutlineNodes(nodes, depth = 0) {
  return `<ul class="toc-tree toc-depth-${depth}">${nodes.map(node => {
    const linkHtml = `<a class="toc-link" href="#${escapeHtml(node.heading.id)}" title="${escapeHtml(node.heading.text)}"><span>${escapeHtml(node.heading.text)}</span></a>`;
    if (!node.children.length) {
      return `<li class="toc-item">${linkHtml}</li>`;
    }
    if (depth === 0) {
      return `<li class="toc-item toc-section">${linkHtml}${renderOutlineNodes(node.children, depth + 1)}</li>`;
    }
    return `<li class="toc-item"><details class="toc-branch"><summary>${CHEVRON_ICON}${linkHtml}</summary>${renderOutlineNodes(node.children, depth + 1)}</details></li>`;
  }).join('')}</ul>`;
}

function noteOutlineSidebar(pageKey, headings) {
  const route = model.route(pageKey);
  const labels = copyFor(route.locale);
  const notesRootKey = model.localize(topicKey('notes'), route.locale);
  const outlineTree = buildOutlineTree(headings);
  return `<aside class="notes-sidebar note-toc-sidebar" id="notes-sidebar" aria-labelledby="notes-explorer-heading">
    <div class="sidebar-header">
      <a class="sidebar-back" href="${escapeHtml(model.href(pageKey, notesRootKey))}" data-route-key="${escapeHtml(notesRootKey)}">← ${labels.backToNotes}</a>
      <button type="button" class="sidebar-collapse-btn" data-sidebar-close aria-label="${escapeHtml(labels.collapseSidebar)}" title="${escapeHtml(labels.collapseSidebar)}">${SIDEBAR_CLOSE_ICON}</button>
    </div>
    <h2 class="sidebar-section-label" id="notes-explorer-heading">${labels.articleToc}</h2>
    <nav class="sidebar-toc" aria-label="${labels.articleToc}">
      ${renderOutlineNodes(outlineTree)}
    </nav>
    <details class="sidebar-switch">
      <summary>${CHEVRON_ICON}<span>${labels.switchNotes}</span></summary>
      <div class="sidebar-switch-body">
        ${renderExplorerNodes(model.noteTree, pageKey, route.folderPath || '', route.noteSlug || '')}
      </div>
    </details>
  </aside><div class="sidebar-backdrop" data-sidebar-close hidden></div>`;
}

function notesTopbar(pageKey, breadcrumbInner, buttonLabel = null) {
  const labels = copyFor(model.route(pageKey).locale);
  const label = buttonLabel || labels.openSidebar;
  return `<div class="notes-topbar"><button type="button" class="sidebar-open-btn" data-sidebar-open aria-controls="notes-sidebar" aria-expanded="true" title="${escapeHtml(labels.showSidebar)}">${SIDEBAR_OPEN_ICON}<span>${escapeHtml(label)}</span></button><p class="breadcrumb">${breadcrumbInner}</p></div>`;
}

function noteListItems(notes, pageKey, showFolder = true) {
  const { locale } = model.route(pageKey);
  const labels = copyFor(locale);
  return `<ul class="note-list">${notes.map(note => {
    const targetKey = model.localize(noteKey(note.slug), locale);
    const folder = model.noteFolders.get(note.folderPath);
    const folderTargetKey = model.localize(noteFolderKey(note.folderPath), locale);
    const badge = locale === 'en' && note.chineseOnly ? `<span class="lang-badge">${labels.noteLangBadge}</span>` : '';
    const folderText = folder && folder.parentPath && model.noteFolders.get(folder.parentPath)?.parentPath
      ? `${folderLabel(model.noteFolders.get(folder.parentPath), locale)} / ${folderLabel(folder, locale)}`
      : folder ? folderLabel(folder, locale) : '';
    const folderChip = showFolder && folder
      ? `<a class="note-folder-chip" href="${escapeHtml(model.href(pageKey, folderTargetKey))}" data-route-key="${escapeHtml(folderTargetKey)}">${escapeHtml(folderText)}</a>`
      : '';
    const stats = [labels.readingTime.replace('{minutes}', String(note.readingMinutes || 1))];
    if (note.imageCount > 0) stats.push(labels.imageCount.replace('{count}', String(note.imageCount)));
    const statsHtml = `<span class="note-stats">${escapeHtml(stats.join(' · '))}</span>`;
    return `<li data-note-key="${noteKey(note.slug)}"><div class="note-row-head"><a class="note-title" href="${escapeHtml(model.href(pageKey, targetKey))}" data-route-key="${escapeHtml(targetKey)}">${escapeHtml(noteTitleFor(note, locale))}</a>${badge}<div class="note-row-meta">${folderChip}${statsHtml}<time datetime="${escapeHtml(note.date)}">${escapeHtml(note.date)}</time></div></div><p class="note-summary">${escapeHtml(noteSummaryFor(note, locale))}</p></li>`;
  }).join('')}</ul>`;
}

function renderSubtopicPills(children, pageKey) {
  const { locale } = model.route(pageKey);
  return `<div class="subtopic-pills">${children.map(child => {
    const target = model.localize(noteFolderKey(child.path), locale);
    const nested = child.children.length
      ? `<span class="subtopic-nested">(${child.children.map(grand => {
        const grandTarget = model.localize(noteFolderKey(grand.path), locale);
        return `<a href="${escapeHtml(model.href(pageKey, grandTarget))}" data-route-key="${escapeHtml(grandTarget)}">${escapeHtml(folderLabel(grand, locale))} ${grand.totalCount}</a>`;
      }).join(' / ')})</span>`
      : '';
    return `<span class="subtopic-group"><a class="subtopic-pill" href="${escapeHtml(model.href(pageKey, target))}" data-route-key="${escapeHtml(target)}"><span>${escapeHtml(folderLabel(child, locale))}</span><span class="pill-count">${child.totalCount}</span></a>${nested}</span>`;
  }).join('')}</div>`;
}

function renderFolderIndex(folders, pageKey) {
  const { locale } = model.route(pageKey);
  const labels = copyFor(locale);
  return `<ul class="folder-index">${folders.map(folder => {
    const folderTarget = model.localize(noteFolderKey(folder.path), locale);
    const subHtml = folder.children.length ? renderSubtopicPills(folder.children, pageKey) : '';
    return `<li class="folder-row"><div class="folder-row-head"><h3><a href="${escapeHtml(model.href(pageKey, folderTarget))}" data-route-key="${escapeHtml(folderTarget)}">${escapeHtml(folderLabel(folder, locale))}</a></h3><span class="folder-row-count">${labels.noteCount.replace('{count}', String(folder.totalCount))}</span></div><p class="folder-row-desc">${escapeHtml(folderDescription(folder, locale))}</p>${subHtml}</li>`;
  }).join('')}</ul>`;
}

function page({ pageKey, title, body, description, sidebarHtml = '' }) {
  const route = model.route(pageKey);
  const labels = copyFor(route.locale);
  const name = route.locale === 'en' ? content.name : content.nameZh;
  const siteTitle = route.locale === 'en' ? content.titleEn : content.title;
  const notesWorkspace = isNotesWorkspaceRoute(route) && model.notes.length > 0;
  const isNoteDetail = route.kind === 'note';
  const friends = content.friendLinks.length ? `<aside class="side-block friend-links" aria-labelledby="friend-links-heading"><h2 id="friend-links-heading">${labels.friendLinks}</h2><ul>${content.friendLinks.map(friend => `<li>${externalLink(friend.url, friend.label)}</li>`).join('')}</ul></aside>` : '';
  const canonicalPath = model.route(model.localize(pageKey, route.locale)).path;
  const analyticsTag = analytics ? `<script defer src="${escapeHtml(model.asset(pageKey, 'analytics.js'))}" data-analytics-origin="${escapeHtml(analytics.origin)}" data-analytics-endpoint="${escapeHtml(analytics.endpoint)}" data-analytics-script="${ANALYTICS_SCRIPT_URL}" data-analytics-path="${analyticsPath(canonicalPath)}"></script>` : '';
  const notesUiTag = notesWorkspace ? `<script defer src="${escapeHtml(model.asset(pageKey, 'notes-ui.js'))}"></script>` : '';
  const bodyClasses = [];
  if (route.kind === 'home') bodyClasses.push('home-page');
  if (notesWorkspace) bodyClasses.push('notes-workspace');
  if (isNoteDetail) bodyClasses.push('note-detail-page');
  const bodyClass = bodyClasses.length ? ` class="${bodyClasses.join(' ')}"` : '';
  return `<!doctype html>
<html lang="${route.locale}" data-page-key="${escapeHtml(pageKey)}" data-content-key="${escapeHtml(route.pageKey)}"${route.topicId ? ` data-topic-key="${escapeHtml(model.localize(topicKey(route.topicId), route.locale))}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)} — ${escapeHtml(siteTitle)}</title>
  <link rel="stylesheet" href="${escapeHtml(model.asset(pageKey, 'styles.css'))}">
  ${route.canonicalKey ? `<link rel="canonical" href="${escapeHtml(model.href(pageKey, model.localize(pageKey, route.locale)))}">` : ''}
  ${LOCALES.map(locale => `<link rel="alternate" hreflang="${locale}" href="${escapeHtml(model.href(pageKey, model.localize(pageKey, locale)))}">`).join('\n  ')}
  ${analyticsTag}
  ${notesUiTag}
</head>
<body${bodyClass}>
  <a class="skip" href="#content">${labels.skip}</a>
  <div class="shell">
    <header class="masthead">
      ${link(pageKey, PAGE_KEYS.HOME, siteTitle, 'site-title', true)}
      <div class="header-tools">${languageSwitcher(pageKey)}<a class="external" href="${escapeHtml(safeUrl(content.github))}">GitHub</a></div>
    </header>
    ${navigation(pageKey)}
    <div class="layout">
      ${recentUpdates(pageKey)}
      ${notesWorkspace ? (sidebarHtml || notesExplorer(pageKey)) : ''}
      <main id="content" tabindex="-1">${body}</main>
      ${notesWorkspace ? '' : `<div class="sidebar">
        <aside class="side-block about" aria-labelledby="about-heading">
          <h2 id="about-heading">${labels.about}</h2>
          <p>${escapeHtml(name)} · ${labels.affiliation}</p>
          <p class="muted">${labels.aboutBody}</p>
          <p class="profile-links">${externalLink(content.github, 'GitHub')}</p>
        </aside>
        ${friends}
      </div>`}
    </div>
    <footer class="footer"><p>${escapeHtml(siteTitle)}</p>${analytics ? `<p class="analytics-notice">${labels.analyticsNotice} ${externalLink(ANALYTICS_PRIVACY_URL, labels.analyticsPrivacy)}</p>` : ''}</footer>
  </div>
</body>
</html>
`;
}

function metadata(entry, pageKey) {
  const { locale } = model.route(pageKey);
  return `<div class="article-meta">${copyFor(locale).category}${link(pageKey, topicKey(entry.topic), topicLabels(entry.topic, locale).name)}${entry.publishedAt ? `　<time datetime="${entry.publishedAt}">${entry.publishedAt}</time>` : ''}${entry.updatedAt ? `　${copyFor(locale).updated} <time datetime="${entry.updatedAt}">${entry.updatedAt}</time>` : ''}</div>`;
}

function publicationDetails(entry) {
  if (entry.topic !== 'papers' || !entry.publication) return '';
  const { status, venue, year, url } = entry.publication;
  const label = status === 'accepted' ? `Accepted by ${venue}` : status === 'published' ? `Published in ${venue}` : `Preprint${venue ? ` on ${venue}` : ''}`;
  const text = `${label}${year ? ` (${year})` : ''}`;
  return `<p class="publication-status" lang="en">${url ? externalLink(url, text, 'venue-pill') : `<span class="venue-pill">${escapeHtml(text)}</span>`}</p>`;
}

function compactVenueText(publication) {
  const { status, venue, year } = publication;
  if (status === 'preprint') {
    if (!venue) return 'Preprint';
    return venue.toLowerCase() === 'arxiv' ? 'arXiv' : venue;
  }
  const normalized = (venue || '')
    .replace(/^EMNLP main conference$/i, 'EMNLP')
    .replace(/^NeurIPS Datasets and Benchmarks Track$/i, 'NeurIPS')
    .replace(/^ACM Transactions on Knowledge Discovery from Data \(TKDD\)$/i, 'ACM TKDD');
  return `${normalized}${year ? ` ${year}` : ''}`.trim();
}

function publicationInlineTag(entry) {
  if (entry.topic !== 'papers' || !entry.publication) return '';
  const text = compactVenueText(entry.publication);
  const { url } = entry.publication;
  return `<span class="entry-venue" lang="en"> (${url ? externalLink(url, text, 'venue-link') : escapeHtml(text)})</span>`;
}

function publicationKickerTag(entry) {
  if (entry.topic !== 'papers' || !entry.publication) return '';
  const text = compactVenueText(entry.publication);
  const { url } = entry.publication;
  return `<span class="kicker-venue" lang="en">${url ? externalLink(url, text, 'venue-link') : escapeHtml(text)}</span>`;
}

function compactPaperResourceLabel(label) {
  if (label === 'Paper PDF') return 'PDF';
  if (label === 'GitHub repository') return 'GitHub';
  if (/\bdataset$/i.test(label)) return 'Dataset';
  return label;
}

function authorLine(entry) {
  if (entry.topic !== 'papers') return '';
  const authors = entry.authors.map(author => {
    const name = author.isSelf ? `<strong>${escapeHtml(author.name)}</strong>` : escapeHtml(author.name);
    const markers = `${author.equalContribution ? '<sup title="Equal contribution">*</sup>' : ''}${author.corresponding ? '<sup title="Corresponding author">†</sup>' : ''}`;
    return `<span class="author-name">${name}${markers}</span>`;
  }).join(', ');
  return `<div class="paper-authors" lang="en"><p class="author-list">${authors}</p></div>`;
}

function entryRouteKey(entry) {
  return entry.isMarkdownNote ? noteKey(entry.slug) : entryKey(entry.slug);
}

function entryList(entries, pageKey, showTopic = true) {
  const { locale } = model.route(pageKey);
  const labels = copyFor(locale);
  const listClass = showTopic ? 'entry-list entry-list-plain' : 'entry-list';
  return `<ul class="${listClass}">${entries.map(entry => {
    const summary = summaryFor(entry, locale);
    const projectDate = entry.topic !== 'papers' && (entry.updatedAt || entry.publishedAt)
      ? `<span class="entry-date">${entry.updatedAt ? `${labels.updated} <time datetime="${entry.updatedAt}">${entry.updatedAt}</time>` : `<time datetime="${entry.publishedAt}">${entry.publishedAt}</time>`}</span>`
      : '';
    const primaryProjectResource = entry.topic !== 'papers' && entry.resources?.length
      ? (entry.resources.find(resource => resource.url.includes('github.com')) || entry.resources[0])
      : null;
    const bottomProjectDate = showTopic ? '' : projectDate;
    const resourcesHtml = entry.topic === 'papers' && entry.resources.length
      ? `<p class="paper-resources" lang="en">${entry.resources.map(resource => externalLink(resource.url, compactPaperResourceLabel(resource.label), 'resource-pill')).join('')}</p>`
      : primaryProjectResource || bottomProjectDate
        ? `<p class="entry-resources">${primaryProjectResource ? externalLink(primaryProjectResource.url, locale === 'en' ? primaryProjectResource.labelEn : primaryProjectResource.label, 'resource-pill') : ''}${bottomProjectDate}</p>`
        : '';
    if (showTopic) {
      const kickerMeta = entry.topic === 'papers' ? publicationKickerTag(entry) : projectDate;
      const kicker = `<div class="entry-kicker"><span class="kicker-topic">${escapeHtml(topicLabels(entry.topic, locale).name)}</span>${kickerMeta ? `<span class="kicker-sep" aria-hidden="true">·</span>${kickerMeta}` : ''}</div>`;
      return `<li data-entry-key="${entryKey(entry.slug)}">${kicker}<div class="entry-head"${entry.topic === 'papers' ? ' lang="en"' : ''}>${link(pageKey, entryRouteKey(entry), entryTitle(entry, locale), 'entry-title')}</div>${authorLine(entry)}<p class="entry-summary" lang="${summary.lang}">${escapeHtml(summary.text)}</p>${resourcesHtml}</li>`;
    }
    return `<li data-entry-key="${entryKey(entry.slug)}"><span${entry.topic === 'papers' ? ' lang="en"' : ''}>${link(pageKey, entryRouteKey(entry), entryTitle(entry, locale), 'entry-title')}</span>${publicationInlineTag(entry)}${authorLine(entry)}<p class="entry-summary" lang="${summary.lang}">${escapeHtml(summary.text)}</p>${resourcesHtml}</li>`;
  }).join('')}</ul>`;
}

function overviewList(pageKey) {
  const { locale } = model.route(pageKey);
  return `<ul class="overview-list">${model.orderedEntries.map(entry => {
    const summary = entry.brief ? { text: locale === 'en' ? entry.brief.summary : entry.brief.summaryZh, lang: locale } : summaryFor(entry, locale);
    return `<li data-entry-key="${entryKey(entry.slug)}"><h2>${link(pageKey, entryRouteKey(entry), briefTitleFor(entry, locale))}</h2><p lang="${summary.lang}">${escapeHtml(summary.text)}</p></li>`;
  }).join('')}</ul>`;
}

const pages = new Map();
function addPage(pageKey, title, body, description, sidebarHtml = '') {
  pages.set(model.route(pageKey).path, page({ pageKey, title, body, description, sidebarHtml }));
}

for (const locale of LOCALES) {
  const labels = copyFor(locale);
  const homeKey = model.localize(PAGE_KEYS.HOME, locale);
  const archiveKey = model.localize(PAGE_KEYS.ARCHIVE, locale);
  const updatesKey = model.localize(PAGE_KEYS.UPDATES, locale);
  addPage(homeKey, labels.home, `<h1>${labels.overview}</h1><p class="page-intro">${labels.overviewIntro}</p>
  ${content.entries.length ? overviewList(homeKey) : `<p>${labels.empty}</p>`}
  <p class="all-content">${link(homeKey, PAGE_KEYS.ARCHIVE, `${labels.archive} »`)}</p>`, labels.homeDescription);

  addPage(archiveKey, labels.archive, `<p class="breadcrumb">${link(archiveKey, PAGE_KEYS.HOME, labels.home)} / ${labels.archive}</p><h1>${labels.archive}</h1><p class="page-intro">${labels.archiveIntro}</p>${content.entries.length ? entryList(model.orderedEntries, archiveKey) : `<p>${labels.empty}</p>`}`, labels.archiveDescription);

  addPage(updatesKey, labels.allUpdates, `<p class="breadcrumb">${link(updatesKey, PAGE_KEYS.HOME, labels.home)} / ${labels.allUpdates}</p><h1>${labels.allUpdates}</h1><p class="page-intro">${labels.updatesIntro}</p>${model.orderedUpdates.length ? allUpdates(updatesKey) : `<p>${labels.emptyUpdates}</p>`}<p class="all-content">${link(updatesKey, PAGE_KEYS.HOME, labels.backHome)}</p>`, labels.updatesIntro);

  for (const route of model.routes.filter(route => route.kind === 'topic' && route.locale === locale)) {
    const key = route.key;
    const translated = topicLabels(route.topicId, locale);
    if (route.topicId === 'notes' && model.notes.length > 0) {
      const body = `${notesTopbar(key, `${link(key, PAGE_KEYS.HOME, labels.home)} / ${escapeHtml(translated.name)}`)}
      <h1>${escapeHtml(translated.name)}</h1>
      <p class="page-intro">${escapeHtml(translated.description)} ${labels.noteDirectoryHint}</p>
      <section class="notes-section"><h2>${labels.subfolders}</h2>${renderFolderIndex(model.noteTree, key)}</section>
      <section class="notes-section"><h2>${labels.recentNotes}</h2>${noteListItems(model.notes.slice(0, 5), key, true)}</section>`;
      addPage(key, translated.name, body, translated.description);
      continue;
    }
    const entries = model.orderedEntries.filter(entry => entry.topic === route.topicId);
    addPage(key, translated.name, `<p class="breadcrumb">${link(key, PAGE_KEYS.HOME, labels.home)} / ${escapeHtml(translated.name)}</p><h1>${escapeHtml(translated.name)}</h1><p class="page-intro">${escapeHtml(translated.description)}</p>${entries.length ? entryList(entries, key, false) : `<div class="empty"><p>${escapeHtml(translated.empty)}</p>${link(key, PAGE_KEYS.ARCHIVE, labels.viewEntries)}</div>`}`, translated.description);
  }

  for (const route of model.routes.filter(route => route.kind === 'note-folder' && route.locale === locale)) {
    const key = route.key;
    const folder = model.noteFolders.get(route.folderPath);
    const notesTopic = topicLabels('notes', locale);
    const segments = folder.path.split('/');
    const crumbLinks = [link(key, PAGE_KEYS.HOME, labels.home), link(key, topicKey('notes'), notesTopic.name)];
    for (let depth = 1; depth < segments.length; depth += 1) {
      const ancestorPath = segments.slice(0, depth).join('/');
      crumbLinks.push(link(key, noteFolderKey(ancestorPath), folderLabel(model.noteFolders.get(ancestorPath), locale)));
    }
    crumbLinks.push(escapeHtml(folderLabel(folder, locale)));
    const descendantNotes = model.notes.filter(note => note.folderPath === folder.path || note.folderPath.startsWith(`${folder.path}/`));
    const subfoldersHtml = folder.children.length
      ? `<section class="notes-section"><h2>${labels.subfolders}</h2>${renderFolderIndex(folder.children, key)}</section>`
      : '';
    const body = `${notesTopbar(key, crumbLinks.join(' / '))}
    <h1>${escapeHtml(folderLabel(folder, locale))}</h1>
    <p class="page-intro">${escapeHtml(folderDescription(folder, locale))}</p>
    ${subfoldersHtml}
    <section class="notes-section"><h2>${labels.notesInFolder}</h2>${descendantNotes.length ? noteListItems(descendantNotes, key, folder.children.length > 0) : `<p>${labels.empty}</p>`}</section>`;
    addPage(key, folderLabel(folder, locale), body, folderDescription(folder, locale) || notesTopic.description);
  }

  for (const note of model.notes) {
    const key = model.localize(noteKey(note.slug), locale);
    const notesTopic = topicLabels('notes', locale);
    const crumbLinks = [link(key, PAGE_KEYS.HOME, labels.home), link(key, topicKey('notes'), notesTopic.name)];
    for (let depth = 1; depth <= note.folderSegments.length; depth += 1) {
      const ancestorPath = note.folderSegments.slice(0, depth).join('/');
      crumbLinks.push(link(key, noteFolderKey(ancestorPath), folderLabel(model.noteFolders.get(ancestorPath), locale)));
    }
    const translatedBody = locale === 'en' && note.htmlEn;
    const headings = translatedBody ? note.headingsEn : note.headings;
    let renderedBody = (translatedBody || note.html).replace(/<img([^>]*?)src="assets\/notes\/([^\"]+)"([^>]*?)>/g, (_, beforeAttrs, filename, afterAttrs) => {
      const assetKey = `assets/notes/${filename}`;
      const dims = notesLibrary.assetDimensions?.get(assetKey);
      const dimAttrs = dims ? ` width="${dims.width}" height="${dims.height}"` : '';
      return `<img${beforeAttrs}src="${escapeHtml(model.asset(key, assetKey))}"${dimAttrs}${afterAttrs}>`;
    });
    if (locale === 'en') {
      renderedBody = renderedBody.replaceAll('>复制</button>', `>${labels.copyCode}</button>`);
    }
    const sidebarHtml = headings.length >= 1 ? noteOutlineSidebar(key, headings) : '';
    const langNotice = locale === 'en' && note.chineseOnly
      ? `<p class="note-lang-notice">${labels.noteChineseOnly}</p>`
      : '';
    const sourceHtml = note.sourceUrl
      ? `　·　<a href="${escapeHtml(note.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml((locale === 'en' ? note.sourceLabelEn : note.sourceLabel) || labels.noteOriginalSource)}</a>`
      : '';
    const statsParts = [labels.readingTime.replace('{minutes}', String(note.readingMinutes || 1))];
    if (note.imageCount > 0) statsParts.push(labels.imageCount.replace('{count}', String(note.imageCount)));
    const statsMeta = `　·　<span class="meta-stats">${escapeHtml(statsParts.join(' · '))}</span>`;
    const siblingNotes = model.noteFolders.get(note.folderPath)?.notes || [];
    const siblingIndex = siblingNotes.findIndex(item => item.slug === note.slug);
    const prevNote = siblingIndex > 0 ? siblingNotes[siblingIndex - 1] : null;
    const nextNote = siblingIndex >= 0 && siblingIndex + 1 < siblingNotes.length ? siblingNotes[siblingIndex + 1] : null;
    const body = `${notesTopbar(key, crumbLinks.join(' / '), headings.length >= 1 ? labels.articleToc : labels.openSidebar)}
    <article class="note-article" data-note-key="${noteKey(note.slug)}">
      <h1>${escapeHtml(noteTitleFor(note, locale))}</h1>
      <div class="article-meta">${link(key, noteFolderKey(note.folderPath), folderLabel(model.noteFolders.get(note.folderPath), locale))}　<time datetime="${note.date}">${note.date}</time>${note.updatedAt ? `　${labels.updated} <time datetime="${note.updatedAt}">${note.updatedAt}</time>` : ''}${statsMeta}${sourceHtml}</div>
      ${langNotice}
      <div class="article-body markdown-body" lang="${translatedBody ? 'en' : 'zh-CN'}">${renderedBody}</div>
    </article>
    <nav class="article-nav" aria-label="${labels.articleNavigation}">
      ${prevNote ? link(key, noteKey(prevNote.slug), `${labels.notePrev}${noteTitleFor(prevNote, locale)}`) : link(key, noteFolderKey(note.folderPath), labels.backToTopic.replace('{topic}', folderLabel(model.noteFolders.get(note.folderPath), locale)))}
      ${nextNote ? link(key, noteKey(nextNote.slug), `${labels.noteNext}${noteTitleFor(nextNote, locale)}`) : ''}
    </nav>`;
    addPage(key, noteTitleFor(note, locale), body, noteSummaryFor(note, locale), sidebarHtml);
  }

  for (const entry of content.entries) {
    const key = model.localize(entryKey(entry.slug), locale);
    const topic = topicLabels(entry.topic, locale);
    const article = articleFor(entry, locale);
    const sections = article.sections.map(section => `<section><h2>${escapeHtml(section.title)}</h2>${(section.paragraphs || []).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}${section.items ? `<ul>${section.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}</section>`).join('');
    const related = model.orderedEntries.find(candidate => candidate.slug !== entry.slug && candidate.topic === entry.topic);
    const body = `<p class="breadcrumb">${link(key, PAGE_KEYS.HOME, labels.home)} / ${link(key, topicKey(entry.topic), topic.name)}</p>
    <article data-entry-key="${entryKey(entry.slug)}">
      <h1${entry.topic === 'papers' ? ' lang="en"' : ''}>${escapeHtml(article.title)}</h1>
      ${authorLine(entry)}
      ${metadata(entry, key)}
      ${publicationDetails(entry)}
      <div class="article-body" lang="${article.lang}"><p>${escapeHtml(article.summary)}</p>${sections}
        ${article.resources.length ? `<section><h2>${entry.topic === 'papers' ? 'Resources' : labels.resources}</h2><ul class="resource-list">${article.resources.map(resource => `<li>${externalLink(resource.url, resource.label)}</li>`).join('')}</ul></section>` : ''}
      </div>
    </article>
    <nav class="article-nav" aria-label="${labels.articleNavigation}">${link(key, topicKey(entry.topic), labels.backToTopic.replace('{topic}', topic.name))}${related ? link(key, entryRouteKey(related), `${labels.readRelated}${entryTitle(related, locale)}`) : ''}</nav>`;
    addPage(key, article.title, body, article.summary);
  }
}

const artifacts = new Map([
  ...pages,
  ...await Promise.all([...(notesLibrary.assets || [])].map(async ([destination, source]) => [destination, await readFile(source)])),
  ['styles.css', await readFile(resolve(root, 'styles.css'), 'utf8')],
  ['robots.txt', 'User-agent: *\nAllow: /\n'],
  ...(model.notes.length ? [['notes-ui.js', await readFile(resolve(root, 'notes-ui.js'), 'utf8')]] : []),
  ...(analytics ? [['analytics.js', await readFile(resolve(root, 'analytics.js'), 'utf8')]] : []),
]);

async function checkExisting(directory) {
  let existing;
  try {
    if ((await lstat(directory)).isSymbolicLink()) throw new Error(`Refusing linked output directory: ${directory}`);
    existing = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const item of existing) {
    const path = resolve(directory, item.name);
    const relativePath = path.slice(output.length + 1).split(sep).join('/');
    if (item.isSymbolicLink()) throw new Error(`Refusing to overwrite linked output: ${path}`);
    if (item.isDirectory()) {
      if (artifacts.has(relativePath)) throw new Error(`Output file conflicts with existing directory: ${path}`);
      await checkExisting(path);
    } else {
      if (!item.isFile()) throw new Error(`Unsupported output file type: ${path}`);
      if ([...artifacts.keys()].some(target => target.startsWith(`${relativePath}/`))) throw new Error(`Output directory conflicts with existing file: ${path}`);
      if (item.name.endsWith('.html') && !pages.has(relativePath)) throw new Error(`Unregistered existing page preserved; review its URL before rebuilding: ${path}`);
    }
  }
}

const lockDirectory = resolve(root, '.build-lock');
try {
  await mkdir(lockDirectory);
} catch (error) {
  if (error.code === 'EEXIST') throw new Error('Build output is locked. Wait for the other build; after a crash, inspect .build-lock before removing it.');
  throw error;
}
let staging;
try {
  await checkExisting(output);
  staging = await mkdtemp(resolve(root, '.build-stage-'));
  for (const [path, data] of artifacts) {
    const destination = resolve(staging, path);
    if (!destination.startsWith(`${staging}${sep}`)) throw new Error('Output must stay inside staging/');
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, data);
  }
  for (const path of artifacts.keys()) {
    const destination = resolve(output, path);
    await mkdir(dirname(destination), { recursive: true });
    await rename(resolve(staging, path), destination);
  }
} finally {
  try {
    if (staging) await rm(staging, { recursive: true });
  } finally {
    await rm(lockDirectory, { recursive: true });
  }
}
console.log(`Generated ${pages.size} validated pages in ${output}`);

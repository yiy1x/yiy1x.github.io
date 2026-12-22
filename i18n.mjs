import { entryTitle } from './routes.mjs';

const messages = {
  'zh-CN': {
    home: '首页',
    archive: '主题总览',
    browseTopics: '主导航',
    language: '切换语言',
    updates: '最近动态',
    moreUpdates: '更多',
    allUpdates: '全部动态',
    updatesIntro: '记录论文、项目与笔记的进展，按时间倒序排列。',
    emptyUpdates: '暂无动态。',
    homeUpdatesEmpty: '历史动态请查看“更多”。',
    generalUpdate: '动态',
    backHome: '返回首页',
    overview: '研究与实践',
    overviewIntro: '记录研究中的方法，也分享项目与技术探索。',
    about: '关于',
    friendLinks: '友情链接',
    affiliation: '南京大学',
    aboutBody: '关注 AI Agent 与大模型后训练，也探索 AI 在日常生活与开发中的实用工具。在这里记录论文、项目与技术笔记。',
    analyticsNotice: '本站使用 GoatCounter 统计去重访问，不使用统计 Cookie；页面路径及请求信息会发送至该服务。',
    analyticsPrivacy: '统计隐私说明',
    skip: '跳到正文',
    category: '分类：',
    updated: '更新于',
    resources: '相关资源',
    readMore: '继续阅读全文 »',
    notes: '技术笔记',
    otherEntries: '其他内容',
    allEntries: '所有内容',
    empty: '暂无文章。',
    homeDescription: '杨逸，南京大学。关注 AI Agent 与大模型后训练，分享论文、实用 AI 工具项目与技术笔记。',
    archiveIntro: '按主题阅读，也可以从这里查看所有条目。',
    archiveDescription: '浏览杨逸的论文、项目与技术笔记。',
    viewEntries: '浏览全部内容 »',
    articleNavigation: '文章导航',
    backToTopic: '返回{topic}主题',
    readRelated: '另读：',
    notesExplorer: '笔记目录',
    allNotes: '全部笔记',
    recentNotes: '最近更新',
    subfolders: '子主题',
    browseByTopic: '按主题浏览',
    allInTopic: '全部',
    notesInFolder: '本目录笔记',
    noteCount: '{count} 篇',
    noteToc: '页内目录',
    notePrev: '上一篇：',
    noteNext: '下一篇：',
    noteOriginalSource: '原文出处',
    noteChineseOnly: '本文目前为中文版本。',
    noteLangBadge: '中文',
    noteDirectoryHint: '左侧可按文件夹展开浏览各子主题。',
    readingTime: '约 {minutes} 分钟',
    imageCount: '{count} 图',
    copyCode: '复制',
    openSidebar: '目录',
    collapseSidebar: '收起侧边栏',
    showSidebar: '显示笔记目录',
    collapseAllFolders: '全部收起',
    expandAllFolders: '全部展开',
    collapseAllFoldersTitle: '收起全部文件夹',
    expandAllFoldersTitle: '展开全部文件夹',
    backToNotes: '返回笔记库',
    articleToc: '本文目录',
    switchNotes: '切换笔记',
  },
  en: {
    home: 'Home',
    archive: 'Topic overview',
    browseTopics: 'Main navigation',
    language: 'Choose language',
    updates: 'Recent updates',
    moreUpdates: 'More',
    allUpdates: 'All updates',
    updatesIntro: 'Progress on papers, projects, and notes, from newest to oldest.',
    emptyUpdates: 'No updates yet.',
    homeUpdatesEmpty: 'See More for earlier updates.',
    generalUpdate: 'Update',
    backHome: 'Back to home',
    overview: 'Research and practice',
    overviewIntro: 'Methods from my research, alongside projects and technical explorations.',
    about: 'About',
    friendLinks: 'Friends',
    affiliation: 'Nanjing University',
    aboutBody: 'Focused on AI agents and LLM post-training, alongside practical AI tools for everyday life and engineering. I share papers, projects, and technical notes here.',
    analyticsNotice: 'This site uses GoatCounter for deduplicated visits without analytics cookies. Page paths and request information are sent to that service.',
    analyticsPrivacy: 'Analytics privacy',
    skip: 'Skip to content',
    category: 'Category: ',
    updated: 'Updated',
    resources: 'Resources',
    readMore: 'Continue reading »',
    notes: 'Technical notes',
    otherEntries: 'Other entries',
    allEntries: 'All entries',
    empty: 'No entries yet.',
    homeDescription: 'yi yang, Nanjing University. Focused on AI agents and LLM post-training, sharing papers, practical AI tools, and technical notes.',
    archiveIntro: 'Browse by topic, or explore all entries here.',
    archiveDescription: 'Browse papers, projects, and technical notes by yi yang.',
    viewEntries: 'Browse available entries »',
    articleNavigation: 'Article navigation',
    backToTopic: 'Back to {topic}',
    readRelated: 'Also read: ',
    notesExplorer: 'Notes explorer',
    allNotes: 'All notes',
    recentNotes: 'Recent notes',
    subfolders: 'Subtopics',
    browseByTopic: 'Browse by topic',
    allInTopic: 'All',
    notesInFolder: 'Notes in this folder',
    noteCount: '{count}',
    noteToc: 'On this page',
    notePrev: 'Previous: ',
    noteNext: 'Next: ',
    noteOriginalSource: 'Original source',
    noteChineseOnly: 'This note is currently written in Chinese.',
    noteLangBadge: 'ZH',
    noteDirectoryHint: 'Browse subtopics from the folder tree on the left.',
    readingTime: '~{minutes} min',
    imageCount: '{count} imgs',
    copyCode: 'Copy',
    openSidebar: 'Notes',
    collapseSidebar: 'Collapse sidebar',
    showSidebar: 'Show notes sidebar',
    collapseAllFolders: 'Collapse',
    expandAllFolders: 'Expand',
    collapseAllFoldersTitle: 'Collapse all folders',
    expandAllFoldersTitle: 'Expand all folders',
    backToNotes: 'Back to notes',
    articleToc: 'On this page',
    switchNotes: 'Switch note',
  },
};

Object.values(messages).forEach(Object.freeze);
Object.freeze(messages);

export function copyFor(locale) {
  if (!Object.hasOwn(messages, locale)) throw new Error(`Unknown locale: ${locale}`);
  return messages[locale];
}

export function summaryFor(entry, locale) {
  copyFor(locale);
  return locale === 'zh-CN' && entry.summaryZh
    ? { text: entry.summaryZh, lang: 'zh-CN' }
    : { text: entry.summary, lang: entry.topic === 'papers' ? 'en' : locale };
}

export function articleFor(entry, locale) {
  copyFor(locale);
  const language = entry.topic === 'papers' ? 'en' : locale;
  return {
    title: entryTitle(entry, locale),
    lang: language,
    summary: language === 'en' ? entry.summary : entry.summaryZh,
    sections: entry.topic === 'papers' || locale === 'zh-CN' ? entry.sections : entry.sectionsEn,
    resources: entry.resources.map(resource => ({ ...resource, label: entry.topic !== 'papers' && locale === 'en' ? resource.labelEn : resource.label })),
  };
}

export function briefTitleFor(entry, locale) {
  copyFor(locale);
  return entry.brief ? (entry.topic !== 'papers' && locale === 'en' ? entry.brief.titleEn : entry.brief.title) : entryTitle(entry, locale);
}

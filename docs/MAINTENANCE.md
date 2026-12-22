# 博客维护与交接手册

> 最近更新：2026-12-22  
> 适用站点：[杨逸的技术博客](https://yiy1x.github.io/) · [English](https://yiy1x.github.io/en/)  
> 源码仓库：[yiy1x/yiy1x.github.io](https://github.com/yiy1x/yiy1x.github.io)

本文面向后续新开对话的维护者（或作者本人），集中记录站点架构、内容与排序规则、已定型的视觉规范、常见踩坑与发布检查流程。

---

## 1. 核心原则与职责边界

- **单一内容源，自动生成全站**：论文、项目、全局链接与动态维护在 `content.json`；技术笔记维护在 `notes/`（Markdown + `notes/_meta.json`）；界面文案维护在 `i18n.mjs`。**绝不手工编辑生成的 `site/` 目录。**
- **博客与项目源码解耦**：本仓库只负责对外展示（项目介绍、论文卡片、技术笔记与动态）。维护博客时，**不要修改**其他项目源码仓库（如 `health-journal`、`project-manager`），也**不要读取或提交**私人档案、真实聊天记录、凭证或本机绝对路径。
- **先核实再落笔**：写版本号、论文接收状态、CI 绿灯或测试数量前，先以公开仓库（只读 GitHub API）或官方页面核实；若测试数量来自项目更新素材且未在本仓库重跑，需在正文与 `sourceNote` 中如实注明来源。
- **公开仓库安全底线**：本仓库公开可读，任何提交（包括 `docs/` 与 `README.md`）都不得包含本机路径、私人账号凭证、未公开数据或私有镜像源地址。

---

## 2. 日常新增与更新流程

### 2.1 新增或更新项目 / 论文

1. **准备素材**：可直接复用 `docs/templates/project.md`、`docs/templates/paper.md` 或 `docs/templates/note.md` 模板提供一段中文 Markdown（或论文 arXiv / 会议链接），写明「新增」还是「更新已有条目」、仓库/论文链接、核心变化与日期，不需要手写 JSON。
2. **登记外部链接**：所有外链统一写入 `content.json` 的顶层 `links`，通过 `urlKey` / `githubKey` / `authorSourceKey` 引用，不在文章正文中硬编码重复 URL。
3. **编辑条目（`content.json`）**：
   - **项目**：中英文独立展示，分别填写 `title` / `titleEn`、`summaryZh` / `summary`、`brief`（首页一句速览）、`sections` / `sectionsEn`、`resources[].label` / `labelEn`。保留首次发布日期 `publishedAt`，后续实质更新只改 `updatedAt` 与 `sourceCheckedAt`。正文按常青产品介绍编写：同一能力不跨节重复，避免堆砌历史小修补流水账与内部工程细节，隐私与医疗边界集中在末尾一节说清。
   - **论文**：保留英文原名、完整作者表与英文详情。用 `isSelf: true` 加粗 **Yi Yang**；有原文依据时标 `equalContribution`（`*`）和 `corresponding`（`†`）。**不恢复**占位置的共一/通讯图例行，**不放** OpenReview 或 ORCID 链接。刚录用、尚未公开 arXiv 或代码链接的论文可暂留 `resources: []` 且省略 `publication.urlKey` 与 `authorSourceKey`，在 `sourceNote` 注明依据，待链接公开后再补。
   - **论文状态变更**（如预印本中稿）：只改该条目的 `publication` 字段，首页「研究与实践」、主题总览、论文页、详情页会自动同步更新。
4. **按需更新动态（`updates`）**：
   - 关联站内文章的动态填写 `entrySlug`（自动继承分类，不再填 `topicId`）。
   - 遵循 **7 个日历日合并窗口**：同一项目 7 天内的小维护直接追加到最近一条相关动态的文案中（保留原 `id` 与原日期，写清补充日期）；超出窗口或重要新版本则向 `updates` 末尾追加新记录。
   - 首页动态最多展示 8 条，且 `routes.mjs` 会自动按 `entrySlug` 去重——**同一项目/论文在首页只保留最新 1 条**，历史动态完整留在 `/updates/`。
   - **首页动态置顶（`pinned: true`）**：需要长期固定在首页「最近动态」最上方的重要喜讯（例如论文中稿）可加 `"pinned": true`，它会自动排在首页未置顶动态之前（界面保持简洁，不额外加「置顶」字样）；「全部动态（`/updates/`）」仍按纯时间倒序展示。后续取消置顶时只需删掉 `pinned: true` 即可。
   - **动态文案风格**：用自然克制的人话交代做了什么、达到什么结果即可，**不要在最近动态里附加「（xxx 项测试通过）」「CI 全绿」这类像 AI 汇报的测试计数**（验证范围与测试详情统一留在文章详情页的「验证情况」一节）。

### 2.2 新增或调整技术笔记

详细规范见 [docs/NOTES.md](NOTES.md)。核心要点：

- 只需在 `notes/<分类文件夹>/` 下新增带 YAML frontmatter 的 `.md` 文件（配图放 `notes/assets/` 并用相对路径引用），重新构建即可自动生成目录树、子主题页、中英文详情页和页内目录，无需改 `content.json`。
- 普通笔记默认 `featured: false`，只留在「笔记」区，不进入首页和主题总览；只有显式设为 `featured: true` 的精选调研报告才进入统一排序。
- 允许单篇仅中文正文；英文路由会自动显示双语导航与「本文目前为中文版本」提示。

---

## 3. 统一排序机制（`routes.mjs`）

全站由 `routes.mjs` 统一计算排序，跨类页面按真实时间穿插，论文子页保留指定展示顺序：

1. **首页「研究与实践」、主题总览与项目页（`model.orderedEntries`）**：
   - **置底例外**：`listPlacement: "last"` 的条目（当前仅 `personal-blog`）始终排在最后，其介绍动态设 `showOnHome: false` 仅留在「全部动态」。
   - **纯时间倒序穿插**：每条论文、项目和精选笔记均按自身真实日期倒序排列（项目/笔记优先用 `updatedAt`，否则 `publishedAt`；论文优先用 `publishedAt`，否则 `publication.year-month`），不再把论文捆成一整块。同日期论文优先按 `paperOrder`、再按「一作 > 共一 > 其他作者」排；同日期项目按后加入者在前。
2. **「论文」子页（`model.orderedPapers` / `model.entriesForTopic('papers')`）**：
   - `paperOrder` 内的论文严格保持指定顺序（当前为 `aepo → ocsd → futurebridge-opd → multilcr → skill-or-skip → lawshift → lawre → qr-ljp`），未列入 `paperOrder` 的新论文自动按时间倒序与作者顺位参与排列。

---

## 4. 已定型的布局与视觉规范（改样式前必读）

这套视觉体系已经过数轮打磨并确认，后续维护应严格保持一致，避免风格漂移：

- **配色与阅读基调**：米白纸底（`#f7f8e7` / `--paper`）+ 暖灰辅底（`#f1f3df` / `--panel`）+ 松绿链接（`#3c633c` / `--link`）+ 暖炭黑正文（`#2d332a` / `--ink`）。正文与列表统一**左对齐**，不做两端对齐（避免中英混排拉出空隙）。
- **统一双栏骨架**：首页、主题总览、论文、项目、全部动态及文章详情统一使用 `minmax(0, 1fr) 210px`（间距 `54px`）双栏网格，右侧「关于 + 友情链接」始终顶对齐且固定 `210px` 宽，切换页面时位置纹丝不动。
- **首页结构**：左侧自上而下为「最近动态」→「研究与实践」，两者统一 `24px` 板块标题与轻分隔线；「最近动态」采用前置分类标 + 悬挂对齐正文 + 右下角等宽日期，无条目间横线；「研究与实践」带同款分类标与论文去向，作为极简作品一览。
- **两类材质严格区分**：
  - **静态 / 状态标识**（首页与主题总览的 `项目`/`论文`、论文详情页发表状态 `.venue-pill`、英文笔记页 `ZH` 标识 `.lang-badge`）：**无边框、淡松绿底微圆角标签**（`rgba(60, 99, 60, 0.10)`，`border: 0`，`border-radius: 5px`）。
  - **可点击胶囊与工具按钮**（`PDF` / `GitHub` / `Dataset`、笔记子主题胶囊 `.subtopic-pill`、目录芯片 `.note-folder-chip`、工具按钮）：**纸底细描边样式**（`background: var(--paper)`，`border: 1px solid var(--line)`，胶囊为 `999px` 圆角）。
- **列表符号按语义区分**：
  - **多分类列表**（主题总览、笔记首页、含子目录的笔记父目录页）：行首已有淡松绿分类色块标，**不加**无序列表方块（`entry-list-plain`）。
  - **单分类列表**（论文页、项目页、笔记叶目录页）：行首无分类标，**保留** `■` 方块（`list-style: square`）方便扫读定位；论文标题后直接轻挂可点击去向（如 `(arXiv)`、`(EMNLP 2026)`、`(NeurIPS 2025)`，不加 `D&B`），底部单行放紧凑资源胶囊。
- **笔记列表与单篇阅读页约定**：
  - **全站统一 `1030px` 版心**：笔记首页、所有子目录页与单篇笔记页均复用与全站完全一致的 `1030px` 容器，切换顶部导航时不发生横向跳动。
  - **笔记首页与子目录页**：与首页/论文/项目共用 `minmax(0, 1fr) 210px` 右侧「关于 + 友情链接」双栏骨架；顶部使用紧凑的主题目录索引或同级筛选胶囊，下方直接展示松绿色标题的笔记流（无横分隔线，底部轻排日期与阅读时长），不加载 `notes-ui.js`。
  - **单篇笔记阅读页**：有章节标题的笔记左侧提供 `224px` 吸顶上下文**「本文目录」**（同级章节视觉统一，随滚动高亮当前章节，`<=780px` 转为左抽屉），底部提供默认收起、仅展开当前祖先路径的「切换笔记」目录树；无章节短笔记复用右侧「关于 + 友情链接」标准单文布局。所有单篇笔记页均加载 `notes-ui.js` 以支持代码复制与看图灯箱。

---

## 5. 本地构建、校验与常见踩坑

### 5.1 标准验证命令

需要 Node.js 22+：

```sh
npm ci --ignore-scripts
npm run build
npm test
python3 -m http.server 8876 --bind 127.0.0.1 --directory site
```

当前测试覆盖 86 个中英文页面校验（`verify-site.mjs`）及 36 项单元/集成测试（`analytics.test.mjs`、`content.test.mjs`、`notes.test.mjs`、`notes-ui.test.mjs`）。修改 `notes-ui.js` 或其他模块后，顺手运行 `node --check <file>` 检查语法。

### 5.2 近期总结的关键避坑经验

1. **锁定官方 npm 源，严防私有镜像污染 `package-lock.json`**：安装或更新依赖时务必确保 `package-lock.json` 中所有 `resolved` 地址均为官方 `https://registry.npmjs.org`，否则 GitHub Actions 云端执行 `npm ci` 会因无法访问内部镜像而直接失败。
2. **静态资源防缓存错位**：`build.mjs` 已在构建期为 `styles.css` 和 `notes-ui.js` 自动拼接 8 位 SHA-256 内容哈希（`?v=<hash>`），同时在 `verify-site.mjs` 中做了精确断言。如修改了脚本引入方式，需同步更新 `verify-site.mjs`，避免 GitHub Pages 10 分钟浏览器缓存导致新 HTML 配旧 CSS/JS。
3. **GitHub 推送超时时的可靠发布方式**：如果本地直连 `github.com:443` 执行 `git push` 频繁超时，但 `gh` CLI 已登录且 `api.github.com` 畅通，可通过 GitHub Git Data API（创建 blob → 基于远端最新 tree 创建新 tree → 创建 commit → 以 `force: false` 更新 `refs/heads/main`）精准只提交本次改动文件。**禁止 `force: true` 强推。**
4. **不要全量 `git add .` 或盲推陈旧工作树**：本地若存在多个预览/发布副本，先比对远端 `main` HEAD，只提交本次确认的源文件；提交成功后必须跟踪 [GitHub Actions](https://github.com/yiy1x/yiy1x.github.io/actions) 直到 `build` 和 `deploy` 双双 `success`。
5. **线上核验不污染访问统计**：浏览器检查线上页面时，一律在网址末尾加上 `#no-analytics`（如 `https://yiy1x.github.io/#no-analytics`），避免把测试访问计入 GoatCounter。每次样式改动尽量同时检查桌面端（`1200×840`）和移动端（`390×844`）是否存在横向溢出（特别留意英文长芯片/长链接的 `flex-wrap` 与 `overflow-wrap`）。
6. **`<details>` 异步 `toggle` 与隐私模式存储**：编写 `notes-ui.js` 时，`<details>` 的 `toggle` 事件是异步派发的，批量展开/收起需注意防重入；所有 `sessionStorage` 读写必须包裹 `try/catch`，避免严格隐私模式下抛错中断目录高亮、代码复制和图片灯箱。
7. **URL 锚点解码与剪贴板降级**：`notes-ui.js` 解码 `location.hash` 或目录 `href` 时必须包 `try/catch`，避免异常百分号编码抛出 `URIError` 中断目录联动；代码复制回退到 `document.execCommand('copy')` 时需用 `try/finally` 确保清理临时 `textarea`，并按实际返回值反馈成功或失败。
8. **置顶动态与同日混排边界**：`routes.mjs` 筛选首页动态时必须先让 `pinned: true` 优先参与 `entrySlug` 去重，防止同一篇论文/项目的新动态静默顶掉置顶记录；同日期跨类排序先按严格全序排列，再只在论文槽位内按 `paperOrder` / 作者顺位整理，避免比较函数违反传递性。
9. **旧仓库与历史保护**：不动历史归档仓库 `yiy1x.github.io-archive-2023`，不删除旧论文、旧动态或已发布 URL。

---

## 6. 访问统计速查

- 配置入口：`analytics.json`（`siteCode: null` 即完全关闭）。当前私密后台为 [yiy1x.goatcounter.com](https://yiy1x.goatcounter.com/)，无 Cookie，按会话去重统计，本地预览与 `#no-analytics` 均不发请求。

---

## 7. 开新对话时的交接开场白（可直接复制）

后续开新对话管理本博客时，把下面这段发给助手即可无缝接手：

> 请先阅读博客仓库的 `docs/MAINTENANCE.md`、`docs/NOTES.md` 和 `README.md`，严格遵守里面的内容边界、统一排序规则、已定型的视觉规范和发布避坑要点。  
> 这次任务是：【新增 / 更新一篇项目或论文 / 新增技术笔记 / 调整界面】，具体素材如下：【粘贴 Markdown 或链接】。  
> 注意：不要改动其他项目源码仓库，不泄露本机路径或私密信息；修改后请运行 `npm run build && npm test` 校验，确认无误后再发布，线上检查请附带 `#no-analytics`。

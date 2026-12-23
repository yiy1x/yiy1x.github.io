# 博客维护与交接手册

> 最近更新：2026-12-23  
> 适用站点：[杨逸的技术博客](https://yiy1x.github.io/) · [English](https://yiy1x.github.io/en/)  
> 源码仓库：[yiy1x/yiy1x.github.io](https://github.com/yiy1x/yiy1x.github.io)

本文面向换电脑或新开对话的 AI 助手与维护者，集中记录**项目介绍与当前内容全貌、换机上手流程、作者的个人偏好与长期约定、日常更新方法、统一排序机制、已定型视觉规范、常见踩坑与发布校验**。仓库根目录的 [`AGENTS.md`](../AGENTS.md) 也已指向本文。

---

## 0. 项目介绍与当前内容全貌

这是杨逸（南京大学）的个人中英文静态技术博客，用自写的轻量 Node.js 静态生成器（`build.mjs` + `routes.mjs` + `i18n.mjs` + `notes.mjs` + `markdown.mjs`）编译生成纯静态站点，通过 GitHub Actions 自动校验并发布到 GitHub Pages，不需要数据库或后端服务。

- **当前站点规模**（截至 2026-12-23）：共生成 **90 个中英文校验页面**，通过 **36 项自动化测试**。
- **已收录项目（4 个，中英文独立展示）**：
  1. `wanxiang-archive`（万象档案 / Wanxiang Archive，`v1.6.0`，`2026-12-22` 发布 / `2026-12-23` 更新）
  2. `health-journal`（知己 · 健康手记 / Health Journal，`v1.6.0`，`2026-11-22` 发布 / `2026-12-17` 更新）
  3. `project-manager`（项目总管 / Project Manager，`2026-11-22` 发布 / `2026-12-01` 更新）
  4. `personal-blog`（个人技术博客 / Personal Technical Blog，`2026-11-25` 发布，`listPlacement: "last"` 固定置底）
- **已收录论文（8 篇，保留英文原名与英文详情）**：`aepo`（ICLR 2027）→ `ocsd`（AAAI 2027）→ `futurebridge-opd`（arXiv）→ `multilcr`（EMNLP 2026）→ `skill-or-skip`（Findings of EMNLP 2026）→ `lawshift`（NeurIPS 2025）→ `lawre`（IJCNN 2026）→ `qr-ljp`（ACM TKDD 2026）。
- **已收录技术笔记（15 篇）**：维护在 `notes/`（含 `notes/_meta.json` 与 `notes/assets/` 本地 WebP/PNG 配图），分「深度学习」「工程与工具」「算法与刷题」三个一级主题。
- **首页置顶动态（2 条，静默置顶）**：`aepo-iclr-2027`（第 1）→ `ocsd-aaai-2027`（第 2）。
- **友情链接**：`eaglebear2002.github.io`（挂在右侧「关于」下方）。
- **核心仓库文件**：
  - `content.json`：论文、项目、全局外链（`links`）、友情链接（`friendLinks`）、动态（`updates`）与论文排序（`paperOrder`）的唯一数据源。
  - `notes/`：Markdown 技术笔记库与本地配图；详见 [docs/NOTES.md](NOTES.md)。
  - `build.mjs` / `routes.mjs` / `i18n.mjs` / `markdown.mjs` / `notes.mjs` / `styles.css` / `notes-ui.js`：站点构建器、路由排序、双语界面文案与笔记交互脚本。
  - `verify-site.mjs` / `content.test.mjs` / `notes.test.mjs` / `notes-ui.test.mjs` / `analytics.test.mjs`：全站回归测试。
  - `docs/templates/`：对外收集素材的标准模板（`project.md` / `paper.md` / `note.md`）。

### 换电脑 / 新环境快速上手

需要 **Node.js 22+** 与已登录账号 `yiy1x` 的 Git / GitHub CLI（`gh auth status`）：

```sh
git clone https://github.com/yiy1x/yiy1x.github.io.git
cd yiy1x.github.io
npm ci --ignore-scripts
npm run build
npm test
python3 -m http.server 8876 --bind 127.0.0.1 --directory site
```

打开 `http://127.0.0.1:8876/`（中文）或 `http://127.0.0.1:8876/en/`（English）本地预览；不要手工修改 `site/`，所有改动都在源文件完成并经 `npm run build && npm test` 全绿后再提交推送至 `main`。

---

## 1. 核心原则与职责边界

- **单一内容源，自动生成全站**：论文、项目、全局链接与动态维护在 `content.json`；技术笔记维护在 `notes/`（Markdown + `notes/_meta.json`）；界面文案维护在 `i18n.mjs`。**绝不手工编辑生成的 `site/` 目录。**
- **博客与项目源码解耦**：本仓库只负责对外展示（项目介绍、论文卡片、技术笔记与动态）。维护博客时，**不要修改**其他项目源码仓库（如 `health-journal`、`project-manager`），也**不要读取或提交**私人档案、真实聊天记录、凭证或本机绝对路径。
- **先核实再落笔**：写版本号、论文接收状态、CI 绿灯或测试数量前，先以公开仓库（只读 GitHub API）或官方页面核实；若测试数量来自项目更新素材且未在本仓库重跑，需在正文与 `sourceNote` 中如实注明来源。
- **公开仓库安全底线**：本仓库公开可读，任何提交（包括 `docs/` 与 `README.md`）都不得包含本机路径、私人账号凭证、未公开数据或私有镜像源地址。

---

## 2. 作者的个人偏好与长期约定（换模型必读）

以下规则均由作者在多轮打磨中明确确认，后续维护应直接遵守，不要擅自改回旧风格：

### 2.1 文风与「去 AI 味」标准

- **自然、克制的人话**：像开发者平静地向同行或朋友介绍自己的作品，不要口号腔、公关腔、AI 汇报腔，也不要刻意过度口语化；**不要**写剧本式小剧场或「点 A 按钮再点 B 按钮」的操作流水账（若其他项目交来的素材 AI 味很重，应先重写润色再上架）。
- **项目详情页固定四段式常青结构**：整体控制在 **1,200–1,600 中文字**左右（可参照现有「知己 · 健康手记」「项目总管」「万象档案」「个人技术博客」）：
  1. `为什么做它` / `Why I built it`（1 段自然人话，讲真实痛点）
  2. `核心功能` / `Core features`（或博客项目用 `核心设计`；4–5 条，讲能干什么、怎么用）
  3. `版本演进` / `迭代演进` / `日常维护`（2–3 条极简里程碑，不堆逐次小修补流水账，细节引导去 GitHub 文档看）
  4. `实现方式与使用边界` / `Architecture and boundaries`（固定 3 条：技术栈与运行方式 / 数据隐私与外发边界 / 适用范围、已知限制与许可说明）
- **零重复、不堆内部工程细节**：同一能力只在一个地方讲清，不把数据库锁、像素断点、HTTP 校验头、内部函数名、具体测试条数塞进对外正文；安全/隐私/医疗边界集中在文末讲一次，不要每段重复免责声明。
- **最近动态绝对不附测试计数**：首页动态只写**做了什么与带来什么变化**，绝不出现「（xxx 项测试通过）」「CI 全绿」这类 AI 汇报表述；验证提交号与测试详情统一记入 `content.json` 的 `sourceNote`（不展示在网页上）或引向项目仓库文档。
- **录用动态与置顶口径**：论文录用喜讯使用感叹号（如 `论文 AEPO 被 ICLR 2027 录用！`），置顶动态（`pinned: true`）在界面上保持静默简洁，**不额外显示「置顶」字样**。

### 2.2 个人署名、双语与论文口径

- **署名与固定导语**：中文标题「杨逸的技术博客」，英文 `yi yang's technical blog`；右侧「关于」署名 `杨逸 · 南京大学` / `yi yang · Nanjing University`，简介固定为「关注 AI Agent 与大模型后训练，也探索 AI 在日常生活与开发中的实用工具。在这里记录论文、项目与技术笔记。」，**只放 GitHub 链接，不放 OpenReview 或 ORCID**；下方挂「友情链接」。论文页导语为「已发表论文与在研预印本，涵盖 AI Agent、大模型后训练与法律人工智能。」。
- **双语分离原则**：项目中英文完全独立，英文页严禁残留任何中文字符（`content.test.mjs` 会强制校验）；论文保留英文原名、完整作者表与英文详情；技术笔记允许单篇仅写中文。
- **论文作者与去向格式**：完整英文作者表，加粗 `Yi Yang`，按依据标 `*`（共一）与 `†`（通讯）；**不恢复**占位置的 `* Equal contribution · † Corresponding author` 图例行，**不放** OpenReview 或 ORCID 链接。会议/期刊轻挂在标题后括号内（如 `(ICLR 2027)`、`(AAAI 2027)`、`(EMNLP 2026)`、`(NeurIPS 2025)`——**去掉 `D&B`**；arXiv 简写为 `(arXiv)` **不带年份**），底部单行放紧凑资源胶囊（`PDF` / `GitHub` / `Dataset`），不要两排胶囊堆叠。

### 2.3 交互与协作习惯

- **结构/视觉改动先商量再动手**：调整页面布局、排序规则或新板块设计时，先给简洁的方案对比与建议，待作者确认后再改；纯文案润色或明确指示的上架任务可直接改完、本地校验并上线。
- **不越权改未要求动的条目**：不要擅自改动其他项目的 `updatedAt` 或打乱首页排序；核对公开仓库时若顺手发现更新或可改进项，在回复末尾顺带提一句即可。
- **历史只增不删**：不删除任何历史论文、旧动态、已发布 URL，也不触碰旧归档仓库 `yiy1x.github.io-archive-2023`。
- **给其他项目发交接模板**：当作者要把另一个新项目或项目更新同步过来时，直接把仓库里的 [`docs/templates/project.md`](templates/project.md) 发给对面，等对方返回 Markdown 素材后再润色入库。

---

## 3. 日常新增与更新流程

### 3.1 新增或更新项目 / 论文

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
   - **动态文案风格**：用自然克制的人话交代做了什么、达到什么结果即可，**不要在最近动态或项目正文中附加「（xxx 项测试通过）」「CI 全绿」这类像 AI 汇报的测试计数**（验证提交号与测试来源统一记在 `content.json` 的 `sourceNote` 或引向项目仓库文档）。
5. **同步回归测试（`content.test.mjs`）**：新增项目/论文或改变置顶动态时，同步更新 `content.test.mjs` 中的 `orderedEntries`、`projectSlugs`、`homeUpdates` 及新条目校验断言，再执行 `npm run build && npm test`。

### 3.2 新增或调整技术笔记

详细规范见 [docs/NOTES.md](NOTES.md)。核心要点：

- 只需在 `notes/<分类文件夹>/` 下新增带 YAML frontmatter 的 `.md` 文件（配图放 `notes/assets/` 并用相对路径引用），重新构建即可自动生成目录树、子主题页、中英文详情页和页内目录，无需改 `content.json`。
- 普通笔记默认 `featured: false`，只留在「笔记」区，不进入首页和主题总览；只有显式设为 `featured: true` 的精选调研报告才进入统一排序。
- 允许单篇仅中文正文；英文路由会自动显示双语导航与「本文目前为中文版本」提示。

---

## 4. 统一排序机制（`routes.mjs`）

全站由 `routes.mjs` 统一计算排序，跨类页面按真实时间穿插，论文子页保留指定展示顺序：

1. **首页「研究与实践」、主题总览与项目页（`model.orderedEntries`）**：
   - **置底例外**：`listPlacement: "last"` 的条目（当前仅 `personal-blog`）始终排在最后，其介绍动态设 `showOnHome: false` 仅留在「全部动态」。
   - **纯时间倒序穿插**：每条论文、项目和精选笔记均按自身真实日期倒序排列（项目/笔记优先用 `updatedAt`，否则 `publishedAt`；论文优先用 `publishedAt`，否则 `publication.year-month`），不再把论文捆成一整块。同日期论文优先按 `paperOrder`、再按「一作 > 共一 > 其他作者」排；同日期项目按后加入者在前。
2. **「论文」子页（`model.orderedPapers` / `model.entriesForTopic('papers')`）**：
   - `paperOrder` 内的论文严格保持指定顺序（当前为 `aepo → ocsd → futurebridge-opd → multilcr → skill-or-skip → lawshift → lawre → qr-ljp`），未列入 `paperOrder` 的新论文自动按时间倒序与作者顺位参与排列。

---

## 5. 已定型的布局与视觉规范（改样式前必读）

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

## 6. 本地构建、校验与常见踩坑

### 6.1 标准验证命令

需要 Node.js 22+：

```sh
npm ci --ignore-scripts
npm run build
npm test
python3 -m http.server 8876 --bind 127.0.0.1 --directory site
```

当前测试覆盖 **90 个中英文页面校验**（`verify-site.mjs`）及 **36 项单元/集成测试**（`analytics.test.mjs`、`content.test.mjs`、`notes.test.mjs`、`notes-ui.test.mjs`）。修改 `notes-ui.js` 或其他模块后，顺手运行 `node --check <file>` 检查语法。

### 6.2 近期总结的关键避坑经验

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

## 7. 访问统计速查

- 配置入口：`analytics.json`（`siteCode: null` 即完全关闭）。当前私密后台为 [yiy1x.goatcounter.com](https://yiy1x.goatcounter.com/)，无 Cookie，按会话去重统计，本地预览与 `#no-analytics` 均不发请求。

---

## 8. 换电脑 / 开新对话的交接开场白（可直接复制）

在另一台电脑克隆本仓库并开启新对话时，把下面这段直接发给大模型即可无缝接手：

> 这是我的个人技术博客仓库 `yiy1x/yiy1x.github.io`（线上地址 `https://yiy1x.github.io/`）。请先完整阅读根目录的 `AGENTS.md` 以及 `docs/MAINTENANCE.md`、`docs/NOTES.md` 和 `README.md`，严格遵守里面的作者个人偏好、去 AI 味写作规范、统一排序规则、已定型视觉规范和发布避坑要点。  
> 这次任务是：【新增 / 更新项目、新增 / 更新论文、新增技术笔记，或微调页面】，具体素材如下：【粘贴 Markdown 或链接】。  
> 要求：只修改本博客仓库，不改动其他项目源码仓库，不泄露本机路径或私密信息；发布前先只读核对公开仓库或论文链接，跑通 `npm run build && npm test`，推送后跟踪 GitHub Actions 直到 `build` 与 `deploy` 双通过，线上浏览器核验请在 URL 末尾加 `#no-analytics`。

# 【笔记标题】

> 技术笔记与专题调研已原生支持 Markdown 渲染（含 Shiki 代码高亮、KaTeX MathML 公式、本地图片与自动页内目录）。直接按下方 frontmatter 格式写作，放入 `notes/<分类目录>/` 即可，无需改动 `content.json`。

```markdown
---
slug: a-stable-lowercase-slug
title: 中文标题
titleEn: Optional English Title
date: 2026-12-22
summary: 一句话说明这篇笔记讲什么。
summaryEn: Optional English summary.
featured: false
# 可选字段：
# updatedAt: 2026-12-22
# sourceUrl: https://...
# sourceLabel: 原文出处
# sourceLabelEn: Original source
---

## 第一节

正文直接用标准 Markdown 写作：支持 2–6 级标题、列表、表格、围栏代码块（带语言标识）、`$...$` / `$$...$$` LaTeX 公式，以及放在 `notes/assets/` 下的本地相对路径配图。
```

## 交付说明（发给博客维护者时附带）

- **目标分类文件夹**：如 `deep-learning/theory`、`deep-learning/frameworks/practice`、`deep-learning/frameworks/pitfalls`、`engineering/web`、`engineering/git`、`algorithms/leetcode`、`algorithms/pat`；如需新建文件夹请说明中英文名称与简介。
- **是否精选上首页（`featured`）**：普通笔记默认 `false`（仅留在「笔记」区）；仅当需要作为精选调研报告进入首页「研究与实践」与「主题总览」时才设为 `true`。
- **语言**：允许仅写中文正文（英文站会自动显示双语导航与中文提示）；如需独立英文正文，可附 `bodyEn: |`。
- **配图**：全部本地提供，不引用外链图床或本机绝对路径，不含私人或敏感截图。
- **是否需要首页最近动态**：普通笔记默认不发动态；如为重要专题调研报告，可附 1–2 句中文动态文案与日期。

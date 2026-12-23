# AGENTS.md — 杨逸的技术博客（yiy1x/yiy1x.github.io）

Before editing anything in this repository, read `docs/MAINTENANCE.md` (complete handoff guide, author preferences, visual conventions, and release workflow) and `docs/NOTES.md` (Markdown notes rules).

## Non-negotiable rules

1. **Single source of truth**: Maintain papers, projects, global links, and news in `content.json`, Markdown notes under `notes/`, and UI strings in `i18n.mjs`. Never hand-edit generated files under `site/`.
2. **Strict repo decoupling & privacy**: Only modify this blog repository. Never edit external project repositories (such as `health-journal`, `project-manager`, or `wanxiang-archive`), and never read or commit private archives, chat logs, credentials, local absolute paths, or private npm registry URLs. Keep `package-lock.json` on `https://registry.npmjs.org`.
3. **Verify public facts first**: Before writing versions, acceptance venues, commit hashes, CI status, or doc links, verify them read-only against the public GitHub repo or official page. Never fabricate links or test runs.
4. **Author's editorial voice (anti-AI-slop)**:
   - Write natural, restrained, human prose—no marketing slogans, no AI status-report voice, no contrived roleplay vignettes or button-click scripts.
   - Project pages follow the evergreen 4-section structure (`为什么做它 / 核心功能 / 版本演进或迭代演进 / 实现方式与使用边界`, ~1,200–1,600 Chinese chars) with fully separate Chinese and English copy (zero Han characters on `/en/` project pages). State privacy/scope boundaries once in the final section.
   - **Never include test counts** (e.g. `(228 tests passing)`, `CI green`) in homepage news or project body prose; keep verification details in `sourceNote` or linked repo docs.
   - Papers keep original English titles, full author lists (`Yi Yang` bolded, verified `*`/`†` without the bottom legend row), concise inline venue tags (`(ICLR 2027)`, `(AAAI 2027)`, `(arXiv)`, `(NeurIPS 2025)` without `D&B`), and no OpenReview/ORCID links.
5. **Preserve finalized layout, ordering, and history**:
   - Keep the unified `1030px` paper-toned layout (`#f7f8e7` paper / `#3c633c` links), left-aligned text, fixed `210px` right About + Friends sidebar, flat tint category tags vs. outlined clickable pills, and contextual TOC sidebar on note reading pages.
   - Keep chronological `orderedEntries` interleaving on Home/Topic overview, curated `paperOrder` on Papers, `personal-blog` pinned last (`listPlacement: "last"`), and max 8 deduplicated homepage updates (silently pinned announcements first without a "pinned" badge). Never delete historical papers, news, or published URLs.
6. **Validation & publishing**:
   - Always run `npm run build && npm test` (currently 90 pages + 36 tests) before publishing; update `content.test.mjs` when adding entries or changing pinned updates.
   - Never force-push `main`. If `git push` over `github.com:443` times out, commit only the intended files via `gh api` Git Data API with `force: false`.
   - Wait for GitHub Actions `build` and `deploy` to both succeed, and append `#no-analytics` whenever visiting live `https://yiy1x.github.io` URLs in a browser.

## Templates for collecting materials from other projects

- Projects (first-time onboarding + incremental updates): `docs/templates/project.md`
- Papers: `docs/templates/paper.md`
- Technical notes: `docs/templates/note.md`

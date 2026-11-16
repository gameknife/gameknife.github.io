# 一次性迁移脚本

2026-08 从 Jekyll / 博客园 / PersonalMarketing 迁到 Astro 时用的脚本。**都已跑完，留作记录，不要再跑** ——
它们读的源（`_posts/`、`_data/`、`~/github/PersonalMarketing`）要么已经移进 `legacy/`，要么不在仓库里，
重跑会覆盖 `src/content/blog/` 与 `src/data/` 里之后手工改过的内容。

| 脚本 | 做了什么 |
|---|---|
| `migrate-posts.mjs` | Jekyll `_posts/` → `src/content/blog/`，写入 `legacyUrl`，产出 `migration-report.md` |
| `migrate-cnblogs.mjs` | 博客园旧文抓取 → 博客文章 + 本地化图片 |
| `migrate-content-ops.mjs` | PersonalMarketing 里的知乎稿 → 博客草稿 |
| `convert-data.mjs` | `_data/*.yml` → `src/data/resume.ts` / `cv.ts` |

历史 URL 的快照 `scripts/legacy-urls.json` 不在这里：它是 `verify-urls.mjs` 的活数据，CI 每次都读。

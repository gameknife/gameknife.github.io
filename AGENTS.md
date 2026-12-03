# AGENTS.md

易恺铭 / gameKnife 的个人站点。Astro 5 + TypeScript，推 `master` 由 GitHub Actions 构建部署到 GitHub Pages。

这个文件是给 agent 看的操作手册：**会踩的坑、改完要跑什么、常见任务怎么做**。
站点本身的设计理由写在 [README.md](README.md)，不在这里重复。

## 立刻能跑

```bash
npm install && npm run dev
```

本地 `.nvmrc` 是 Node 22（CI 用 24）。dev 在 <http://localhost:4321>。

**开工前先看 4321 有没有人在跑** —— 作者常年挂着一个 `astro dev`。端口被占时不要直接 kill，
先 `ps -p <pid> -o command` 认一眼；是他自己的 dev server 就直接复用（同一个项目，HMR 会接住改动）。

| 命令 | 用途 |
|---|---|
| `npm run dev` | 开发服务器。**草稿只在这里可见** |
| `npm run build` | 子集化字体 → astro build → pagefind 索引 → `dist/` |
| `npm run check` | `astro check`，类型 + content schema 校验 |
| `npm run verify:urls` | 历史 URL 回归防线，**CI 每次构建都跑** |
| `npm run preview` | 预览构建产物（站内搜索只有这里能用） |
| `npm run ops:print` | 工作台摘要：遗漏、待拍板、草稿队列、平台节奏、进度。**做内容运营的活之前先跑**。没有 `content-ops` 链接时只打一句说明 |
| `npm run ops` | 同上，并生成页面用浏览器打开 —— 给作者用，agent 跑 `ops:print` 就够 |

## 三条硬规矩

### 1. 历史 URL 一个字节都不能动

44 篇存量文章带 `legacyUrl` frontmatter，按原路径出页。`scripts/verify-urls.mjs` 逐条比对
`scripts/legacy-urls.json`，**少一个就 `process.exit(1)`，CI 直接挂**。

除了这 44 条，还硬性要求这些路由存在：

- 关键页：`/`、`/blog/`、`/projects/`、`/engine/`、`/works/`、`/resume/`、`/cv/`、`/about/`、`/404.html`
- 旧栏目页（靠 `astro.config.mjs` 的 redirects 接住）：`/gallery/`、`/art/`、`/tech/`、`/life/`
- 英文入口：`/en/`、`/en/about/`（重定向到 `?lang=en`）、`/en/cv/`（实页）

**不要改任何文章的 `legacyUrl`，不要删这些路由。** 这是十年外链和搜索权重的落点。

### 2. 中文不加载 Web Font

全量 CJK 字体一个字重就是几 MB，会直接毁掉首屏。正文中文走系统栈，见 `--font-body`
（`system-ui` → `PingFang SC` / `Hiragino Sans GB` / `Microsoft YaHei`）。

**中文标题**是例外：Noto Serif SC，但走真子集 —— `scripts/subset-fonts.mjs` 在每次
`dev` / `build` 前扫描 `src/` 里出现过的全部中文字符，24 MB 裁到约 360 kB（随新文章带入的字符缓慢增长）。
新文章带进来的新字会自动收进去，不会有豆腐块，**不需要手动跑**。

源字体不进仓库（`.fonts-cache/` 已 gitignore），缺失时脚本自动下载。

### 3. 配色守住 R = G

中性色只留 G−B，**不放红分量**。一旦 R > G 整套就往赭石/陶土偏 —— 那是当下 AI
生成配色最常见的落点。改配色先守住这条，再谈别的。见 `src/styles/global.css` 顶部注释。

## 写文章

文章本体一律在 `src/content/blog/`，**草稿和已发布同处一地**，靠 frontmatter 的 `draft` 区分。

```text
content-ops/ 选题卡与证据（私有，见下文「content-ops 与分发」）
  → src/content/blog/YYYY-MM-DD-slug.md，draft: true
  → npm run dev 里按最终 URL 边写边看
  → 删掉 draft: true 那一行 → 上线
```

`draft: true` 在 dev 里可见，生产构建被 `src/lib/posts.ts` 的 `allPosts()` 过滤掉，不进列表 / RSS / 搜索 / sitemap。
**发布就是删掉一行** —— 文件名、图片相对路径、URL 都不变。

**这个仓库是公开的**：草稿一进 git，在 GitHub 上就人人可读，只是不上站。所以按取材分流 ——
技术笔记、devlog 来的稿子照上面在这里写；取材于私人生活（健康、家庭、财务、职业去留）的稿子
在 `content-ops/drafts/` 写，同样的文件名和 frontmatter，go 那天才整文件搬进 `src/content/blog/`。
想提前按最终 URL 看，临时复制一份过来，看完删掉，别在这边改，也别提交。

### frontmatter

schema 在 `src/content.config.ts`，字段写错 `npm run check` 会报。

```yaml
---
title: 标题                 # 必填，≤ 80 字
date: 2026-01-01           # 必填
category: tech             # 必填，只能是 tech | life | art
description: 一句话摘要      # 必填，10–200 字。喂给列表 / <meta> / OG 图 / RSS，四处露脸
tags: [vulkan, 渲染]
draft: true                # 写作中
featured: false            # true 进首页精选位
unlisted: false            # 有 URL 但不进列表 / RSS / 搜索（残稿用）
zhihu: https://...         # 同步到知乎后填，文章页渲染成互链入口
legacyUrl: /tech/2025/.../ # 存量文章专用，绝对不要改也不要给新文章加
---
```

新文章 URL 是 `/blog/{文件名去掉扩展名}/`。

### 图片

放 `src/assets/blog/`，正文用相对路径引：

```markdown
![说明](../../assets/blog/foo.webp)
```

**引用一张不存在的图会让 `astro build` 直接失败。** 配图还没产出时写成 HTML 注释，
不要留空的 `![]()`：

```markdown
<!-- TODO 配图未产出：foo.webp（说明）。补图放进 src/assets/blog/ 后改回 ![说明](../../assets/blog/foo.webp) -->
```

远程图（GitHub raw 等）不走图片管线，可以直接用，但要固定到 commit，别用会漂移的分支路径。

### 声调：主档不是平台稿

`src/content/blog/` 里的存量文章是声音的压舱石 —— agent 就是靠通读它们学会「像作者本人」的。
平台腔一旦写进主档，后面每一篇生成都会跟着漂。2026-08 的博客重建篇发生过一次：
初稿带着知乎腔进了主档，返工收敛过。给知乎 / 公众号 / 小红书的钩子和排版属于
`content-ops/syndication/` 的副本层，**不进这个目录**。

写完新文章，先和两篇基准对读：`2026-08-28-fifteen-years.md`、`2026-08-15-ai-agent-engineering.md`。
新文章的粗体、emoji、感叹号密度应该和它们同量级 —— **约等于零**。

硬规矩（都是那次返工里真实踩过的）：

- **第一人称开场。** 从自己的处境和具体问题写起，不用「你手头大概也有…」式的泛化第二人称钩子；「你」只在结尾给建议时偶尔出现。
- **正文粗体约等于零。** 存量文章几乎不加粗强调句子；想强调，就把句子写短、单独成段。
- **没有 emoji、没有导流排版。** 「👉 在线访问」这类东西只存在于平台副本。
- **小标题不做卖点。** 「4 条硬核协作心得」→「几条经验」；不为凑数硬写对称的「第一、第二、第三」，真有几条就写几条。
- **形容词降级成事实。** 「惊艳」「极其精准」「高质量」「智能提炼」删掉或换成具体动作；无支撑的量词（「有价值十倍」）不写。
- **数字必须能核。** 没留档的测量（如 Lighthouse 分数）不写，换成能从产物直接验证的表述（「纯静态、零客户端 JS」）。
- **复盘腔，不是教程腔。** 写「我做了什么、为什么」，不写「你应该怎么做」；给读者的操作建议最多留在结尾一两句。
- **回顾自己的旧文用时间与内容指代**（「2011 年 10 月那篇半年总结」），不用《书名号》点名标题。
- **`不是 X，而是 Y` 每万字不超过 1 次。** 这条有实测依据：2010–2019 年的存量文合计
  近十万字，这个句式只出现过 1 次（0.10 / 万字）；2026 年的草稿是 1.9–10.2 / 万字。
  它是最容易混进来的外来句式，想强调就直接说 Y。

完整的声调与事实规则在 `content-ops/writing-strategy.md` §4–§5，改稿流程在
`content-ops/editing/`（私有，新克隆没有）。
本节是它的最小可执行子集，两边冲突时以 content-ops 为准。

## content-ops/ 与分发

`content-ops/` 是写作台：策略、项目事实口径、发布计划、证据快照、分发流程。
站点是主档与门面，它是主档之前（选题、证据、审校）和之后（分发、数据、复盘）的那两段。
**整套系统的总纲是 `content-ops/README.md`** —— 怎么转、模块在哪、目录地图、状态去哪查。
**内容运营的指挥入口是 `content-ops/runbook.md`** —— 每个环节对 agent 说什么、作者核什么。
写作规则在 `writing-strategy.md`，平台营销在 `marketing-strategy.md`，五个平台的改写手册在 `syndication/`，
发帖素材的索引在 `assets/visual-assets.md`。

**它不在这个仓库里。** 本体在作者的私有笔记仓库 SecondBrain（`../SecondBrain/content-ops`），
和私人笔记一起进那边的 git；这里的 `content-ops` 是指向它的符号链接，被 `.gitignore` 挡住 ——
仓库是公开的，未发布档期和 go / no-go 不提前公开。`.gitignore` 里那条必须写成不带斜杠的 `content-ops`：
带斜杠只匹配目录，符号链接会漏过去被提交。
所以**新克隆的仓库没有这个链接，这是正常的，不要重建它**。存在时先读总纲；
从私人笔记取材之前，先读 SecondBrain 根目录 `AGENTS.md` 的隐私分级。

分发原则：**博客是主档，平台是副本，单向同步**。上线后继续改博客是正常的，
平台副本过时不是问题，主档错着才是。

⚠️ **知乎往返会丢掉行内 `code` 的反引号**（`<b>` 能活，`<code>` 被 sanitizer 吃掉）。
所以从知乎往回同步**不能整篇覆盖** —— 必须逐段比对文本、保留本地的行内格式。
做法参考 `content-ops/projects/gknextengine/release-plan.md` 里的已知差异表。

## 容易踩的设计 token

| token | 用途 | 坑 |
|---|---|---|
| `--font-mono` | UI 标签（导航、展签、日期、跳转链接） | 末尾接的是**中文黑体不是 `monospace`**。JetBrains Mono 没有中文字形，留通用族的话 Windows 会解析成新宋体，又细又旧 |
| `--font-code` | 真代码（代码块、内联 `code`） | 保留通用 `monospace`。中文在这里该是等宽的，对齐比好看重要 |
| `--faint` | 装饰性标注 | 对比度只有 3.4:1。**内容文字最低用 `--muted`**（暗 5.0:1 / 亮 4.7:1，过 AA） |

**这两个等宽变量别混用。**

## 中英双语

不是两套页面，是**原地切换**：两种语言都在构建时写进同一份 HTML，`Base.astro` 的首绘前脚本
给 `<html>` 设 `data-lang="en"`，`global.css` 按它显隐 `.l-zh` / `.l-en`。没有 JS 时就是中文。

- 选择记在 `localStorage.lang`；`?lang=en` / `?lang=zh` 会覆盖并记住，发英文链接就用它。
  都没有时看浏览器语言：非中文首访给英文。
- 只有门面页有英文正文：首页（`home/` 六个区）、`/projects/` 和 `/about/`（`about.mdx` 里中英各一块）。
  页面在 `Base` / `Page` 上标 `bilingual`；没标的页面在英文模式下只切页眉页脚，正文上方提示「This page is in Chinese」。
- 行内短串用 `<T zh="…" en="…" />`（`components/ui/T.astro`），成段的在块元素上加 `class="l-en" lang="en"`。
  `aria-label` / `alt` 不能靠 CSS 显隐，写成 `data-label-en` / `data-alt-en`，脚本切换时换。
- **改了门面页的中文，记得对一下英文那块** —— 两边不会自动同步。
- `/en/cv/` 是独立的英文简历（打印产物），不参与切换。

## 项目页

导航里的「项目」是 `/projects/`：全部软件与游戏的一页入口，分「引擎 / 游戏 / 应用」三节，
每项一张图、一句话、几个链接，详情交给各自的网站或 `/engine/` 下的页面。
`/engine/` 与 `/engine/scad/` 归在这一格下（`site.ts` nav 的 `also` 字段让它们也点亮「项目」）。

加新东西时只改数据：游戏往 `data/engine.ts` 的 `games` 加一条，Keep 系应用往 `data/keepsuite.ts` 加一条，
封面图放 `src/assets/projects/`，在 `projects.astro`（应用还有 `home/Tools.astro`）的图表里按 `id` 对上。
不属于这两类的，在 `projects.astro` 里新开一节，编号顺延。

## 两个页面是特例

- **`/resume/`** 是站点的一页（`Base.astro`，共用导航页脚），但保留旧站排版气质。
  样式全收在 `.resume-page` 之下 —— 原 `main.scss` 的 meyerweb 全局 reset 会把站点
  header / footer 一起清掉，`a { background: 荧光黄 }` 也会漏进导航栏。
  **不要把 `src/styles/resume.css` 的规则提到全局。**
- **`/cv/`** 独立（`Standalone.astro`，不套站点 chrome、不引 `global.css`）。
  它是打印产物，要和 CI 导出的 PDF 长得一模一样：纸张在暗色模式下依然是白的，
  走系统 Helvetica 栈，一个 Web Font 都不加载。

## 目录地图

```
src/
  content/blog/      文章（已发布与 draft 同目录；44 篇带 legacyUrl 的存量受 URL 防线保护）
  content/works/     作品集条目
  content.config.ts  两个 collection 的 schema
  data/site.ts       站点唯一配置源：域名 / 导航 / 社交 / 定位语 / Giscus / 统计
  data/cv.ts         A4 简历数据 —— 同时驱动 /cv/ 页面与 CI 导出的 PDF
  data/resume.ts     网页版长简历数据
  data/engine.ts     gkNextEngine 指标 / 特性 / 子项目 / 用它做的游戏（games）
  data/keepsuite.ts  知系 · Keep Suite 四个应用，首页与 /projects/ 共用
  lib/posts.ts       文章查询与 URL 规则，draft / unlisted 过滤都在这
  lib/tags.ts        标签配色：哈希到 12 个色槽，同一标签全站同色
  assets/blog/       正文引用的图（相对路径引用，缺图会让 build 失败）
  assets/projects/   简历项目图，首页引擎区也从这里取
  assets/works/      作品集图
  layouts/           Base · Page · Post · Standalone
  components/        home（首页各区）· blog · ui
  pages/             路由：/ · blog/ · projects · engine（+ engine/scad）· works/ · about · resume · cv · en/cv（英文简历）
  pages/og/          OG 图动态生成
  pages/[...legacy]  44 篇存量文章按原路径出页
  styles/global.css  设计 token；resume.css / cv.css 只作用于各自页面
public/
  fonts/             自托管字体；noto-serif-sc-subset.woff2 是子集化产物，随新文章变化
  media/             要原样拷贝、不走 sharp 的动图
scripts/
  subset-fonts.mjs   中文子集化，dev / build 前自动跑
  fetch-fonts.mjs    西文字体抓取，升级字体版本时才跑
  verify-urls.mjs    历史 URL 回归防线
  print-cv.mjs       /cv/ -> dist/KaimingYi-CV.pdf
  legacy-urls.json   44 个历史路径的快照
  migrations/        一次性迁移脚本，已跑完，不要再跑（见其中 README）
legacy/              Jekyll 时期原始文件，不参与构建
content-ops ->       ../SecondBrain/content-ops 的符号链接，写作台，不进 git（新克隆没有是正常的）
  README.md          系统总纲；runbook.md 日常指挥
  writing-strategy.md · marketing-strategy.md   两份规则主档
  projects/ · editing/ · syndication/            事实层 · 审校层 · 分发层
  drafts/                                        取材于私人生活的草稿，go 那天才搬进 src/content/blog/
  assets/ · references/ · archive/               素材 · 原始语料 · 历史快照
```

## 改完要跑什么

改了内容或组件：

```bash
npm run check && npm run build && npm run verify:urls
```

三条都要过。`verify:urls` 依赖 `dist/`，必须在 `build` 之后跑。

**改了会在浏览器里看到的东西，就自己去看** —— 起 dev server、开页面、确认，
别让作者手动验。改了纯配置、脚本或类型则不必。

## 当前状态与待办

以下为 2026-09-08 快照（前两条 2026-11-16 复核过），改动后请顺手刷新本节：

- `src/content/blog/` 共 112 篇：84 篇已发布，28 篇 `draft: true`。清单不手抄，
  用 `grep -l '^draft: true' src/content/blog/*.md` 现查。
  补写稿的数字全部来自私人笔记原文，**发布前需要本人核事实**，待核清单在 `content-ops/references/backfill.md`。
  2026-11-30 起另有私有草稿在 `content-ops/drafts/`（当时 2 篇健康稿从这里挪过去），`npm run ops:print` 一并列出。
- ⚠️ **三篇已发布文章正文里还带 `<!-- TODO 配图未产出 -->`**：
  `2021-08-22-openlighting-ue5-lumen` 3 处，`2026-08-22-scad-procedural-rig` 1 处（角色 3C 动图），
  `2026-07-18-gkengine-rewrite` 1 处（gnb dashboard）。
  HTML 注释读者看不见，但违反发布前检查 —— 要么补图，要么删注释认下不配图。
  Lumen 那篇缺的 7 张原图 2026-11-30 找到了，在 SecondBrain 的 `_Assets/`，对应关系见 `content-ops/references/backfill.md`。
- ⚠️ **`2026-08-22-scad-procedural-rig` 这一页要下 12 MB 图**：三张动画 webp 走了 sharp，
  `terrain_build.webp` 4.77 MB 的源文件编出 6.70 MB 的产物（涨 40%），
  `char_compose` / `char_anim` 是 2400×1350 各 2.4 MB。站点其余部分为首屏连中文 Web Font
  都不敢加载，这一页是个例外。动图放 `public/` 可原样拷贝（`oceanball.gif` 就是先例，
  源与产物字节数完全一致）；`astro.config.mjs` 里的 `limitInputPixels: false` 也是被这几张图逼出来的。
- SCAD 三篇（`2026-08-15-scad-kit-terrain`、`2026-08-22-scad-procedural-rig`、
  `2026-09-03-scad-astrobot-interlude`）**都已发布**，顺序问题消解。
  遗留：番外文末只挂了上篇，下篇上线后没回来补链接。
- `src/data/site.ts` 里 `social` 的知乎 / B 站链接尚未逐一核对
  （营销策略要求建品牌前先核落地页，见 `content-ops/marketing-strategy.md` §7）。

<div align="center">

<img src="docs/cover.svg" alt="BeBayKa" width="100%">

# BeBayKa

**把各科简答题，变成一页能练的离线网页。**

看图理解 → 在原句里选词 → 凭记忆打出来

[**▶ 在线演示**](https://hq996-max.github.io/recall-leaf/) · [快速开始](#快速开始) · [安装-skill](#安装-skill) · [数据格式](recall-leaf/references/format.md) · [维护手册](recall-leaf/references/maintenance.md)

</div>

---

## 为什么做这个

背诵困难、零基础、考前速成，还要面对简答题的逐字采分点——三件事叠在一起，最容易卡在「看懂了，但写不出来」。

BeBayKa只做三件事。每道题固定三个入口，不堆功能：

| | 模式 | 在练什么 |
|---|---|---|
| 👁 | **图解** | 实景图 / 原理图 + 一句记忆钩子，先把「为什么」看懂 |
| ✏️ | **选词填空** | 把原句挖成多个空，选项是近似干扰项，逼你分清采分关键词 |
| ⌨️ | **打字默写** | 凭记忆打完整原句，自动标出漏写 / 多写的字 |

同一份原句贯穿三个模式：图解理解、选词强化、默写确认。练习不会改动标准答案。

## 在线演示

**[▶ 打开演示](https://hq996-max.github.io/recall-leaf/)**

一个离线网页装了三科，右上角「题目目录」切换：

| 科目 | 题量 | 空 | 图文 | 说明 |
|---|---:|---:|---:|---|
| 临床医学概论 | 10 | 45 | 35 组 | 原文逐字提取 |
| 地理 | 1 | 3 | 2 组 | 题干拟答 |
| 计算机基础 | 1 | 5 | 3 组 | 保留给定原文 |

**桌面端** · 图解模式

![桌面端 · 图解模式](docs/desktop-overview.jpg)

**手机端** · 三个模式（三张同尺寸竖图，从左到右：图解 → 选词填空 → 打字默写）

<table>
<tr>
<td align="center" width="33%"><img src="docs/mobile-explain.jpg" alt="手机端 · 图解模式" width="100%"></td>
<td align="center" width="33%"><img src="docs/mobile-cloze.jpg" alt="手机端 · 选词填空" width="100%"></td>
<td align="center" width="33%"><img src="docs/mobile-typing.jpg" alt="手机端 · 打字默写" width="100%"></td>
</tr>
<tr>
<td align="center"><sub>图解：看图 + 记忆钩子</sub></td>
<td align="center"><sub>选词填空：多空逐个攻破</sub></td>
<td align="center"><sub>打字默写：漏写多写都标出来</sub></td>
</tr>
</table>

<p align="center"><img src="docs/mobile-geo.jpg" alt="手机端 · 地理题演示" width="33%"></p>

> 演示本身就是完整的离线网页。断网、双击文件也能正常练。

## 快速开始

### 直接用网页

打开 `index.html`（或上面的演示链接）——所有题库、图片、脚本都内嵌在一个文件里，断网可用，不需要安装任何东西。

### 安装 Skill

1. 下载 [`dist/recall-leaf.zip`](dist/recall-leaf.zip) 并解压
2. 双击 `tools/Install.cmd`；它会复制到 `%CODEX_HOME%\skills\recall-leaf`（默认 `~/.codex/skills/recall-leaf`）。已有同名 Skill 时不覆盖
3. 新开一个对话，把材料丢进来，说：

> 用BeBayKa做成背诵网页

也可以把 `recall-leaf/` 整个文件夹手动复制到上面的 skills 目录。

## 换科目只换材料

支持 PDF、Word（.docx）、Markdown / 纯文本，或直接粘贴题目与答案。图片题也可以直接发图。

| 你给的材料 | 它的处理方式 |
|---|---|
| 有标准答案 | 逐字保留原句（标 **原文** + 页码） |
| 只有题干 | 按评分点检索权威资料，列出要点后压缩成 **拟答**，并标注 |
| 多页 PDF | 自动逐页提取，按题号/标签切分，再对照原页复核 |
| 混合了选择题 | 只取需要逐字背诵的简答；独立客观题不混进来 |

流程固定：**收题 → 核对原文 → 检索配图 → 出题（挖空＋干扰项）→ 构建离线网页 → 验收**。

## 这个仓库里有什么

```text
recall-leaf/
├── recall-leaf/          ← 可安装的 Skill 本体
│   ├── SKILL.md             使用规则与工作流
│   ├── scripts/             提取、出题、编译
│   │   ├── extract.py
│   │   ├── build.py
│   │   └── leaf/
│   │       ├── readers.py        PDF / Word / 文本 → 按页正文
│   │       ├── candidates.py     页内正文 → 题干与答案行
│   │       ├── guards.py         字段、链接、干扰项校验
│   │       ├── lesson.py         挖空、选项、记忆提示
│   │       ├── media.py          图片校验与压缩内嵌
│   │       ├── course.py         题库 JSON → deck
│   │       └── compiler.py       组装离线 HTML
│   ├── assets/              网页引擎（模板 / 脚本 / 样式）
│   │   ├── page.html
│   │   ├── js/                  12 个模块：图解、选词、默写、会话、导航…
│   │   └── styles/              7 个模块：基础、讲解、练习、响应式…
│   ├── references/          authoring.md / format.md / maintenance.md / example.json
│   └── agents/openai.yaml
├── demo/                 ← 演示题库（三科）
│   ├── deck.json             临床医学概论（10 题 45 空）
│   ├── images/               33 张医学配图（WebP）
│   ├── geography/            地理（拟答）
│   └── computing/            计算机基础（原文）
├── docs/                 ← 界面截图与封面
├── tests/                ← 构建校验 + 引擎单测 + 浏览器验收
├── tools/Install.cmd     ← 一键安装 Skill
├── dist/recall-leaf.zip  ← 安装包
└── index.html            ← 三科合订演示（内嵌全部资源）
```

## 模块怎么拆（方便改）

| 想改什么 | 去哪儿改 | 不用碰什么 |
|---|---|---|
| 识别新的「答案」标签 | `scripts/leaf/candidates.py` 的 `LABEL` / `STOP` | 不用改网页 |
| 页面布局 / 手机适配 | `assets/styles/`（`responsive.css` 等） | 不用动题库 |
| 选词逻辑、选项顺序 | `assets/js/choice-engine.js` | 不用改答案 |
| 默写判定（大小写/符号/单位） | `assets/js/text-engine.js`、`typing.js` | 不用改界面 |
| 图解卡片、大图与来源弹窗 | `assets/js/explain.js`、`dialogs.js` | 不用改构建 |
| 进度保存、切题 | `assets/js/session.js`、`navigation.js` | 不用改题库 |
| 校验规则（重复选项、坏图、坏链接） | `scripts/leaf/guards.py`、`media.py` | 不用改数据格式 |
| 生成单独网页 / 多科合订 / 静态站 | `scripts/leaf/compiler.py`、`scripts/build.py` | 不用改界面代码 |

所有模块的输入、输出和修改示例写在 [`references/maintenance.md`](recall-leaf/references/maintenance.md)。

## 题库格式

每科一个 UTF-8 JSON（`demo/deck.json` 可当模板）。题目里最关键的字段：

| 字段 | 作用 |
|---|---|
| `title` / `question` | 短标题与完整问题（标题不泄露答案） |
| `kind` / `page` | `原文`（带页码）或 `拟答` |
| `answer` | 要背的完整原句；挖空都从它里面取 |
| `scene` / `note` / `memory` | 情境、易错提醒、记忆钩子 |
| `cards[]` | 2–4 组图解：`label`、`text`、`image`、`alt` |
| `blanks[]` | 按出现顺序：`text`、`cue`、`wrong`（2–3 个近似错项）、`tip` |
| `images{}` | 图片：`src`、`title`、`author`、`url`、`license` |

完整约定（含多空、`prefix`、`strict`、长图分段等）见 [`references/format.md`](recall-leaf/references/format.md)。出题与检索规则见 [`references/authoring.md`](recall-leaf/references/authoring.md)。

## 校验与测试

```bash
# 校验题库（不写文件）
python recall-leaf/scripts/build.py demo/deck.json --check

# 构建单科 / 多科合订
python recall-leaf/scripts/build.py demo/deck.json -o 临床医学概论.html
python recall-leaf/scripts/build.py demo/deck.json demo/geography/deck.json demo/computing/deck.json -o index.html

# 单元测试
python tests/test_build.py
node --test tests/engines.cjs

# 浏览器验收（需要 Playwright + 可见浏览器窗口）
python tests/browser_check.py --port 9222
```

当前状态：6 项构建测试通过；53 个空在 1270 / 390 / 320 像素宽度下各跑过一轮（选错、纠正、只练错空、刷新续写、默写漏写再改正），见 `tests/`。

## 图片与来源

演示配图来自 Wikimedia Commons 等公开来源。每张图的作者、许可和原页面都登记在题库的 `images{}` 里，并可从网页的「来源」弹窗直接点开核对。`docs/` 下的图片是界面运行截图。

## 隐私

- 纯静态网页：没有服务器、没有账号、没有统计脚本
- 学习进度只存在当前浏览器的 `localStorage` 里，不上传
- 公开演示只使用可公开的教材式例题，不含个人或病人信息

## 声明

医学等专业内容仅用于学习记忆，不构成诊疗建议；考试以教材与评分标准为准。没有正式评分细则时，答案会标为「拟答」。

---

<div align="center">

**BeBayKa · 一页纸，三个动作，把采分点背下来。**

</div>

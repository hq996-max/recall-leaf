# 维护手册

## 从原始材料到网页

| 想改的环节 | 文件 | 输入与输出 |
|---|---|---|
| 读取资料 | scripts/leaf/readers.py | PDF、Word 或文本 → 按页正文。Word 只读取正文段落，图中文字和跨列关系要另查版面 |
| 匹配题干 | scripts/leaf/candidates.py | 页内正文 → 题干、标记和答案行。新教材新增标签改 LABEL，答案停止位置改 STOP，题干起点改 STEM |
| 约束与来源 | scripts/leaf/guards.py | 检查非空字段、公开链接和重复选项，不能取代人工查验图源和结论 |
| 一题多空 | scripts/leaf/lesson.py | 按顺序查找每个原文片段，生成保留标点的 parts。重复词用 at 定位 |
| 处理图片 | scripts/leaf/media.py | 图片和署名 → 内嵌数据或相对路径。若已装 Pillow，还会实际解码 |
| 合订 | scripts/leaf/course.py | 一科 JSON → 校验后的科目。内容变化后生成新的进度标识 |
| 组装 | scripts/leaf/compiler.py | 把各科、模板和组件清单组合成 HTML，转义正文后嵌入 |
| 调整加载顺序 | assets/bundle.json | 样式和脚本分别按数组顺序拼合。运行时共用闭包，无需全局变量或外部 CDN |
| 排版 | assets/styles | base 管颜色和字体，shell 管页头，explain 管图文，practice 和 typing 管练习，dialog 管弹窗，responsive 管断点 |
| 导航 | assets/js/navigation.js、session.js | 切题、切模式、网址定位与浏览器本地草稿。每科每题单独存储 |
| 共用控件 | assets/js/icons.js、elements.js、common.js | 图标、文本转义、按钮、来源标签、记忆提示和原句切块 |
| 讲解 | assets/js/explain.js | 情境、图片区域、图注、记忆提示和可遮挡答案 |
| 选词 | assets/js/choice-engine.js、cloze.js | 引擎负责选项排序、对错与重练，视图负责选择和解释 |
| 默写 | assets/js/text-engine.js、typing.js | 题签与字符归一化、差异计算、逐项反馈。长文本超限时回退到手工对照 |
| 弹窗与输入 | assets/js/dialogs.js、controller.js | 目录、图源、原图、鼠标和键盘事件。中文输入法组字期间不触发快捷键 |

## 修改顺序

1. 换题先改题库，按规定保留原句。验证填空回填和图片。只改颜色时在 base.css 改变量即可。
2. 增加学科时复制空的题库结构，分配新 id。不要在阅读器里写科目名称或专属判断。需要区分大小写、空白和上下标时逐题配置 strict。
3. 增加文件格式时让读取器返回页码、文本对。扫描 PDF 先用可用的 OCR 并按原图核实，不可读取的部分保留疑问。
4. 修改反馈规则先运行引擎测试。对中文、英文和数理符号分别构造只漏一个字、一个条件、一个负号的反例。重新构建后测试页面。
5. 入口可以定位到 `#q08`、`#q08-pick`、`#q08-type`，多科写成 `#geography/q01`。题号从 1 开始，跳转后清除片段以便刷新恢复进度。
6. 出现空白先查源 JSON 编码、字段、脚本加载顺序和是否使用了禁止脚本的预览器。离线版用完整浏览器打开。更换设备不会自动携带草稿。

## 一次交付前逐项自查

原句与页码匹配，题签可省略但不包含得分词。每个空只有一个正解，提示解释区分条件。图片与署名一一对应。手机放大原图后可以关闭并回到原题。切换模式不会提前泄露答案。长句有回退。外部资料不带隐私参数。公开发布前核对许可和署名，不上传用户原始文件。

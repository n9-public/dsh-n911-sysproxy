# vibe-video-skills 学习与使用指南

> 面向 `dsh-n911-sysproxy` 功能教程短视频项目整理。技能来源：<https://github.com/JustChenk/vibe-video-skills>，已安装到 `~/.dsh/skills/`。
> 日期：2026-12-28

## 1. 这个技能集是什么

它不是“一个按钮自动生成视频”的插件，而是 **7 个可组合的 Agent Skill**，覆盖从策划到发布的完整视频流水线。每个技能都是一个目录，核心是 `SKILL.md`（工作流与硬规则）+ `scripts/`（可执行脚本）+ `templates/`（可改模板）+ `references/`（细节规范）。

在 DSH 里的用法只有两步：

1. 让会话加载技能（本会话的 `skill` 工具已加载过，或直接在需求里点名，例如“用 dark-field-explainer-video 做一条……视频”）。
2. 按 `SKILL.md` 的阶段顺序执行，不跳门禁（precheck → keyframes 审查签收 → render → encode → 验收）。

## 2. 七个技能怎么配合

| 阶段 | 技能 | 作用 | 什么时候用 |
| :-- | :-- | :-- | :-- |
| 策划 | `series-video-planner` | 把大主题拆成 N 集、定系列风格总纲、链接强度、资料分级 | 只有主题 >180s 或 >1 个心智模型、要做合集时才用；单条短片不用 |
| 做片（二选一） | `dark-field-explainer-video` | 暗场发光字 + 数据可视化 + 粒子流场，适合科技/产品/概念 | 主题靠“数字/对比/机制”说服人；本教程选用 |
| 做片（二选一） | `handdrawn-explainer-video` | 米黄纸面手绘卡通，适合过程演示、科普入门 | 需要亲和力和过程动画时用 |
| 封面 | `douyin-cover-generator` | 代码生成 3:4 竖版 + 4:3 横版封面，夜场光场风 | 成片出来后补封面 |
| 配音 | `qwen-tts-voiceover` | 用本地 Qwen3-TTS 克隆音色，按 SRT 配音并对齐 | 需要人声旁白时；先看本地模型与显存条件 |
| 配乐 | `bgm-beat-align` | librosa 量化节拍，把幕边界贴到 BGM 节拍上 | 有 BGM 素材并想卡点时 |
| 发布 | `douyin-publisher` | CLI 批量上传抖音、填标题话题、dry-run 校准、定时发布 | 成片与封面定稿后；真正 `--execute` 需用户明确批准 |

## 3. 学习思路（推荐顺序）

1. **先拉通一遍单集流水线**：读 `dark-field-explainer-video/SKILL.md` 的“风格定义 + 生产流程 + 技术铁律”，用一个小模板跑通 `precheck → keyframes → render → encode`。跑通一次，比读十遍有用。
2. **再学审查门禁**：重点理解 `keyframes.js` 出图 → 逐张 Read → `--approve` 签收 → `render.js` 校验指纹。改一行 HTML/JS 签收就失效，这是防返工的核心机制。
3. **然后补周边技能**：封面（`douyin-cover-generator`）→ 配乐（`bgm-beat-align`）→ 配音（`qwen-tts-voiceover`）→ 发布（`douyin-publisher`）。按照“先画面、后声音、再投放”的顺序串。
4. **多集才用策划技能**：主题大到一集讲不完时，最后再学 `series-video-planner`，避免一开始过度设计。
5. **沉淀自己的风格**：把颜色、字体、幕结构、字幕位置抽成模板参数，下次换主题只改文案与数据；这是这套技能“可复制”的关键。

## 4. 本教程的选型与理由

- `dsh-n911-sysproxy` 是技术产品插件，核心卖点适合用“数字 + 机制 + 对比”表达：每 5 秒、三条出口、一个开关、支持/不支持边界。
- 因此选用 **`dark-field-explainer-video`** 的暗场橙红语言，而不用手绘风。
- 抖音投放以竖屏为主：成片采用 **1080×1920、30fps、约 80 秒**的竖屏版本（对技能默认 1920×1080 模板做了竖屏适配：仅改本地拷贝的 `_browser.js` 视口与 `keyframes.js` 联系表尺寸，不改技能原目录）。
- 交付物：成片 MP4 + 互动预览 HTML + 调研材料 + 分镜脚本 + 发布文案（含机读 JSON）+ 竖/横封面 + 干跑校验结果。
- 配音/配乐本次不启用：先交付干净的无声母版（字幕已烧录），避免无素材硬凑；后续可按第 3 节顺序接入 `qwen-tts-voiceover` / `bgm-beat-align`。

## 5. 实战命令速查（本机已验证）

工具已就绪在 `ai_helper/video/tools/`：

- `bin/ffmpeg.exe`、`bin/ffprobe.exe`：支持 libx264 的 ffmpeg + ffprobe。
- `node_modules/playwright-core`：逐帧截图。
- 浏览器：`C:\Users\FSGROUP\AppData\Local\ms-playwright\chromium-1248\chrome-win64\chrome.exe`。
- `scripts/`：从技能拷贝并适配竖屏的 `render.js`、`keyframes.js`、`encode.js`、`grab.js`；`precheck-dark.js` 来自暗场技能。

在主题目录（`ai_helper/video/20261228_dsh-n911-sysproxy/`）执行：

```powershell
$env:NODE_PATH = "D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\node_modules"
$env:HEV_FFMPEG_DIR = "D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\bin"

# 1) 静态自检
node D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\scripts\precheck-dark.js .\video.html 80

# 2) 关键帧审查（先看联系表与单帧，再签收）
node D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\scripts\keyframes.js .\video.html .\keyframes
node D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\scripts\keyframes.js .\video.html .\keyframes --approve "逐张看过：8 幕，无错位/无溢出/字幕不压内容"

# 3) 全量渲染 + 编码
node D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\scripts\render.js .\video.html .\frames --fps 30 --dur 80 --clean
node D:\works\github\dsh-n911-sysproxy\ai_helper\video\tools\scripts\encode.js .\frames 30 ".\成片\dsh-n911-sysproxy_功能教程_竖屏1080x1920.mp4" 8M

# 4) 封面
node C:\Users\FSGROUP\.dsh\skills\douyin-cover-generator\scripts\render-cover.js --config .\covers\cover-config.json --ratio 3:4 --out .\covers\封面_竖版3x4_系统代理.png
```

发布 skill 要求 `douyin-publisher` CLI 与登录档案；真正发布前需展示完整清单并获得用户明确批准，默认只做 dry-run 校准。

## 6. 技能使用的常见坑

- **只订阅仓库不等于装好技能**：技能目录必须在 `~/.dsh/skills/<name>/` 且含 `SKILL.md`；新装后要新开会话（或等技能目录刷新）才能被 `available_skills` 看到。
- **不要跳过关键帧审查**：静态 `precheck` 全绿不代表画面没问题；暗场常见问题是元素叠字、发光字变描边、字幕压底部。
- **参数错位不会报错**：手绘库函数多、带默认值，少传一个参数只会“文字消失/画面多出数字”。暗场单文件模板风险较低，但字幕与数字仍要逐帧核对。
- **竖屏适配只改拷贝**：不要改 `~/.dsh/skills/` 里的原技能，便于后续更新；本项目的适配脚本放在 `ai_helper/video/tools/scripts/`。
- **发布动作有审批触点**：`douyin-publisher publish --execute` 不能由 Agent 自行决定；先 dry-run 并展示清单，再按用户批准执行。

## 7. 本次实战结果（2026-12-28）

- 成片已生成（50 秒投放版，无声母版）：`ai_helper/video/20261228_dsh-n911-sysproxy/成片/dsh-n911-sysproxy_功能教程_竖屏1080x1920_50s.mp4`
  - 1080×1920 / 30fps / 50.000s / 1500 帧 / H.264 / yuv420p / 无音轨 / 约 5.9MB
- 配音版已生成：`ai_helper/video/20261228_dsh-n911-sysproxy/成片/dsh-n911-sysproxy_功能教程_竖屏1080x1920_50s_配音版.mp4`
  - 配音来源：豆包 Seed Audio 1.0 的 8 个 WAV；按 50 秒版 `字幕.srt` 起点（0.4/6.4/12.4/18.4/25.0/31.0/37.4/43.6s）对位；H.264 + AAC；约 7.2MB
- 80 秒初版保留：`成片/dsh-n911-sysproxy_功能教程_竖屏1080x1920.mp4`（无声）与 `..._配音版.mp4`
- 调研材料、分镜脚本、发布文案、字幕、竖/横封面、关键帧审查与签收记录全部落在主题目录内。
- 门禁（50 秒版）：precheck 0 ERROR；keyframes 29 帧签收（指纹 `f8810033a3a6191d`）；render 1500 帧；encode 校验通过；grab 抽帧复核通过。
- 发布：`发布清单.json` 已指向 50 秒配音版并通过 douyin-publisher 引擎 `load_manifest` 校验；doctor 显示登录档案缺失，需用户扫码登录后才能 dry-run / 发布。
- 结论：视频生产链路已跑通；下次换主题只需改 `video.html` 中的文案/数字与 `TIMELINE`，重跑同样的门禁命令即可。

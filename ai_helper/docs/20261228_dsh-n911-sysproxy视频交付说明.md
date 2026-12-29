# 交付说明 · dsh-n911-sysproxy 功能教程短视频

日期：2026-12-28 ｜ 主题目录：`ai_helper/video/20261228_dsh-n911-sysproxy/`

## 成片

- **配音版（最终投放，50 秒）**：`ai_helper/video/20261228_dsh-n911-sysproxy/成片/dsh-n911-sysproxy_功能教程_竖屏1080x1920_50s_配音版.mp4`
  - 规格：1080×1920 竖屏 · 30fps · 50.000 秒 · 1500 帧 · H.264 + AAC · 约 7.2 MB
  - 配音来源：豆包 Seed Audio 1.0 生成的 8 个 WAV（`ai_helper/voice/voice01~08.wav`）
  - 对位：按 50 秒版 `字幕.srt` 的 8 个起点（0.4 / 6.4 / 12.4 / 18.4 / 25.0 / 31.0 / 37.4 / 43.6 秒）逐条放入；整轨 50 秒
  - 响度：混音轨 -16.4 LUFS，成片峰值 -1.5 dBFS；音频 44.1kHz 双声道
- **无声母版（50 秒版）**：`ai_helper/video/20261228_dsh-n911-sysproxy/成片/dsh-n911-sysproxy_功能教程_竖屏1080x1920_50s.mp4`
  - 规格：1080×1920 竖屏 · 30fps · 50.000 秒 · 1500 帧 · H.264 · yuv420p · faststart · 无音轨 · 约 5.9 MB
- **80 秒初版（保留对照）**：`ai_helper/video/20261228_dsh-n911-sysproxy/成片/dsh-n911-sysproxy_功能教程_竖屏1080x1920.mp4`（无声）与 `..._配音版.mp4`
- 风格：暗场发光图文（底色 `#0a0a0c`，强调色橙红 `#ff4d2b`，衬线大标题 + 黑体说明）
- 结构（8 幕）：钩子 → 三个出口各自为政 → 插件出场 → 每 5 秒读注册表 → 三条出口统一策略 → 一个开关 → 边界（PAC/SOCKS 不支持）→ 安装与金句

## 封面与发布物料

- 竖版封面 3:4（抖音主封面）：`ai_helper/video/20261228_dsh-n911-sysproxy/covers/封面_竖版3x4_系统代理.png`（1080×1440）
- 横版封面 4:3：`ai_helper/video/20261228_dsh-n911-sysproxy/covers/封面_横版4x3_系统代理.png`（1920×1440）
- 发布文案：`ai_helper/video/20261228_dsh-n911-sysproxy/发布文案.md`（含机读 JSON）
- 发布清单：`ai_helper/video/20261228_dsh-n911-sysproxy/发布清单.json`（已指向 50 秒配音版，并通过引擎 `load_manifest` 校验）
- 字幕：`ai_helper/video/20261228_dsh-n911-sysproxy/字幕.srt`（50 秒版 8 条；80 秒版保留为 `字幕_80s.srt`）
- 配音整轨：`ai_helper/voice/voice_full_50s.wav`（50 秒、44.1kHz 双声道、PCM 16-bit）；80 秒版为 `voice_full_80s.wav`

## 工程与溯源

- 互动预览工程：`ai_helper/video/20261228_dsh-n911-sysproxy/video.html`（浏览器直接打开，自动缩放预览）
- 调研材料：`ai_helper/video/20261228_dsh-n911-sysproxy/调研材料.md` + `research/01~03`
- 分镜脚本：`ai_helper/video/20261228_dsh-n911-sysproxy/视频分镜脚本.md`
- 关键帧审查：`ai_helper/video/20261228_dsh-n911-sysproxy/keyframes/_联系表.jpg`、`_关键帧审查.video.md`、`_keyframe_review.video.json`
- 成片抽帧复核：`ai_helper/video/20261228_dsh-n911-sysproxy/成片/grab_50s/`（80 秒版在 `成片/grab/`）
- 本地渲染工具（不改技能目录）：`ai_helper/video/tools/bin/ffmpeg.exe`、`ffprobe.exe`、`ai_helper/video/tools/scripts/`

## 门禁记录

1. `precheck-dark.js video.html 50`：0 ERROR / 1 WARN（WARN 为竖屏 canvas 1080×1920 非模板默认 1920×1080，符合预期）。
2. `keyframes.js` 出 29 帧审查，逐张查看后签收（指纹 `f8810033a3a6191d`）；11 个 WARN 为每幕 20% 抽点恰逢标题入场阶段的阶段性留空，非缺元素。
3. `render.js` 校验签收后全量渲染，1500 帧完成。
4. `encode.js` 校验帧连续与 mtime 单簇后编码，ffprobe 复核：50.000s / 1500 帧 / 1080×1920 / h264 / yuv420p / 无音轨。
5. `grab.js` 抽 8 幕中段帧复核，画面与审查帧一致（`成片/grab_50s/`）。
6. 配音版：`mix_doubao_voice.py` 按 50 秒版 SRT 起点对位 8 条豆包 WAV → ffmpeg 响度归一化并 AAC 并轨；ffprobe 验证视频 1080×1920/30fps 50.000s、音频 AAC 44.1kHz 双声道 50.000s。

## 发布状态

- `douyin-publisher` 引擎可直接以模块方式运行（`PYTHONPATH=<skill>/engine` 下 `python -m douyin_publisher --version` → 0.8.0）。
- 当前 doctor 结果：浏览器可用；但 `C:\Users\FSGROUP\.douyin_publisher\chrome-profile` 不存在，登录态未建立。需要用户在场执行 `login` 并用抖音 App 扫码一次，才能继续 dry-run / 发布。
- 因此本次未做 dry-run，也未执行 `--execute`。清单与封面已备好。

后续命令（安装 CLI 或在 engine 目录下用模块方式）：

```powershell
# 路径与扫码登录（需用户本人操作）
$env:PYTHONPATH = "C:\Users\FSGROUP\.dsh\skills\douyin-publisher\engine"
python -m douyin_publisher login

# doctor 确认登录态
python -m douyin_publisher doctor --json --deep

# dry-run 校准页面（不会真发）
python -m douyin_publisher publish "D:\works\github\dsh-n911-sysproxy\ai_helper\video\20261228_dsh-n911-sysproxy\发布清单.json" --only 1 --non-interactive

# 展示清单并获明确批准后，才可执行：
python -m douyin_publisher publish "D:\works\github\dsh-n911-sysproxy\ai_helper\video\20261228_dsh-n911-sysproxy\发布清单.json" --execute
```

## 后续可选

- 配乐：用 `bgm-beat-align` 准备 BGM 并合成音轨；当前配音版为纯人声（无 BGM）。
- 如需更换音色：重新在豆包生成 `voice01~08.wav`（同命名），运行 `mix_doubao_voice.py` 与上方 ffmpeg 并轨命令即可。
- 多平台：同一竖屏成片可发抖音、视频号、小红书；可另出 16:9 横版用于 B 站/YouTube。
- 中间帧目录 `frames/` 体积较大，确认不再补渲后可删除；删除 `keyframes/` 会作废签收记录，重渲需重新出帧审查。

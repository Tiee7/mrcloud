# EPG011–EPG015 Remotion 场景与成片验收

- 工程：本仓库 geography/remotion/chapter-three/，Remotion 4.0.550。
- 环境：Cloud 工作区，使用现有 Chromium 渲染。
- 配音：五集均按用户指定的赛博云先生 Mossland 账户音色与模型 moss-tts-2.0-flash-preview-2026-11-04 重新合成；未复用旧 WAV。
- 字幕与覆盖：五集通过连续 FunASR 整轨对齐，62 个知识点的实际视频时间码已回填到分集表和第三章总表。
- 成片技术检查：五集均为 H.264 1920×1080、24 fps，带 48 kHz 双声道 AAC；每集全片 ffmpeg 解码通过。已抽取起始、中段和结尾帧，并目视检查各集画面。
- 局限：静态 PNG 是无声场景预览；EPG011 和 EPG015 的静态样张仍对应旧脚本版本。人工逐句听审、教材正文页级核验和完整试卷逐题覆盖审核仍待完成。
- 隐私：原始 WAV、私有语音 ID、签名 URL 和原始 alignment JSON 均保留在私有工作区，不进入仓库。

## 有声正片

| 分集 | 版本 | MP4 | SRT | 技术验收 |
|---|---|---|---|---|
| EPG011 | v1.2 | [正片](../../episodes/EPG011/EPG011-v1.2.mp4) | [字幕](../../episodes/EPG011/subtitles-v1.2.srt) | 通过 |
| EPG012 | v1.1 | [正片](../../episodes/EPG012/EPG012-v1.1.mp4) | [字幕](../../episodes/EPG012/subtitles-v1.1.srt) | 通过 |
| EPG013 | v1.1 | [正片](../../episodes/EPG013/EPG013-v1.1.mp4) | [字幕](../../episodes/EPG013/subtitles-v1.1.srt) | 通过 |
| EPG014 | v1.1 | [正片](../../episodes/EPG014/EPG014-v1.1.mp4) | [字幕](../../episodes/EPG014/subtitles-v1.1.srt) | 通过 |
| EPG015 | v1.2 | [正片](../../episodes/EPG015/EPG015-v1.2.mp4) | [字幕](../../episodes/EPG015/subtitles-v1.2.srt) | 通过 |

逐集参数、哈希与字幕检查见各集 acceptance 文件。

## 静态样张

| 分集 | 预览 |
|---|---|
| EPG011 | [打开样张](previews/EPG011.png) |
| EPG012 | [打开样张](previews/EPG012.png) |
| EPG013 | [打开样张](previews/EPG013.png) |
| EPG014 | [打开样张](previews/EPG014.png) |
| EPG015 | [打开样张](previews/EPG015.png) |

## 可复现命令

~~~sh
remotion still index.jsx EPG011Scene EPG011.png --frame=0 --browser-executable=/usr/bin/chromium
~~~

其余静态 composition ID 为 EPG012Scene 至 EPG015Scene。正片使用 NarratedEpisode.jsx 与同目录矢量场景组件。本仓库不含 node_modules、WAV 或原始 alignment JSON。

# EPG011–EPG015 Remotion 场景与成片验收

- 工程：本仓库 `geography/remotion/chapter-three/`，Remotion 4.0.550。
- 环境：Cloud 工作区；通过已有 `/usr/bin/chromium` 渲染，没有下载或安装额外浏览器。
- 覆盖：五个 composition 均成功打包并渲染 frame 0；PNG 为 1920×1080、RGB。
- 结果：五张静态分镜样张随 EPG011–EPG015 v1.1 文案更新后重新渲染并目视检查；当前 EPG011/EPG015 v1.2 文字版修订尚未同步到样张。海陆和板块标签、相对高差例子与陡崖/鞍部提示均在画布内；西西伯利亚平原位置已在 EPG012 样张更正。
- 局限：上表 PNG 是无音频静态样张；EPG011/EPG015 的静态图仍对应 v1.1 脚本。EPG012 v1.1 已另行完成新配音正片与技术验收。EPG011/EPG013/EPG014/EPG015 的 Primary 新配音请求遇到 billing error，尚未制成正片。

## EPG012 v1.1 有声正片

- 按原稿重新合成 Primary 云先生配音；使用连续 FunASR 时间戳，生成 42 条 SRT 字幕。
- 正片为 H.264 1920×1080、24 fps，含 48 kHz 双声道 AAC；全片 ffmpeg 解码通过。
- 已抽查 00:00:02、00:01:02、00:02:02 三个关键帧；标题、示意图与字幕清楚，未见裁切。
- EPG012 的 9 行逐点覆盖已回填实际时间。详见 [`episodes/EPG012/acceptance-v1.1.md`](../../episodes/EPG012/acceptance-v1.1.md)。
- 原始 WAV、私有语音 ID、签名链接与 alignment JSON 不进仓库。

## 样张

| 分集 | 预览 |
|---|---|
| EPG011 | [打开样张](previews/EPG011.png) |
| EPG012 | [打开样张](previews/EPG012.png) |
| EPG013 | [打开样张](previews/EPG013.png) |
| EPG014 | [打开样张](previews/EPG014.png) |
| EPG015 | [打开样张](previews/EPG015.png) |

## 可复现命令

```sh
remotion still index.jsx EPG011Scene EPG011.png --frame=0 --browser-executable=/usr/bin/chromium
```

其余静态 composition ID 为 `EPG012Scene` 至 `EPG015Scene`。正片使用 `NarratedEpisode.jsx` 和同目录的矢量场景组件。本仓库保存工程源代码、静态预览、EPG012 MP4/SRT 与验收记录；不含 `node_modules`、WAV 或原始 alignment JSON。

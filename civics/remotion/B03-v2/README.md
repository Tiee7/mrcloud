# EPC014 · 重写值日表

B03 首轮只交付四课。原 Gemini 在 v2 修订了 014 的一句结论，经独立 AI 全轨复听后首次制片，影片编号 CIVICS-EPC014-v1.0。旧四课沿用 [B03 工程](../B03/README.md)。[成片核对](../../episodes/CIVICS-EPC014/acceptance-v1.0.md) · [五课画面表](../../curriculum/B03-v2-coverage.csv)

## 离线检查

从本目录运行 `python3 audit.py`。仅读取仓库文件，核对五课的影片哈希、分句字幕、思考停顿、变化帧数量和预告，核对首轮 86 行画面记录未变、返修句和素材来源。不访问原音或外部服务，不替代听审。

## 重做演示副本

在完整独立工作副本中复现，只输出到空的 review 目录。环境取用 Node.js、npm、Chromium、Noto CJK 黑体与宋体、FFmpeg、Python 3 和 NumPy。可用 CHROMIUM 指定浏览器。需经授权，将 v2 完整 MP3 置于私有目录，以下例子使用文件名 EPC014.mp3。禁止把原音提交到仓库。

```sh
set -eu
npm ci
npm run render
id=CIVICS-EPC014
mkdir -p "review/$id"
sh encode.sh 14 /private/audio/EPC014.mp3 "review/$id/$id-v1.0.mp4"
cp "../../episodes/$id/subtitles-v1.0.srt" "review/$id/"
python3 verify.py /private/audio review
```

- 画面沿用 B03 的 Remotion 4.0.553 排版。`art.json` 给出已归档生图原件的相对路径与 SHA-256，来自 001、012、013、015。按需读取四张原图中的八个场景，涵盖课堂协商、分工记录、私下交流和口述史预告。素材只读，新工程不重复提交原图。未重新生成插画或旁白。
- `scenes.json` 中每项依次为秒、场景编号、栏目、题头、两行提示和可选的分步展示。五组对照随原音显示。思考段先显示题目，读秒 125 帧后才显示分析。`cues14.json` 按语义和听辨时间划分，底部烧录字幕和独立 SRT 使用同一数据。
- Remotion 输出变化帧，恒定画面按帧数保持，FFmpeg 编码 H.264 和单声道 AAC。无配乐。`verify.py` 解码原声与影片，检查时差、相关度、原音五秒和 AAC 中间 4.9 秒停顿、全部变化帧和字幕区域相对编码前参考帧的灰度误差。参见 [首片实测](verified.json) 与 [原声对齐记录](repair.json)。编码器版本和系统字体变化可能影响重制文件的哈希。

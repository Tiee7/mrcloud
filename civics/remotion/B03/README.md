# B03 · 四课 Remotion 工程

CIVICS-EPC011、012、013、015 使用原 Gemini TTS 旁白。014 结尾有一处待修，未接入渲染。分课材料在 [影片索引](../../README.md)，画面和教材位置见 [时间表](../../curriculum/B03-coverage.csv)。

## 离线检查

从此目录执行 `python3 audit.py`，无需原音、网络或 npm。检查四部影片的字节数和 SHA-256、时间表、稿件、分句字幕、五秒倒计时、四幅图的引用、下一课以及变化帧数量。保留 [编码后实测](verified.json)。仅运行离线检查不会重做听审。

## 复现

在独立副本中安装 Node.js、npm、Chromium、Noto CJK 黑体及宋体、FFmpeg、Python 3 和 NumPy。默认浏览器可执行文件为 `/usr/bin/chromium`，可用 `CHROMIUM` 指定路径。仅经授权的复核人可用原音，在私有目录提供 `EPC011.mp3`、`EPC012.mp3`、`EPC013.mp3`、`EPC015.mp3`。不向仓库提交原音。

```sh
set -eu
npm ci
npm run render
for n in 11 12 13 15
do
  id="CIVICS-EPC0$n"
  mkdir -p "review/$id"
  sh encode.sh "$n" "/private/audio/EPC0$n.mp3" "review/$id/$id-v1.0.mp4"
  cp "../../episodes/$id/subtitles-v1.0.srt" "review/$id/"
done
python3 verify.py /private/audio review
```

- Remotion 4.0.553 以 25 fps 计算画面。图像生成模型为四课各生成一张四格原图，共 16 个虚构情景，CSS 按格取景。标题和字幕由程序排版。第 13 课用等长基准条比较 2/10 与 1/4。
- `scenes.json` 按秒记录画面、插图索引、栏目、标题、两行提示和可选的分步比较。`cues*.json` 采用开始秒、结束秒和原稿分句。切换点取最近帧，思考时段 125 帧不显示答案。
- `render.cjs` 渲染每个画面变化帧，JPEG 质量 95。FFmpeg 按实际帧间距保持静帧并合成 1080p H.264，只映射原始单声道讲解至 AAC，无配乐。`-n` 拒绝覆盖旧片。
- `verify.py` 解码检查画幅、时长、原声相关系数、原 MP3 完整留白和 AAC 留白中间 4.9 秒。对所有变化帧缩到 320 × 180 灰度，与编码前逐帧比较，另查字幕区域和字幕文本。编码器、字体版本不同可能使重渲染的文件哈希变化。
- 四课共 86 组画面、328 条字幕、17,131 帧，含 1,098 个需单独渲染的变化帧。已通过 AI 听审和画面检查，待真人教师审定。

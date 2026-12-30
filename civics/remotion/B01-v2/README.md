# B01 返修后的分课工程

本目录收录新制的 CIVICS-EPC002、004、005。输入为 Gemini 返回的 B01 v2 口播和 Gemini TTS 完整文件。v1.0 是这三节的首个成片版本。旧的 001 和 003 仍使用 [首版工程](../B01/README.md)。全批只用一条人声轨，不混入配乐。

`public` 的 3 幅四格原图由图像生成模型生成。按各自的实际分隔线取景，站名、表格、标题和字幕由代码排版。`scenes.json` 依次保存切入秒数、插画象限、栏目、标题和两行提示。`cues*.json` 每行记录一句字幕的首尾秒和内容。倒计时只展示问题，后面的示例允许学生提出其他有依据的做法。保留 Gemini 口播原稿和原音。字幕根据实际语流分句，省略部分无语义的犹豫音。

## 离线检查

在仓库本目录运行 `python3 audit.py` 即可核对全部五部影片的 SHA-256、两版工程、字幕时间码、每个五秒的停顿和问题显示、课号、口播索引与分镜表。只需 Python 3.10 以上。此检查验证归档内容的一致性。音频和教学内容的复核另见分课报告。

## 复现新制三课

需要 Node 24、系统 Chromium、Noto Sans CJK SC 与 Noto Serif CJK SC、FFmpeg、Python 3 和 NumPy。依赖版本见 package-lock.json。以下输出在 review 目录，`encode.sh` 拒绝覆盖已有影片。原声音频仅在授权资料库中，复现时将三份副本分别命名 EPC002.mp3、EPC004.mp3 与 EPC005.mp3。可用 CHROMIUM 指定系统浏览器可执行文件。

```sh
npm ci
npm run preview
npm run render
for n in 2 4 5; do
  id="CIVICS-EPC00$n"
  mkdir -p "review/$id"
  sh encode.sh "$n" "/private/audio/EPC00$n.mp3" "review/$id/$id-v1.0.mp4"
  cp "../../episodes/$id/subtitles-v1.0.srt" "review/$id/"
done
python3 verify.py /private/audio review
```

Remotion 在切卡、标题过渡、字幕变化和读秒时渲染，期间不动的部分由 FFmpeg 按 25 fps 保持画面。`verify.py` 完整解码新片，核对变化帧与原始渲染帧的缩小灰度图、画面底部的字幕区域、轨道数、同步时长、停顿和原声相关性。重跑输出另存为 review 目录下的结果，不改动本次归档的 `verified.json`。编码器差异可能造成文件摘要不同。

# B02 返修后三课首次制片

本次制片仅含 EPC006、EPC009、EPC010。第 7、8 课原片原字幕及 [首轮渲染工程](../B02/) 保留。三课的每个 MP3 都是原 Gemini 的整条返修交付件，影片只用这一条人声，不混配乐。B02 的 v2 表示配音批次，三个新增影片都是各自首次归档的 v1.0。分镜及呈现次序可查 [五课时间表](../../curriculum/B02-v2-coverage.csv)。

`public/art6.png`、`art9.png`、`art10.png` 均用图像生成模型绘制，虚构人物，每张包含四幅独立场景。CSS 按象限取景，不扭曲人物。Remotion 单独排版教学文字与字幕，依次显示三行依据或任务。五秒倒计时从 MP3 解码后的留白位置就近取帧，固定 125 帧。原音留白开始时间分别是 106.987、96.748、95.470 秒。`scenes.json` 每行给出起点秒、绘画序号、栏目、标题、两行要点，可选的末列含表头与三条带出现时间的记录。

## 归档复查

在本目录执行 `python3 audit.py`，只需 Python 3.10 以上标准库，离线核验五课的文件摘要、字幕时间及全文、停顿、分镜、编号、预告、校验值和返修记录的对应关系。它不能代替听辨或教师审定。

`repair.json` 为 AI 复听和原音对比记录。三课分别先听局部再全量复听。把两次交付的 MP3 解码成 24 kHz 单声道 16 位 PCM，按三处补录窗口切开比较。窗口前从开头对齐，窗口后从结尾对齐，记录两个区间的皮尔逊相关系数。编码差异会影响样本值。相关性用来判断改动是否局限于目标窗口，不能据此声称 MP3 或全部样本逐字节相同。窗口使用配音方给出的百分秒定位，留白按原起点和实际样本增量对齐。没有重配、重写或移动交付音频。

## 以授权原音独立重现

使用 Node 24、Chromium、Noto Sans CJK SC、Noto Serif CJK SC、FFmpeg、Python、NumPy。按需设 CHROMIUM 覆盖 /usr/bin/chromium。原音只在授权资料库中保存。使用副本 EPC006.mp3、EPC009.mp3、EPC010.mp3。下列操作均在本目录执行，编码输出在 review 子目录，拒绝覆盖原片。

```sh
npm ci
npm run preview
npm run render
mkdir -p review
for n in 6 9 10; do
  code=$(printf "EPC%03d" "$n")
  id="CIVICS-$code"
  mkdir -p "review/$id"
  sh encode.sh "$n" "/private/audio/$code.mp3" "review/$id/$id-v1.0.mp4"
  cp "../../episodes/$id/subtitles-v1.0.srt" "review/$id/"
done
python3 verify.py /private/audio review
```

可用 `node render.cjs --lesson=10` 单独生成一节课的画面。渲染器只输出发生变化的帧，FFmpeg 按 25 fps 保持静止段。`verify.py` 全程解码新片，检查轨道、时长、声音相关性、留白、字幕顺序、画面与字幕变化帧的缩放灰度误差，将复验数据写入 review 目录。

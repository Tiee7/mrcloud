# B02 分课渲染与独立检查

本目录只包含已通过首轮复听的 007 和 008。两课用原交付的 Gemini TTS 单条 MP3，无配乐。`public/art7.png` 和 `public/art8.png` 由图像生成模型生成。虚构情境采用四格原图，CSS 取景保持比例。人物与照片均为生成内容。表格、教学标题、倒计时和字幕由代码排版。

`scenes.json` 每条记录依次给出切入秒、图像象限、栏目、标题和两行提示。可选末列由表名和三行记录组成，每行标出独立切入秒。第 7 课以父子通话比较“只数次数”和“看持续回应”，第 8 课演示临时分工与求助路径。正文按原声逐行呈现，思考卡仅显示给定条件，不提前显示示例答案。名义时间取最接近的 25 fps 帧，五秒留白固定为 125 帧。

## 离线复核

`python3 audit.py` 只用 Python 3.10 以上标准库。核对两片文件摘要、课号、镜头切换、表格出现顺序、字幕全文及时间码、思考卡与五秒停顿、预告和稿件映射。用途是核对归档，不能替代真人复听或教学评价。

## 从授权素材重现

使用 Node 24、Chromium、Noto Sans CJK SC、Noto Serif CJK SC、FFmpeg、Python 3 和 NumPy。命令在 `civics/remotion/B02` 目录运行。原音另存于授权资料库，在本地输入目录以 EPC007.mp3、EPC008.mp3 命名副本。按需设置 CHROMIUM 覆盖 /usr/bin/chromium。输出另存到 review 文件夹，编码器拒绝覆盖已有影片。

```sh
npm ci
npm run preview
npm run render
mkdir -p review
for n in 7 8; do
  id="CIVICS-EPC00$n"
  mkdir -p "review/$id"
  sh encode.sh "$n" "/private/audio/EPC00$n.mp3" "review/$id/$id-v1.0.mp4"
  cp "../../episodes/$id/subtitles-v1.0.srt" "review/$id/"
done
python3 verify.py /private/audio review
```

`node render.cjs --lesson=8` 可单独重渲染第 8 课。Remotion 在标题渐入、信息逐行出现、读秒和字幕发生变化时渲染各帧，FFmpeg 将静止段按 25 fps 保持。`verify.py` 对新片完整解码，核对单声道音轨、起讫时长、原声相关性、思考停顿、画面与字幕区变化帧的缩放灰度误差。复验结果写入 review 目录，不覆盖本次的 verified.json。

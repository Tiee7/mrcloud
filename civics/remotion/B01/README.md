# 道德与法治 B01 渲染工程

本工程仅包含通过本轮分课审听的 CIVICS-EPC001 和 CIVICS-EPC003。`public/art1.png` 和 `public/art3.png` 是本轮图像生成模型产出的两张四格原图。镜头按分区取景，画面上的文字单独排版。`scenes.json` 保存教学画面与切入时间，`cues1.json`、`cues3.json` 保存按实际音频校对的字幕。五秒独立思考期间不显示答案。无背景音乐。

Remotion 4.0.553 在 Chromium 中生成标题淡入、教学画面切换、逐句字幕和倒计时每个发生变化的帧。`render.cjs` 将无变化的停留区间按 25 fps 记入 FFconcat，FFmpeg 负责封装 H.264 和唯一的 AAC 原声轨。相邻句使用原始 Gemini TTS 连续音轨，无剪切拼字。两课原始 MP3 存放在授权的私有资料目录，仓库不包含原音单独副本。

## 本地复现

依赖 Node 24、Chromium、Noto Sans CJK SC 与 Noto Serif CJK SC、FFmpeg、Python 3 与 NumPy。运行目录为 `civics/remotion/B01`。使用经许可的同版输入文件，将路径替换成私有素材实际位置。输出另存至新的目录，不覆盖现有版本。脚本以 `-n` 拒绝覆盖。

```sh
npm ci
npm run preview
npm run render
mkdir -p review/CIVICS-EPC001 review/CIVICS-EPC003
for n in 1 3; do
  id="CIVICS-EPC00$n"
  sh encode.sh "$n" "/private/audio/EPC00$n.mp3" "review/$id/$id-v1.0.mp4"
  cp "../../episodes/$id/subtitles-v1.0.srt" "review/$id/"
done
python3 verify.py /private/audio review
```

源音文件名按本地副本约定为 EPC001.mp3、EPC003.mp3。若 Chromium 路径不是 /usr/bin/chromium，可设置 CHROMIUM。重新封装的文件摘要可能因工具版本而不同。`verified.json` 记录本次成片的帧数、时长、抽取全部变化帧后与渲染图比较的灰度误差、解码音频的相关性和文件摘要。视频压缩为有损编码，不能用逐字节相等判断源音与成片音轨。审听结果另列在各课目录。

# 云先生课堂 · 历史七下 H02 五课索引

第 6、10 课采用本轮 Gemini v2 交付，新增两个无背景音乐成片。第 7—9 课保留[首次归档](../H02-v1/README.md)，未重编码。五片共 18,871 帧，约 13 分 6 秒。[H01 五片](../H01-v4/README.md)另存原版本。

|课次与播放|版本|片长|片中净留白|解析首帧，从 0 起|
|---|---|---:|---:|---:|
|[第 6 课　隋唐时期的中外文化交流](films/7B06-v2.mp4)|v2，同课人名剪接|02:37.208|5.027 秒|3163|
|[第 7 课　隋唐时期的科技与文化](../H02-v1/films/7B07-v1.mp4)|v1|02:40.167|3.037 秒|3268|
|[第 8 课　北宋的政治](../H02-v1/films/7B08-v1.mp4)|v1|02:42.625|3.028 秒|3218|
|[第 9 课　辽、西夏与北宋并立](../H02-v1/films/7B09-v1.mp4)|v1|02:46.000|5.048 秒|3249|
|[第 10 课　金与南宋对峙](films/7B10-v2.mp4)|v2|02:20.292|5.075 秒|2555|

## 原声与听审

先分段连续通听原始 MP3 全轨，对照[首版独立复听单](https://github.com/Tiee7/learning-mate/blob/e5cdd61d65e84667399b0a141334672f3050a4b2/history/review/H02.md)与[分课备料](https://github.com/Tiee7/learning-mate/blob/e5cdd61d65e84667399b0a141334672f3050a4b2/history/batches/H02.md)。两片导出后，重新从成片完整复听。未新增合成语音或音乐，原交付文件保留。

- 第 6 课的遣隋使、遣唐使合称后现为“学习中国的典章制度和文化”。两处人名的读音已修正，仍可听见轻微接缝。对照同课多个位置，选用解析段“鉴真东渡日本”中的人名替换。原声供体从 145.507 秒开始，按目标长度分别取样，使用 7 毫秒余弦淡化。覆盖区间为 52.109–52.578 秒、108.712–109.152 秒。两处以外的解码采样点完全相同，整轨仍为 3,772,512 个采样点。处理后 WAV 的 SHA-256 为 `44af1a3dae1462ea09cfb8f297ceb96a7f77378205e50af1159d2858f42277ee`。
- 第 10 课“南北对峙”的“北”已听清。郾城与盐城读音可辨，1140 年、绍兴和议与长期分界有区分。使用 v2 原始 MP3，不再剪接。

## 材料与地图

- 第 6 课区分遣隋使和遣唐使的时代、鉴真登陆与到奈良传戒、玄奘口述和辩机编撰。[山东大学](https://sdjs.sdu.edu.cn/info/1004/2190.htm)、[鉴真专名及音读](https://authority.dila.edu.tw/person/search.php?aid=A010883)、[东大寺戒坛资料](https://www.todaiji.or.jp/information/kaidando/)和[唐招提寺建寺资料](https://www.toshodaiji.jp/about.html)分别核对。西行地图补充一处求学地，参见[西安曲江新区的玄奘生平](https://qjxq.xa.gov.cn/zjqj/gyqj/tsqj/5df21c54fd8508098d284dea.html)与[那烂陀遗址位置](https://whc.unesco.org/en/list/1502/maps/)。
- 第 10 课在等距年表上依次揭晓 1115、1125、1127 年。分图核对开封与临安、河南郾城与江苏盐城。先用《宋史·岳飞传》查局部战果，再用和议资料判断长期分界。参见[河南省高级人民法院所载战事](https://www.hncourt.gov.cn/public/detail.php?id=199775)、[陕西地方志](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsz/szdylpdf/201404/P020240923616206405975.pdf#page=182)及[江苏盐城地理位置](https://www.yancheng.gov.cn/col/col45051/index.html)。
- 地图采用 [Natural Earth 公有领域数据](https://www.naturalearthdata.com/about/terms-of-use/) 1:110m land 4.1.0。现代海岸和教学约位只用于方位辨认，不画古疆界、精确航线或宋金战线。位置及时间码见 [geography.mjs](geography.mjs)。以[课程原数据](https://github.com/Tiee7/learning-mate/blob/e5cdd61d65e84667399b0a141334672f3050a4b2/history/land.js)运行 `python3 crop-land.py /path/to/history/land.js` 可重建 coast.json。
- 从本分支原有六张生成插画图版选用 12 个场景，指纹与取材目录见 [assets.mjs](assets.mjs)。标注 AI 情境示意，不把画面作为人物肖像、出土实物、当地建筑或具体战役的图证。动态地图和时间线用坐标、年份和时间码计算。SVG 仅用作已有标识。

## 导出检查

两片均为 1920 × 1080、24 帧每秒 H.264，单声道 AAC 48 kHz。以 −40 dB 检测作答静音。完整解码并逐帧按时间码比对 Remotion 输出，复查 28 组场景和倒计时前后。题面保持到首次揭晓。未取得真人教师签收。

|课号|场景 / 字幕|帧数|片内静音（秒）|与制片输入的波形相关系数|字节|
|---|---:|---:|---:|---:|---:|
|7B06|15 / 60|3773|126.754750–131.781438|0.9998972|10886135|
|7B10|13 / 48|3367|101.379208–106.453958|0.9999326|9405200|

以 320 × 180 灰度图核对每一帧，满量程 255，整帧平均绝对误差最大值低于 0.165，字幕区域低于 0.198。指定私有 Drive 两片的标题、类型、目录、大小和 [SHA-256](SHA256SUMS) 均匹配，旧三片的远端校验和也已核对。

## 复验方法

本目录与 H01-v3、H01-v4、H02-v1 在同一层。归档检查需要这三个目录的 public 图像、Node.js、FFprobe 和本目录 films，无需独立音频或稿件。

```sh
sha256sum -c SHA256SUMS
node check.mjs
(cd ../H02-v1 && node check.mjs)
```

授权原件在仓库外，按课号另存同名 .md 和 .mp3。环境为 Node.js 24、Remotion 4.0.550、Chromium、Noto CJK、Python 3、NumPy 与 FFmpeg 7.1.5。可指定 CHROMIUM_PATH。prepare.py 验证输入指纹，按原稿和实听时间码提取字幕。compare.py 的第二个目录可选，用于核对首版到新版的口播文本差异。

```sh
npm ci
python3 prepare.py "$H02_V2_DIR"
python3 compare.py "$H02_V2_DIR" "$H02_V1_DIR"
node render.mjs
node inspect.mjs
python3 verify.py
```

重建输出位于 output，归档保留在 films。依赖和编码环境可能影响重建文件的二进制指纹。独立音频、原稿和私有链接不随工程提交。

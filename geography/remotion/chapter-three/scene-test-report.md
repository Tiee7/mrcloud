# EPG011–EPG015 Remotion 静态场景测试

- 工程：本仓库 `geography/remotion/chapter-three/`，Remotion 4.0.550。
- 环境：Cloud 工作区；通过已有 `/usr/bin/chromium` 渲染，没有下载或安装额外浏览器。
- 覆盖：五个 composition 均成功打包并渲染 frame 0；PNG 为 1920×1080、RGB。
- 结果：五张静态分镜样张随 EPG011–EPG015 v1.1 文案更新后重新渲染并目视检查；当前 EPG011/EPG015 v1.2 文字版修订尚未同步到样张。海陆和板块标签、相对高差例子与陡崖/鞍部提示均在画布内；西西伯利亚平原位置已在 EPG012 样张更正。
- 局限：这些是无音频静态样张，不是连续动画、配音版或最终成片；EPG011/EPG015 的图像内容目前仍对应 v1.1 脚本。字幕、真实旁白时间、成片全文件解码和关键帧验收等用户交付 Primary 配音后完成。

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

其余 composition ID 为 `EPG012Scene` 至 `EPG015Scene`。渲染依赖使用当前 Cloud 环境已有 Remotion 安装；本仓库只保存工程源代码和预览 PNG，不含 `node_modules`、WAV 或 MP4。

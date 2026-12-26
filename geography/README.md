# 初中地理：湘教版范围与试卷核验

本目录把湘教版 2022 课标修订版七上、七下、八上、八下作为课程范围基线，并登记公开真题与模拟资源。上游 `cn-math-taxonomy` 的 59 条初中地理记录标注为人教版，不能直接当作湘教版清单。

## 文件

- [湘教版四册目录范围](xiangjiao-scope.md)：依国家中小学智慧教育平台目录核对。
- [试卷来源核验](exam-sources.md)：10 个可追踪试卷来源，标明版本标签与可读情况。
- [覆盖查漏表](coverage-audit.csv)：四册目录基线、映射缺口和当前分集核验状态。
- [目录与课标细项清单](curriculum-detail-checklist.csv)：78 个目录项及 79 项 2022 课标检查项（70 项内容要求、6 项学业要求、2 项区域选学约束、1 项课时要求），逐项标明核验边界。
- [知识点 ID→章节→计划视频](episode-map.csv)：59 个源 ID、当前章节映射和计划视频；映射状态不代表知识点已覆盖。
- [第二章37项脚本知识点覆盖](chapter-two-point-coverage.csv)：地球与地球仪、地球运动和太空探索的逐点脚本行映射。
- [配音稿版本与校验清单](episode-draft-manifest.csv)：EPG004–EPG010旁白字数与SHA-256。
- [分集目录映射](episode-chapter-map.csv)：第一章已完成/进行中的分集与第二章配音稿映射。
- [EPG001 v1.2 成片、字幕与验收](episodes/EPG001/brief.md)：已完成渲染和技术验收；人工逐句听审待完成。
- [EPG002 v1.2 成片、字幕与验收](episodes/EPG002/brief.md) 与 [EPG003 v1.2 成片、字幕与验收](episodes/EPG003/brief.md)：原速旁白已对齐；技术解码完成，人工逐句听审待完成。
- 第二章配音稿：[EPG004](episodes/EPG004/brief.md) 地球位置/形状/大小与模型、[EPG005](episodes/EPG005/brief.md) 经纬线、[EPG006](episodes/EPG006/brief.md) 经纬网定位、[EPG009](episodes/EPG009/brief.md) 特殊纬线/半球界线、[EPG007](episodes/EPG007/brief.md) 自转、[EPG010](episodes/EPG010/brief.md) 公转/四季/五带、[EPG008](episodes/EPG008/brief.md) 太空探索。每集含逐行知识点与画面演示；尚未配音/渲染。
- 原 v1.1 草稿分别保存在 EPG002、EPG003 目录的 `*-v1.1-draft.*` 文件中。
- [项目状态](STATE.md) 与 [后续计划](PLAN.md)。

## 版本与覆盖结论

上游 59 条是人教版口径。现有湘教版映射只有 51 条，另有 8 条没有直接映射；未映射不代表教材不覆盖，必须继续按湘教版目录和正文核对。

EPG001–EPG003 v1.2 均已完成成片、字幕时间戳和技术解码验收；人工逐句听审与教材正文逐页核验仍待完成。EPG002 有 35 条字幕，EPG003 有 41 条字幕。第二章 EPG004–EPG010 为原创配音稿，未配音、未渲染；EPG004–EPG008 已从v1.0修订到v1.1。所有脚本均为原创解释，不是教材逐字摘录。EPG003 没有讲等高线、分层设色或基本地形判读，不计入 `cng_j005`。

湖南地区真实考试页面通常不标教材版本。可见的湘教版资源多为月考、期中或期末卷；这批来源可帮助查漏，不能包装成 10 套都已核实的湘教版完整会考模拟卷。逐题覆盖矩阵尚未完成。

## 原始数据来源与历史说明

来源项目：[xiaoyang111222/cn-math-taxonomy](https://github.com/xiaoyang111222/cn-math-taxonomy)，对应提交 `a95ffbaf2f6f53c134a86563e097503ab26d60cc`。上游 README 标注 CC BY-NC 4.0。当前公开文件树不包含上游知识点原文副本；旧提交 `db920f54562a515ba8023ce2e7f4a51f733d7caa` 仍在 Git 历史中，本次没有改写历史。

# 初中地理：湘教版范围与试卷核验

本目录把湘教版 2022 课标修订版七上、七下、八上、八下作为课程范围基线，并登记公开真题与模拟资源。上游 `cn-math-taxonomy` 的 59 条初中地理记录标注为人教版，不能直接当作湘教版清单。

## 文件

- [湘教版四册目录范围](xiangjiao-scope.md)：依国家中小学智慧教育平台目录核对。
- [四册统一讲稿](ALL-NARRATION.md)：按 78 个目录项组织的现行讲解稿，段落编号可用于精确定位。
- [统一覆盖表](ALL-NARRATION-coverage.csv)：映射 78 个目录项、79 个课标项、第二章37项、第三章62项及七上49项、七下89项、八上80项、八下93项细查知识点到讲稿段落；含上游源 ID 和课标 ID。
- [试卷来源核验](exam-sources.md)：10 个可追踪试卷来源，标明版本标签与可读情况。
- [覆盖查漏表](coverage-audit.csv)：四册目录基线、映射缺口和当前分集核验状态。
- [目录与课标细项清单](curriculum-detail-checklist.csv)：78 个目录项及 79 项 2022 课标检查项（70 项内容要求、6 项学业要求、2 项区域选学约束、1 项课时要求），逐项标明核验边界。
- [知识点 ID→章节→计划视频](episode-map.csv)：59 个源 ID、当前章节映射和计划视频；映射状态不代表知识点已覆盖。
- [第二章37项脚本与成片覆盖](chapter-two-point-coverage.csv)：地球与地球仪、地球运动和太空探索的逐点脚本行及实际画面时间。
- [第三章点位映射与分集顺序](chapter-three-plan.md)：以源 ID、课标项和分集顺序建立点位映射；不复制上游知识点原文。
- [第三章点位覆盖表](chapter-three-point-coverage.csv)：62 项知识点到 EPG011–EPG015 当前旁白版本行的对应；真实视频时间等配音后回填。
- [第三章事实与易错点核对](chapter-three-fact-review-v1.2.md)：五集事实检查、常见混淆和来源边界。
- [Remotion 静态场景测试报告](remotion/chapter-three/scene-test-report.md)：五集 1920×1080 无声样张与工程测试结果。
- [EPG011–EPG015 配音稿与分镜](episodes/EPG011/brief.md)、[EPG012](episodes/EPG012/brief.md)、[EPG013](episodes/EPG013/brief.md)、[EPG014](episodes/EPG014/brief.md)、[EPG015](episodes/EPG015/brief.md)：EPG011/EPG015 v1.2、EPG012–EPG014 v1.1 的配音稿、分镜与范围说明。
- [配音稿版本与校验清单](episode-draft-manifest.csv)：EPG004–EPG010既有稿及 EPG011/EPG015 v1.2、EPG012–EPG014 v1.1 旁白字数与 SHA-256。
- [第三章 v1.2 校验和](CONTENT-SHA256.txt)：旁白、单集点表、章级表、统一讲稿、统一覆盖表和目录/课标清单的 SHA-256。
- [分集目录映射](episode-chapter-map.csv)：第一章成片与第二章已制作分集的目录/状态映射。
- [EPG001 v1.2 成片、字幕与验收](episodes/EPG001/brief.md)：已完成渲染和技术验收；人工逐句听审待完成。
- [EPG002 v1.2 成片、字幕与验收](episodes/EPG002/brief.md) 与 [EPG003 v1.2 成片、字幕与验收](episodes/EPG003/brief.md)：原速旁白已对齐；技术解码完成，人工逐句听审待完成。
- 第二章按课程顺序：[EPG004](episodes/EPG004/brief.md) → [EPG005](episodes/EPG005/brief.md) → [EPG009](episodes/EPG009/brief.md) → [EPG006](episodes/EPG006/brief.md) → [EPG007](episodes/EPG007/brief.md) → [EPG010](episodes/EPG010/brief.md) → [EPG008](episodes/EPG008/brief.md)。七集均复用既有配音，成片、字幕和逐点时间已完成；人工逐句听审待完成。
- 原 v1.1 草稿分别保存在 EPG002、EPG003 目录的 `*-v1.1-draft.*` 文件中。
- [项目状态](STATE.md) 与 [后续计划](PLAN.md)。

## 版本与覆盖结论

七年级上册第四至第六章已增加49条逐点索引；七年级下册认识大洲、地区、国家三章已增加89条逐点索引。亚洲、非洲、美洲、东南亚、南亚、西亚、欧洲西部、极地和七个国家案例均映射到具体讲解段落。修复了统一讲稿生成器的编号误用，EPG011–EPG015不再覆盖同编号的目录项。八上已补入黑河—腾冲线、三级阶梯海拔与分界山脉、秦岭—淮河的1月0°C与年降水800毫米线等易漏点；八下补充四大区域、东北、港澳、湾区、长江经济带、北京、台湾、新疆、贵州、黄土高原和家乡实践细点。教材正文逐页与考试题面仍待核。

上游 59 条是人教版口径。现有湘教版映射只有 51 条，另有 8 条没有直接映射；未映射不代表教材不覆盖，必须继续按湘教版目录和正文核对。

EPG001–EPG003 v1.2 成片和第二章 EPG004/EPG005/EPG009/EPG006/EPG007/EPG010/EPG008 成片均已复用既有音频完成渲染、字幕对齐和逐点画面时间回填；人工逐句听审与教材正文逐页核验仍待完成。EPG004–EPG008为v1.2、EPG009–EPG010为v1.1配音稿。第二章37项记录脚本点位及成片时间，不证明教材正文或考试题面全部覆盖。EPG003 没有讲等高线、分层设色或基本地形判读，不计入 `cng_j005`。EPG011/EPG015 v1.2、EPG012–EPG014 v1.1 有62项脚本点映射。静态样张仍为 v1.1；本次未生成音频或成片。

湖南地区真实考试页面通常不标教材版本。10 个来源中有 5 套真实考试、5 套模拟/复习卷；模拟卷只有 2 套标题明确标注湘教版。2024 湖南卷有完整 PDF，其他来源主要是题面预览、图片或站点附件。逐题覆盖矩阵尚未完成，来源数量不能替代全卷核读。

## 原始数据来源与历史说明

来源项目：[xiaoyang111222/cn-math-taxonomy](https://github.com/xiaoyang111222/cn-math-taxonomy)，对应提交 `a95ffbaf2f6f53c134a86563e097503ab26d60cc`。上游 README 标注 CC BY-NC 4.0。当前公开文件树不包含上游知识点原文副本；旧提交 `db920f54562a515ba8023ce2e7f4a51f733d7caa` 仍在 Git 历史中，本次没有改写历史。

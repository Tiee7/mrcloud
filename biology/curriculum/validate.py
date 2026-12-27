"""以 UTF-8 读取第一阶段交付物。只读检查，Python 3.9+，无需网络。"""
import csv
import re
from collections import defaultdict
from graphlib import TopologicalSorter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def check(condition, detail):
    if not condition:
        raise ValueError(detail)


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def table(name, key):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    result = {r[key]: r for r in rows}
    check(len(rows) == len(result) and all(result), f"{name} 主键重复或缺失")
    check(all(None not in r and None not in r.values() for r in rows), name)
    return result


def md(text, prefix):
    for line in text.splitlines():
        if line.startswith("| " + prefix):
            yield [s.strip() for s in line.strip("|").split("|")]


def episode(i):
    return f"EPB{i:03}"


def main():
    cov = table("COVERAGE.csv", "知识点ID")
    req = table("REQUIREMENTS.csv", "定位")
    maps = read("KNOWLEDGE-MAP.md")
    idx = read("COURSE-INDEX.md")
    full = read("../ALL-NARRATION.md")
    # 独立于覆盖表的条目清单。章节次位概念数、分主题学业条数、基本目录序号。
    sizes = [(5, 3), (2, 5, 4, 3), (6, 2), (6, 3, 5),
             (5, 2, 3, 3, 8), (6, 4), (2, 6), (2, 3)]
    content = {f"{i}.{j}.{k}" for i, groups in enumerate(sizes, 1)
               for j, n in enumerate(groups, 1) for k in range(1, n + 1)}
    academic = {f"Y{i}{j}" for i, n in enumerate((6, 4, 4, 4, 11, 5, 5), 1)
                for j in range(1, n + 1)}
    experiments = {f"X{i}" for i in range(1, 57)}
    practice = {"9.1", "9.2", "9.3"}
    schema = {"内容条目": content, "学业要求": academic,
              "实验目录": experiments, "跨学科实践": practice}
    check(set(req) == set.union(*schema.values()), "来源清单与课标或实验目录不符")
    check(set(cov) == {f"KB{i:03}" for i in range(1, 258)}, "知识点编号不完整")
    chapters = re.findall(r"^## 第 (\d+) 章　(.+)$", full, re.M)
    check([int(n) for n, _ in chapters] == list(range(1, 11)), "章号错误")
    for doc in (idx, maps):
        check(re.findall(r"^## 第 (\d+) 章　(.+)$", doc, re.M) == chapters, "章节不一致")
    parts = re.split(r"^### (EPB\d{3})　(.+)$", full, flags=re.M)
    titles, body, counts = {}, {}, {}
    expected = [episode(i) for i in range(1, 51)]
    check(parts[1::3] == expected, "集号不连续")
    for k in range(1, len(parts), 3):
        ep, title, text = parts[k:k + 3]
        titles[ep] = title
        paras = re.findall(r"^\*\*(EPB\d{3}-P\d{2})\*\*\n\n([^\n]+)$", text, re.M)
        check([p for p, _ in paras] == [f"{ep}-P{j:02}" for j in range(1, 5)], ep)
        count = 0
        for p, t in paras:
            check(not re.search("占位|待写|待补|TODO|TBD|略去|待录|示例文本", t, re.I), p)
            length = len(re.findall("[一-龥]", t))
            check(length >= 60 and t.endswith(("。", "？", "！")), p)
            count += length
            body[p] = t
        # 修订稿保留短课原文。低于原篇幅目标时列出课号，供试读时核对。
        check(400 <= count <= 950, f"{ep} 篇幅 {count}")
        counts[ep] = count
    check(len(set(body.values())) == len(body), "整段重复")
    anchors = re.findall(r'<a id="([^"]+)"></a>', full)
    check(len(set(anchors)) == len(anchors) and set(anchors) == set(titles) | set(body),
          "正文锚点不全或重复")
    graph, episodes, by_book, by_req = {}, defaultdict(list), defaultdict(set), defaultdict(list)
    for kp, r in cov.items():
        ep, p = r["集号"], r["段落ID"]
        check(ep in titles and p in body and p.startswith(ep+"-"), (kp, p))
        check(r["核对目标"] and r["教材定位"] and r["自检状态"] and not r["成片时间码"], kp)
        graph[kp] = set(r["先修ID"].split())
        check(graph[kp] <= cov.keys() and all(cov[a]["段落ID"] < p for a in graph[kp]), kp)
        episodes[ep].append(kp)
        for book in r["教材定位"].split():
            by_book[book].add(ep)
        check(any(r[col] for col in schema), kp + " 缺少出处")
        for col, legal in schema.items():
            for ref in r[col].split():
                check(ref in legal, (kp, col, ref))
                by_req[ref].append((kp, p))
    list(TopologicalSorter(graph).static_order())
    check({r["段落ID"] for r in cov.values()} == body.keys(), "有未标引段落")
    for ref, r in req.items():
        pairs = by_req[ref]
        check(pairs and r["证据边界"] and r["印刷页"] and r["核对焦点"], ref)
        check(r["知识点ID"].split() == [a for a, _ in pairs] and
              r["段落ID"].split() == [b for _, b in pairs], "出处反查失配 " + ref)
    # 关键词用来发现段落错位，不能判断科学结论是否成立。
    cues = """草履虫 细胞膜 叶绿体 线粒体 遗传信息 分化 器官 系统
    脊索动物门 最基本 水绵 孢子 蚯蚓 肺 蝗虫 活细胞 成形 芽 青霉素 朱鹮 迁地 凤眼蓝
    温度 分布 分解者 食物网 能量 生物圈 调节 污水
    胚根 氧气 伸长区 芽轴 受精卵 嫁接 导管 筛管 水循环 叶绿体 二氧化碳 密植 氧气 固定
    维生素 消化腺 绒毛 能量 生鱼 心室 肺静脉 气管 气压 扩散 输尿管 重吸收 汗腺 脊髓 反射弧 关节 耳蜗 胰岛素 性激素 身高 月经
    抗体 血吸虫 传播 易感 疫苗 快速检测 癌症 吸毒 处方 按压
    受精卵 无性 遗传物质 精子 性染色体 供水 突变 转基因 原始海洋 化石 自然选择 陆生 古猿
    模型 栽培 乳酸""".split()
    order = sorted(content | practice)
    check(len(order) == len(cues), "关键词数量")
    for ref, cue in zip(order, cues):
        check(any(cue in body[p] for _, p in by_req[ref]), (ref, cue))
    seen = []
    for label, pre, link in md(maps, "KB"):
        kp, name = label.split(maxsplit=1)
        seen.append(kp)
        check(name == cov[kp]["核对目标"] and pre == (cov[kp]["先修ID"] or "—")
              and link.endswith("#"+cov[kp]["段落ID"]+")"), kp + " 地图不符")
    check(seen == list(cov), "地图顺序或内容不符")
    listed = []
    for label, pres, points, books, n in md(idx, "[EPB"):
        ep = label[1:7]
        listed.append(ep)
        deps = {cov[k]["集号"] for a in episodes[ep] for k in graph[a]} - {ep}
        check(label.endswith("#"+ep+") "+titles[ep]) and int(n) == counts[ep], ep)
        check(points.split() == episodes[ep] and pres == (" ".join(sorted(deps)) or "—"), ep)
        check(set(books.split()) == {b for b in by_book if ep in by_book[b]}, ep)
    check(listed == expected, "课程索引缺集或重复")
    book_rows = [r for v in ("七上", "七下", "八上", "八下") for r in md(idx, v)]
    check(len(book_rows) == len(by_book) == 64 and
          {r[0] for r in book_rows} == by_book.keys(), "教材反查缺项")
    for loc, _, _, links in book_rows:
        check(re.findall(r"#(EPB\d{3})", links) == sorted(by_book[loc]), loc)
    for path in [ROOT/"README.md", ROOT/"ALL-NARRATION.md", *HERE.glob("*.md")]:
        for url in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
            if "://" in url:
                continue
            name, _, anchor = url.partition("#")
            dest = path.parent / name if name else path
            check(dest.is_file(), (path, url))
            if anchor:
                check(f'id="{anchor}"' in dest.read_text(encoding="utf-8"), url)
    summary = read("../README.md")
    for value in (f"{sum(counts.values()):,}", f"{min(counts.values())}–{max(counts.values())}",
                  f"{len(cov)} 个知识点", f"{len(body)} 个可引用段落"):
        check(value in summary, "审阅入口数字过期 " + value)
    check(len({loc[:5] for loc in by_book}) == 22, "教材章节总数")
    short = [f"{ep}（{n} 字）" for ep, n in counts.items() if n < 500]
    if short:
        print("不足 500 字，试读时核对时长：" + "、".join(short))
    print(f"通过 | {len(chapters)} 章 · {len(episodes)} 集 · {len(body)} 段 · {len(cov)} 个知识点")
    print(f"汉字 {sum(counts.values())}，单集 {min(counts.values())}–{max(counts.values())}")
    print(f"先修边 {sum(map(len, graph.values()))}，无环，索引、段落、教材、来源双向一致")
    print("课标 88 个次位概念 + 3 类实践，39 条学业要求，实验目录 56 项，教材定位 64 处")


if __name__ == "__main__":
    main()

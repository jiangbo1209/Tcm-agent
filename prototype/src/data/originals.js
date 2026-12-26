// 编辑页左侧「原文」mock：模拟 PDF 抽取到的正文片段。
// 真实系统中由 object storage 的 PDF 预览或 OCR 文本提供。

import { protocolOriginal } from "./protocolMock";

import literature from "./literature.json";
import { CASE_GROUPS, LIT_GROUPS } from "../constants/dorFields";

const pdfFiles = import.meta.glob("../../../requirements/不同研究类型文献/*.pdf", {
  eager: true,
  query: "?url",
  import: "default",
});

const studyFields = [...LIT_GROUPS.slice(1), ...CASE_GROUPS].flatMap(group => group.fields);
export const ORIGINALS = {
  ...Object.fromEntries(literature.map(({ id, kind, citation, source, summary, values, file }) => [
    id, {
      kind: { lit: "文献", case: "病案", protocol: "方案" }[kind],
      pdf: pdfFiles[`../../../requirements/不同研究类型文献/${file}`],
      source,
      title: citation?.lit_1 || values.lit_1,
      body: [
        "研究要点（据原文整理，待复核）",
        summary,
        "",
        ...studyFields.filter(f => values[f.key]).map(f => f.label + "：" + values[f.key]),
        "",
        "来源文件：" + file,
      ].join("\n"),
    },
  ])),
  "LIT-001": {
    kind: "文献",
    source: "CNKI · 中医杂志 2022",
    title: "补肾填精方联合常规西药治疗卵巢储备功能减退不孕症的多中心随机对照研究",
    body: `摘要
目的：观察补肾填精方联合常规西药治疗卵巢储备功能减退（DOR）不孕症的临床疗效。
方法：采用多中心随机对照设计，纳入 2020 年 1 月至 2021 年 12 月就诊的 DOR 不孕症患者 128 例，随机分为治疗组与对照组各 64 例。对照组给予雌二醇/地屈孕酮周期治疗，治疗组在此基础上加用补肾填精方（熟地黄 20g、菟丝子 15g、山茱萸 12g、枸杞子 12g、当归 10g、白芍 10g），每日 1 剂，水煎分早晚温服，连续 3 个月经周期。
结果：治疗后治疗组 AMH 由 (0.72±0.21) ng/mL 升至 (1.05±0.28) ng/mL，FSH 由 (13.6±3.2) IU/L 降至 (9.8±2.6) IU/L，AFC 由 (4.6±1.5) 个增至 (6.3±1.8) 个；对照组分别为 (0.81±0.24)、(11.9±3.0)、(5.2±1.6)，组间差异有统计学意义（P<0.05）。
妊娠结局：治疗组临床妊娠率 34.4%（22/64），活产率 28.1%（18/64）；对照组临床妊娠率 18.8%（12/64），活产率 14.1%（9/64）。
安全性：两组肝肾功能、血常规未见明显异常，治疗组 2 例出现轻度胃肠道不适，未停药。
结论：补肾填精方联合常规西药可改善 DOR 患者卵巢储备功能并提高妊娠率，安全性良好。
关键词：卵巢储备功能减退；不孕症；补肾填精方；随机对照试验`,
  },
  "LIT-002": {
    kind: "文献",
    source: "万方 · 针刺研究 2021",
    title: "电针联合脱氢表雄酮预处理对 DOR 患者卵巢反应性的影响：一项队列研究",
    body: `摘要
目的：探讨电针联合脱氢表雄酮（DHEA）预处理对卵巢储备功能减退患者 IVF-ET 卵巢反应性的影响。
方法：前瞻性队列研究，纳入 2019—2021 年行 IVF-ET 的 DOR 患者 156 例。暴露组 82 例采用电针（关元、气海、三阴交、子宫、肾俞，每周 2 次，共 8 周）联合 DHEA 25mg bid 预处理；对照组 74 例仅给予 DHEA。比较两组获卵数、MII 卵数、优质胚胎率及妊娠结局。
结果：暴露组获卵数 (5.8±2.1) 个，高于对照组 (4.3±1.9) 个（P<0.05）；MII 卵数分别为 (4.6±1.8) 与 (3.4±1.5)；优质胚胎率 41.2% vs 29.7%。
妊娠结局：暴露组临床妊娠率 36.6%（30/82），持续妊娠率 28.0%（23/82），活产率 25.6%（21/82）；对照组分别为 24.3%（18/74）、18.9%（14/74）、16.2%（12/74）。
结论：电针联合 DHEA 预处理可改善 DOR 患者卵巢反应性，提高获卵数与妊娠率。
关键词：电针；脱氢表雄酮；卵巢储备功能减退；IVF-ET；队列研究`,
  },
  "LIT-003": {
    kind: "文献",
    source: "维普 · 中国针灸 2023",
    title: "苍附导痰汤加减联合穴位埋线治疗痰湿型卵巢储备功能减退不孕症的病例对照研究",
    body: `摘要
目的：观察苍附导痰汤加减联合穴位埋线治疗痰湿型 DOR 不孕症的疗效。
方法：病例对照研究，纳入痰湿型 DOR 不孕症患者 96 例，观察组 48 例予苍附导痰汤加减（苍术 12g、香附 12g、陈皮 9g、茯苓 15g、半夏 9g、胆南星 6g、枳壳 9g、甘草 6g）联合穴位埋线（中脘、天枢、丰隆、三阴交、足三里，每 2 周 1 次）；对照组 48 例予二甲双胍及生活方式干预。疗程 12 周。
结果：观察组中医证候积分由 (18.6±4.2) 降至 (7.3±2.8)，对照组由 (17.9±4.5) 降至 (11.2±3.6)；观察组 BMI、月经周期改善优于对照组（P<0.05）。
妊娠结局：观察组临床妊娠率 31.3%（15/48），活产率 22.9%（11/48）；对照组 18.8%（9/48）、12.5%（6/48）。
安全性：两组均未见严重不良事件。
关键词：苍附导痰汤；穴位埋线；痰湿证；卵巢储备功能减退`,
  },
  "LIT-004": {
    kind: "文献",
    source: "CNKI · 中华中医药杂志 2020",
    title: "卵巢储备功能减退不孕症中医证型分布规律的横断面研究",
    body: `摘要
目的：调查 DOR 不孕症患者中医证型分布规律及其与卵巢储备指标的相关性。
方法：横断面研究，连续纳入 2020 年 3—12 月就诊的 DOR 不孕症患者 216 例，采集四诊资料并辨证分型，同时检测 AMH、FSH、AFC。
结果：证型分布为肾虚证 42.1%、肝肾阴虚证 18.5%、脾肾阳虚证 11.6%、肝郁气滞证 10.2%、血瘀证 8.3%、痰湿证 5.1%、复合证型 4.2%。肾虚证患者 AMH 最低 (0.58±0.19) ng/mL，FSH 最高 (15.2±4.1) IU/L；肝郁气滞证患者 FSH (11.4±3.6) IU/L 相对较低。
结论：DOR 不孕症以肾虚证为主，证型分布与卵巢储备指标存在一定相关性。
关键词：卵巢储备功能减退；中医证型；横断面研究；AMH`,
  },
  "LIT-005": {
    kind: "文献",
    source: "PubMed · Front Endocrinol 2024",
    title: "中医药治疗卵巢储备功能减退的系统评价与 Meta 分析",
    body: `Abstract
Objective: To evaluate the efficacy and safety of traditional Chinese medicine (TCM) for diminished ovarian reserve (DOR).
Methods: We searched CNKI, Wanfang, PubMed and Embase from inception to December 2023. Randomized controlled trials comparing TCM with conventional therapy were included. AMSTAR 2 was used to assess methodological quality.
Results: 32 RCTs involving 2,486 participants were included. TCM significantly increased AMH (MD 0.28 ng/mL, 95% CI 0.19–0.37), reduced FSH (MD −3.42 IU/L, 95% CI −4.61 to −2.23), and increased AFC (MD 1.26, 95% CI 0.84–1.68). Clinical pregnancy rate (RR 1.62, 95% CI 1.38–1.90) and live birth rate (RR 1.55, 95% CI 1.27–1.89) were improved.
Safety: Adverse events were mild and comparable between groups.
Conclusion: TCM may improve ovarian reserve and pregnancy outcomes in DOR, but evidence quality is moderate to low due to heterogeneity and risk of bias.
Keywords: diminished ovarian reserve; traditional Chinese medicine; meta-analysis`,
  },
  "LIT-006": {
    kind: "文献",
    source: "CNKI · 生殖医学杂志 2023",
    title: "坤泰胶囊联合微刺激方案在卵巢储备功能减退患者 IVF-ET 中的疗效：准实验研究",
    body: `摘要
目的：评价坤泰胶囊联合微刺激方案在 DOR 患者 IVF-ET 中的应用价值。
方法：准实验研究，纳入 2021—2023 年接受 IVF-ET 的 DOR 患者 142 例。观察组 71 例采用坤泰胶囊（每次 4 粒，每日 3 次）联合微刺激方案（来曲唑 2.5mg/d×5d + 小剂量 Gn）；对照组 71 例采用常规微刺激方案。比较促排卵指标与妊娠结局。
结果：观察组 Gn 用量 (1,120±260) IU，少于对照组 (1,380±310) IU；Gn 天数 (8.2±1.6) d vs (9.1±1.8) d；获卵数 (4.9±1.9) 个 vs (3.8±1.7) 个；优质胚胎率 38.0% vs 27.6%。
妊娠结局：观察组临床妊娠率 35.2%（25/71），活产率 26.8%（19/71）；对照组 21.1%（15/71）、15.5%（11/71）。
安全性：两组均无卵巢过度刺激综合征发生。
关键词：坤泰胶囊；微刺激；卵巢储备功能减退；IVF-ET`,
  },

  "CASE-001": {
    kind: "病案",
    source: "门诊病历 · 2024-03-12",
    title: "病案 CASE-001 · 34 岁 · 原发性不孕 3 年",
    body: `主诉：未避孕未孕 3 年。
现病史：患者 3 年前结婚，婚后未避孕未孕。月经周期 25—28 天，经量偏少，色暗，伴腰酸、畏寒。近半年自觉潮热盗汗、眠差。
既往史：否认盆腔手术史及放化疗史。否认家族性卵巢早衰史。
月经史：13 岁初潮，周期 25—28 天，经期 4 天。
辅助检查：
  2024-02-20（周期第 3 天）：AMH 0.68 ng/mL，FSH 13.2 IU/L，LH 5.1 IU/L，E2 42 pg/mL，AFC 4 个（双侧）。
  超声：子宫前位，大小正常，双附件未见明显异常。
中医四诊：面色少华，腰膝酸软，畏寒肢冷，舌淡苔白，脉沉细。
中医诊断：不孕症（肾虚证）。
西医诊断：卵巢储备功能减退；原发性不孕。
治则治法：补肾填精，温养冲任。
方药：熟地黄 20g、菟丝子 15g、山茱萸 12g、枸杞子 12g、当归 10g、白芍 10g、淫羊藿 10g、紫河车 6g（冲服）。每日 1 剂，水煎分早晚温服。
针灸：关元、气海、三阴交、肾俞、子宫，每周 2 次。
复诊：服药 3 个月后月经量增多，腰酸畏寒减轻；复查 AMH 0.86 ng/mL，FSH 11.4 IU/L，AFC 5 个。后续继续调理并指导同房。`,
  },
  "CASE-002": {
    kind: "病案",
    source: "门诊病历 · 2024-04-08",
    title: "病案 CASE-002 · 38 岁 · 继发性不孕 2 年",
    body: `主诉：继发性不孕 2 年。
现病史：G1P0，2019 年人工流产后未再妊娠。月经周期 26—30 天，经量中等，色红，夹血块，经前乳房胀痛、烦躁易怒。
既往史：2019 年人工流产 1 次。否认卵巢手术史。
辅助检查：
  2024-03-18（周期第 2 天）：AMH 0.42 ng/mL，FSH 16.8 IU/L，LH 7.2 IU/L，E2 38 pg/mL，AFC 2 个。
  超声：双侧卵巢体积偏小，窦卵泡数减少。
中医四诊：舌红少苔，脉细数；五心烦热，口干，腰膝酸软。
中医诊断：不孕症（肝肾阴虚证）。
西医诊断：卵巢储备功能减退；继发性不孕。
治则治法：滋补肝肾，养阴清热。
方药：左归丸加减——熟地黄 24g、山药 12g、山茱萸 12g、枸杞子 12g、菟丝子 12g、鹿角胶 6g（烊化）、龟甲胶 6g（烊化）、知母 9g、黄柏 6g。
西医方案：微刺激方案（来曲唑 2.5mg/d×5d + HMG 150IU 隔日），拟行 IVF-ET。
复诊：调理 2 个月后潮热减轻，FSH 降至 14.2 IU/L；进入 IVF 周期，获卵 3 枚，形成优质胚胎 1 枚，移植后未妊娠，建议继续中药调理。`,
  },
  "CASE-003": {
    kind: "病案",
    source: "门诊病历 · 2024-05-20",
    title: "病案 CASE-003 · 31 岁 · 原发性不孕 1 年半",
    body: `主诉：未避孕未孕 1 年半。
现病史：月经周期 28—35 天，经行小腹胀痛，经前情绪抑郁，善太息。平素工作压力大，眠浅多梦。
辅助检查：
  2024-04-28（周期第 4 天）：AMH 0.86 ng/mL，FSH 11.4 IU/L，LH 6.8 IU/L，E2 55 pg/mL，AFC 5 个。
中医四诊：舌淡红、苔薄白，脉弦细。
中医诊断：不孕症（肝郁气滞证）。
西医诊断：卵巢储备功能减退；原发性不孕。
治则治法：疏肝理气，养血调经。
方药：逍遥散合归肾丸加减——柴胡 9g、当归 12g、白芍 15g、白术 12g、茯苓 15g、熟地黄 15g、菟丝子 15g、枸杞子 12g、香附 9g、合欢皮 12g。
针灸：太冲、期门、三阴交、关元、足三里，每周 2 次。
西医：自然周期监测排卵，指导同房。
复诊：2 个月后情绪改善，月经周期规律（29—31 天）；监测见优势卵泡 18mm，指导同房后未孕，继续调理。`,
  },
  "CASE-004": {
    kind: "病案",
    source: "门诊病历 · 2024-06-11",
    title: "病案 CASE-004 · 40 岁 · 继发性不孕 4 年",
    body: `主诉：继发性不孕 4 年。
现病史：G2P1，2015 年顺产一女，2018 年起备孕二胎未孕。月经周期 23—26 天，经量少，色淡，畏寒肢冷，腰膝冷痛，夜尿 2—3 次。
既往史：2016 年卵巢囊肿剥除术。
辅助检查：
  2024-05-22（周期第 3 天）：AMH 0.35 ng/mL，FSH 18.2 IU/L，LH 8.4 IU/L，E2 30 pg/mL，AFC 2 个。
中医四诊：舌淡胖、有齿痕，苔白滑，脉沉迟。
中医诊断：不孕症（脾肾阳虚证）。
西医诊断：卵巢储备功能减退；继发性不孕。
治则治法：温补脾肾，养血填精。
方药：右归丸合理中汤加减——熟附子 6g（先煎）、肉桂 3g（后下）、熟地黄 15g、山药 15g、山茱萸 12g、枸杞子 12g、菟丝子 15g、党参 15g、白术 12g、干姜 6g。
西医方案：黄体期促排方案，取卵后全胚冷冻。
复诊：调理 3 个月后畏寒改善，FSH 16.0 IU/L；黄体期促排获卵 2 枚，冷冻 1 枚胚胎；拟择期冻胚移植。`,
  },
  "CASE-005": {
    kind: "病案",
    source: "门诊病历 · 2024-07-02",
    title: "病案 CASE-005 · 36 岁 · 原发性不孕 2 年",
    body: `主诉：未避孕未孕 2 年。
现病史：月经周期 26—29 天，经量中等，色暗夹块，经行腹痛（VAS 6 分），痛处固定拒按。
辅助检查：
  2024-06-15（周期第 3 天）：AMH 0.55 ng/mL，FSH 14.6 IU/L，LH 6.2 IU/L，E2 45 pg/mL，AFC 3 个。
  凝血功能：D-二聚体轻度升高。
中医四诊：舌暗有瘀斑，脉涩。
中医诊断：不孕症（肾虚血瘀证）。
西医诊断：卵巢储备功能减退；原发性不孕。
治则治法：补肾活血，化瘀调经。
方药：归肾丸合桃红四物汤加减——熟地黄 15g、山药 12g、山茱萸 12g、菟丝子 15g、桃仁 9g、红花 6g、当归 12g、川芎 9g、赤芍 12g、丹参 15g。
针灸：血海、膈俞、三阴交、关元、子宫，每周 2 次。
西医方案：拮抗剂方案促排。
复诊：2 个月后痛经减轻（VAS 3 分），复查 AFC 4 个；拮抗剂方案获卵 2 枚，未形成可移植胚胎。`,
  },
  "CASE-006": {
    kind: "病案",
    source: "门诊病历 · 2024-08-19",
    title: "病案 CASE-006 · 29 岁 · 原发性不孕 1 年",
    body: `主诉：未避孕未孕 1 年。
现病史：月经周期 30—40 天，经量少，形体偏胖（BMI 27.4），平素痰多、胸闷、嗜睡，白带量多。
辅助检查：
  2024-07-30（周期第 4 天）：AMH 0.92 ng/mL，FSH 10.8 IU/L，LH 9.6 IU/L，E2 62 pg/mL，AFC 6 个。
  超声：双侧卵巢多囊样改变不明显，盆腔少量积液。
中医四诊：舌淡胖、苔白腻，脉滑。
中医诊断：不孕症（痰湿证）。
西医诊断：卵巢储备功能减退；原发性不孕。
治则治法：健脾化痰，理气调经。
方药：苍附导痰汤加减——苍术 12g、香附 12g、陈皮 9g、茯苓 15g、半夏 9g、胆南星 6g、枳壳 9g、神曲 12g、甘草 6g。
西医方案：来曲唑 2.5mg qd×5 天促排，监测卵泡。
复诊：2 个月经周期后体重下降 2.5kg，月经周期 32 天；监测见优势卵泡 20mm，指导同房后未孕，继续调理。`,
  },
};

/**
 * 取原文：优先精确匹配 ORIGINALS；缺失时用已抽取字段拼一段可读原文（原型演示用）。
 */
export function resolveOriginal(doc) {
  if (!doc) return null;
  if (ORIGINALS[doc.id]) return ORIGINALS[doc.id];
  const v = doc.values || {};
  if (doc.kind === "protocol") {
    const original = protocolOriginal(doc);
    return {
      kind: "方案",
      source: original.source || "方案库 · 原文摘录",
      title: original.title,
      body: original.body,
    };
  }
  if (doc.kind === "lit") {
    const title = v.lit_1 || doc.name || doc.id;
    return {
      kind: "文献",
      source: "本地抽取原文（原型生成）",
      title,
      body:
        `摘要\n` +
        `目的：观察${v.lit_19 || "中药"}治疗卵巢储备功能减退（DOR）不孕症的临床疗效。\n` +
        `方法：纳入 DOR 不孕症患者，给予${v.lit_19 || "相应干预"}，疗程按原文执行。\n` +
        `结果：基线 AMH ${v.lit_33 || "—"}；临床妊娠率 ${v.lit_45 || "—"}，活产率 ${v.lit_48 || "—"}。\n` +
        `结论：${v.lit_19 || "该方案"}可改善卵巢储备功能与妊娠结局。\n` +
        `关键词：卵巢储备功能减退；${v.lit_15 || "中医证型"}；${v.lit_18 || "干预"}`,
    };
  }
  return {
    kind: "病案",
    source: "本地抽取原文（原型生成）",
    title: `病案 ${doc.id}`,
    body:
      `刻下症：${v.present_symptoms || "—"}。\n` +
      `月经情况：${v.menstruation || "—"}。\n` +
      `不孕情况：${v.infertility || "—"}。\n` +
      `生化检查：${v.lab_tests || "—"}。\n` +
      `超声检查：${v.ultrasound || "—"}。\n` +
      `中医证候诊断：${v.tcm_diagnosis || "—"}。\n` +
      `西医病名诊断：${v.western_diagnosis || "—"}。\n` +
      `治法：${v.treatment_principle || "—"}。\n` +
      `方剂：${v.prescription || "—"}。\n` +
      `西药：${v.western_medicine || "—"}。\n` +
      `疗效评价：${v.efficacy || "—"}。\n` +
      `复诊情况：${v.followup || "—"}。`,
  };
}

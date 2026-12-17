/** JSON stored in Career.detailMeta — rendered on career detail modal */

export type CareerDetailMeta = {
  salaryCurve: Array<{ level: string; rangeLabel: string; lowK: number; highK: number }>;
  careerPath: Array<{ stage: string; summary: string }>;
  companies: Array<{ name: string; tier: "big" | "mid" | "sme" }>;
  jdBullets: string[];
  dayInLife: string;
  faq: Array<{ q: string; a: string }>;
  similarCareer: {
    otherTitle: string;
    thisOneLiner: string;
    otherOneLiner: string;
    bullets: string[];
  };
};

function parseSalaryK(avgSalary: string): { low: number; high: number } {
  const m = avgSalary.replace(/,/g, "").match(/(\d+)\s*k?\s*[-~～至]\s*(\d+)/i);
  if (m) return { low: Number(m[1]), high: Number(m[2]) };
  const single = avgSalary.match(/(\d+)\s*k/i);
  if (single) {
    const v = Number(single[1]);
    return { low: Math.round(v * 0.7), high: Math.round(v * 1.3) };
  }
  return { low: 15, high: 35 };
}

function similarPair(category: string, title: string): CareerDetailMeta["similarCareer"] {
  const map: Record<string, CareerDetailMeta["similarCareer"]> = {
    frontend: {
      otherTitle: "全栈工程师",
      thisOneLiner: "专注浏览器端、组件化与交互体验，与设计师协作紧密。",
      otherOneLiner: "前后端与部署都能独立承担，更偏产品交付闭环。",
      bullets: [
        "前端更强调视觉还原、性能与前端工程化；全栈还需数据库与接口设计能力。",
        "职业纵深：前端可走体验专家/前端架构；全栈常走向技术负责人或创业合伙人。",
        "选型建议：喜欢 UI/动效选前端；喜欢端到端交付选全栈。"
      ]
    },
    backend: {
      otherTitle: "云计算 / DevOps 工程师",
      thisOneLiner: "以业务建模、接口与数据层为核心，保障服务稳定与扩展。",
      otherOneLiner: "以基础设施、发布流水线与观测为主，贴近平台与成本。",
      bullets: [
        "后端偏重业务逻辑与领域建模；DevOps 偏重 K8s、CI/CD 与可观测性。",
        "后端常对接产品/算法；SRE 更多对接值班、容量与事故复盘。",
        "成长上可互补：后端学一点运维，SRE 学一点业务，都利于晋升架构。"
      ]
    },
    data: {
      otherTitle: "数据科学家",
      thisOneLiner: "偏工程与管道：把数据可靠地采集、清洗、入仓并服务业务系统。",
      otherOneLiner: "偏分析与建模：统计推断、特征与算法实验，直接回答业务问题。",
      bullets: [
        "数据工程师 KPI 常是 SLA、数据质量与任务稳定性；数科 KPI 常是模型指标与业务增益。",
        "技能栈：工程师重 SQL/Spark/调度；数科重 Python/统计/机器学习。",
        "路径：工程师可走数据平台/湖仓一体；数科可走算法策略或增长分析。"
      ]
    },
    ai: {
      otherTitle: "后端开发工程师",
      thisOneLiner: "训练、评估与部署模型，关注算力、数据与线上效果。",
      otherOneLiner: "实现业务服务与数据一致性，关注高并发与分布式系统。",
      bullets: [
        "算法岗更吃论文/竞赛与实验设计；后端更吃系统设计、中间件与工程经验。",
        "线上落地时两者协作：算法出模型，后端做服务化、AB 与监控。",
        "转型：后端补数学与 ML 基础可转算法；算法补系统设计可转 ML 工程。"
      ]
    },
    qa: {
      otherTitle: "后端开发工程师",
      thisOneLiner: "保障质量与风险：用例设计、自动化与性能测试贯穿研发生命周期。",
      otherOneLiner: "实现功能与接口，对代码路径最熟悉，常与 QA 结对排障。",
      bullets: [
        "QA 关注「如何证明系统正确」；后端关注「如何实现需求」。",
        "资深 QA 偏质量架构与左移；资深后端偏领域与性能。",
        "测试开发（SDET）与两者都近：要写代码也要懂业务风险。"
      ]
    },
    product: {
      otherTitle: "项目经理（非技术）",
      thisOneLiner: "懂技术栈与数据，能拆需求、做原型并和研发对齐可行性。",
      otherOneLiner: "偏排期、资源与干系人管理，技术细节由团队补充。",
      bullets: [
        "技术型 PM 要写 PRD、看埋点、懂接口与 SQL；传统 PM 更重流程与文档。",
        "技术 PM 常来自研发转岗；传统 PM 常来自业务或咨询。",
        "发展：技术 PM → 业务负责人 / 产品总监；需补齐商业与增长视角。"
      ]
    },
    cloud: {
      otherTitle: "后端开发工程师",
      thisOneLiner: "保障服务可发布、可观测、可容灾，推动平台化与成本优化。",
      otherOneLiner: "实现业务逻辑与数据访问，与 SRE 协作定义 SLO 与容量。",
      bullets: [
        "SRE 强调错误预算、值班与事故复盘；后端强调领域模型与接口演进。",
        "两者都要懂 Linux 与网络；SRE 更偏 K8s、监控与 IaC。",
        "云原生时代边界在模糊：「平台工程」正在融合二者。"
      ]
    }
  };
  const d = map[category];
  if (d) return d;
  return {
    otherTitle: "全栈工程师",
    thisOneLiner: `${title}：在自身领域内纵深发展，与上下游角色协作交付价值。`,
    otherOneLiner: "全栈：覆盖前后端与部署，适合小团队快速迭代。",
    bullets: [
      "相似点：都要理解业务与用户需求。",
      "差异点：专精岗在某一链路更深；全栈在广度上更均衡。",
      "建议：早期可广后窄，在 T 型能力上选准一条主轴。"
    ]
  };
}

export function buildCareerDetailMeta(p: {
  title: string;
  category: string;
  avgSalary: string;
  demand: string;
  description: string;
  skills: string[];
  languages: string[];
}): string {
  const { low, high } = parseSalaryK(p.avgSalary);
  const span = Math.max(high - low, 5);
  const salaryCurve: CareerDetailMeta["salaryCurve"] = [
    {
      level: "初级（0-2 年）",
      rangeLabel: `${Math.round(low * 0.85)}-${Math.round(low + span * 0.25)}k/月`,
      lowK: Math.round(low * 0.85),
      highK: Math.round(low + span * 0.25)
    },
    {
      level: "中级（2-5 年）",
      rangeLabel: `${Math.round(low + span * 0.2)}-${Math.round(low + span * 0.55)}k/月`,
      lowK: Math.round(low + span * 0.2),
      highK: Math.round(low + span * 0.55)
    },
    {
      level: "高级（5-8 年）",
      rangeLabel: `${Math.round(low + span * 0.45)}-${Math.round(high * 0.95)}k/月`,
      lowK: Math.round(low + span * 0.45),
      highK: Math.round(high * 0.95)
    },
    {
      level: "专家 / 总监",
      rangeLabel: `${Math.round(high * 0.85)}-${Math.round(high * 1.35)}k/月（因城市与公司差异大）`,
      lowK: Math.round(high * 0.85),
      highK: Math.round(high * 1.35)
    }
  ];

  const careerPath: CareerDetailMeta["careerPath"] = [
    { stage: "入门期", summary: `掌握 ${p.languages.slice(0, 2).join("、")} 与基础工具链，能完成导师拆分的子任务。` },
    { stage: "成长期", summary: `熟练运用 ${p.skills.slice(0, 3).join("、")} 等核心技能，独立负责模块或子系统。` },
    { stage: "骨干期", summary: "主导跨团队需求，做技术方案评审、风险把控与新人培养。" },
    { stage: "专家 / 管理", summary: "制定技术路线或产品策略，平衡业务增长、成本与团队梯队。" }
  ];

  const companies: CareerDetailMeta["companies"] = [
    { name: "阿里巴巴", tier: "big" },
    { name: "腾讯", tier: "big" },
    { name: "字节跳动", tier: "big" },
    { name: "华为", tier: "big" },
    { name: "美团", tier: "mid" },
    { name: "京东", tier: "mid" },
    { name: "行业垂直 SaaS / 独角兽", tier: "mid" },
    { name: "本地软件与外包服务商", tier: "sme" }
  ];

  const jdBullets = [
    `硬性：${p.languages.join("、")} 中至少精通 1～2 门，能读写规范文档与 Code Review。`,
    `软性：熟悉 ${p.skills.slice(0, 4).join("、")} 等关键词之一，有线上项目或实习经历优先。`,
    "学历与年限：本科及以上占多数；头部大厂对实习、竞赛与开源贡献更敏感。",
    "协作：敏捷流程、跨团队沟通、英文读文档能力在 JD 中出现频率高。",
    `加分：云原生 / 数据意识 / 安全合规意识（视 ${p.title} 方向而定）。`
  ];

  const dayInLife = `典型工作日里，${p.title}可能在上午参加站会同步进度，上午至下午主要进行方案设计、编码或数据分析，并与产品/业务对齐需求；下午处理 Code Review、联调或线上问题复盘；傍晚整理文档、更新任务看板，并在必要时参与值班或发布窗口。实际节奏因团队规模、行业（互联网/金融/制造）和是否处于发版周而差异很大。`;

  const faq: CareerDetailMeta["faq"] = [
    { q: `${p.title}一定要名校背景吗？`, a: "头部岗位竞争激烈，名校是加分项而非唯一项；项目、实习、开源与竞赛能显著弥补。" },
    { q: "需要数学很好吗？", a: "偏算法/数据科学岗位对数学要求更高；偏工程实现岗位更重系统思维与动手能力，但基础逻辑思维仍必要。" },
    { q: "自学还是培训班？", a: "自学成本低但需自律路线；培训班适合快速入门，后续仍要靠项目与阅读官方文档深化。" },
    { q: "多久能独立负责需求？", a: "因人因病而异，常见为 6～18 个月；主动要任务、写总结、请导师复盘可加速成长。" },
    { q: "和实习/校招简历最相关的是什么？", a: "与岗位 JD 对齐的项目经历 + 可演示的仓库或报告 + 对业务场景的一句话描述。" }
  ];

  const similarCareer = similarPair(p.category, p.title);

  const meta: CareerDetailMeta = {
    salaryCurve,
    careerPath,
    companies,
    jdBullets,
    dayInLife,
    faq,
    similarCareer
  };
  return JSON.stringify(meta);
}

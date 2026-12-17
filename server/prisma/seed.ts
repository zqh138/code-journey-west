import { PrismaClient } from "@prisma/client";
import { buildCompetitionDetailMeta } from "./competitionDetailMeta.js";
import { buildCareerDetailMeta } from "./careerDetailMeta.js";
import { practiceQuestionsSeed } from "./generatedPracticeQuestions.js";
import { projectSeed } from "./generatedProjects.js";

const prisma = new PrismaClient();

const questions = practiceQuestionsSeed;

const projects = projectSeed;

const forumSeedPosts = [
  {
    title: "新手学 Python 先看官方文档还是视频课？",
    content:
      "我刚开始学 Python，时间有限，想先打基础再做项目。大家建议先看文档还是直接跟着视频做？有没有高效路线？",
    category: "question",
    tags: JSON.stringify(["Python", "入门"])
  },
  {
    title: "分享：我用 30 天做完第一个全栈项目",
    content:
      "从需求拆解到上线部署，一共分成 4 个阶段。最大的收获是先做 MVP，再逐步迭代，而不是一开始追求完美。",
    category: "share",
    tags: JSON.stringify(["全栈", "经验"])
  },
  {
    title: "讨论：前端状态管理到底该怎么选？",
    content:
      "小项目用 useState/Context 就够吗？什么时候需要 Redux/Zustand？欢迎分享你们的实际选择标准。",
    category: "discuss",
    tags: JSON.stringify(["前端", "JavaScript"])
  },
  {
    title: "Bug 求助：Vite 启动报端口占用",
    content:
      "运行 npm run dev 提示端口被占用，改端口能跑但联调后端又不方便。有没有推荐的统一处理方式？",
    category: "bug",
    tags: JSON.stringify(["前端", "Bug"])
  }
];

const careerSeedRows = [
  {
    title: "前端开发工程师",
    category: "frontend",
    languages: JSON.stringify(["JavaScript", "TypeScript", "HTML", "CSS"]),
    avgSalary: "15k-35k",
    demand: "high",
    description: "负责 Web/跨端界面开发与用户体验优化，连接设计与业务价值。",
    skills: JSON.stringify(["React", "Vue", "性能优化", "工程化", "跨端开发"]),
    roadmapTopic: "前端开发工程师职业路径"
  },
  {
    title: "后端开发工程师",
    category: "backend",
    languages: JSON.stringify(["Java", "Python", "Go", "Node.js"]),
    avgSalary: "18k-40k",
    demand: "high",
    description: "负责业务系统核心服务、接口与数据稳定性，是系统可靠性的中枢。",
    skills: JSON.stringify(["Spring Boot", "微服务", "数据库设计", "缓存", "消息队列"]),
    roadmapTopic: "后端开发工程师职业路径"
  },
  {
    title: "全栈工程师",
    category: "fullstack",
    languages: JSON.stringify(["JavaScript", "TypeScript", "Python"]),
    avgSalary: "20k-45k",
    demand: "high",
    description: "贯通前后端与部署，能独立推进完整产品从想法到上线。",
    skills: JSON.stringify(["React", "Node.js", "数据库", "DevOps", "云服务"]),
    roadmapTopic: "全栈工程师职业路径"
  },
  {
    title: "AI算法工程师",
    category: "ai",
    languages: JSON.stringify(["Python", "C++"]),
    avgSalary: "25k-60k",
    demand: "very_high",
    description: "构建并优化智能模型，推进 NLP/CV 等核心算法落地到业务场景。",
    skills: JSON.stringify(["深度学习", "PyTorch", "NLP", "CV", "模型优化"]),
    roadmapTopic: "AI算法工程师职业路径"
  },
  {
    title: "数据科学家",
    category: "data",
    languages: JSON.stringify(["Python", "R", "SQL"]),
    avgSalary: "20k-50k",
    demand: "high",
    description: "通过统计与机器学习挖掘数据价值，驱动业务决策与增长。",
    skills: JSON.stringify(["机器学习", "数据分析", "可视化", "统计学", "Spark"]),
    roadmapTopic: "数据科学家职业路径"
  },
  {
    title: "移动端开发（iOS）",
    category: "mobile",
    languages: JSON.stringify(["Swift", "Objective-C"]),
    avgSalary: "18k-40k",
    demand: "medium",
    description: "负责 iOS 客户端开发，关注性能、交互与发布质量。",
    skills: JSON.stringify(["UIKit", "SwiftUI", "性能优化", "App Store发布"]),
    roadmapTopic: "iOS移动端开发工程师职业路径"
  },
  {
    title: "移动端开发（Android）",
    category: "mobile",
    languages: JSON.stringify(["Kotlin", "Java"]),
    avgSalary: "18k-38k",
    demand: "medium",
    description: "负责 Android 客户端架构与体验优化，保障多机型稳定性。",
    skills: JSON.stringify(["Jetpack", "MVVM", "性能优化", "Google Play"]),
    roadmapTopic: "Android移动端开发工程师职业路径"
  },
  {
    title: "游戏开发工程师",
    category: "game",
    languages: JSON.stringify(["C++", "C#", "Lua"]),
    avgSalary: "15k-45k",
    demand: "medium",
    description: "参与游戏逻辑与渲染优化，打造高性能沉浸式互动体验。",
    skills: JSON.stringify(["Unity", "Unreal", "图形学", "物理引擎", "网络同步"]),
    roadmapTopic: "游戏开发工程师职业路径"
  },
  {
    title: "网络安全工程师",
    category: "security",
    languages: JSON.stringify(["Python", "C", "Assembly"]),
    avgSalary: "20k-50k",
    demand: "high",
    description: "从攻防视角保障系统安全，定位并修复关键漏洞。",
    skills: JSON.stringify(["渗透测试", "逆向工程", "密码学", "漏洞挖掘", "CTF"]),
    roadmapTopic: "网络安全工程师职业路径"
  },
  {
    title: "嵌入式开发工程师",
    category: "embedded",
    languages: JSON.stringify(["C", "C++", "Assembly", "Rust"]),
    avgSalary: "15k-35k",
    demand: "medium",
    description: "面向硬件设备开发底层驱动与控制系统，强调稳定与实时性。",
    skills: JSON.stringify(["RTOS", "驱动开发", "ARM", "通信协议", "硬件调试"]),
    roadmapTopic: "嵌入式开发工程师职业路径"
  },
  {
    title: "云计算/DevOps工程师",
    category: "cloud",
    languages: JSON.stringify(["Python", "Go", "Shell", "YAML"]),
    avgSalary: "20k-45k",
    demand: "high",
    description: "负责云原生架构与自动化交付，提升发布效率与系统可用性。",
    skills: JSON.stringify(["Docker", "K8s", "CI/CD", "AWS", "Linux运维"]),
    roadmapTopic: "云计算与DevOps工程师职业路径"
  },
  {
    title: "区块链开发工程师",
    category: "blockchain",
    languages: JSON.stringify(["Solidity", "Go", "Rust"]),
    avgSalary: "20k-55k",
    demand: "medium",
    description: "构建链上应用和智能合约，关注安全与性能的平衡。",
    skills: JSON.stringify(["智能合约", "Web3", "DeFi", "共识机制", "密码学"]),
    roadmapTopic: "区块链开发工程师职业路径"
  },
  {
    title: "数据工程师",
    category: "data",
    languages: JSON.stringify(["Python", "SQL", "Scala", "Java"]),
    avgSalary: "20k-45k",
    demand: "high",
    description: "负责数据管道搭建、数据仓库设计与任务调度，保障数据可靠入仓与服务下游分析/算法。",
    skills: JSON.stringify(["Spark", "Flink", "Hadoop", "Airflow", "数据建模"]),
    roadmapTopic: "数据工程师职业路径"
  },
  {
    title: "测试工程师（QA）",
    category: "qa",
    languages: JSON.stringify(["Python", "Java", "JavaScript"]),
    avgSalary: "12k-28k",
    demand: "medium",
    description: "通过手工与自动化测试保障产品质量，覆盖功能、接口、性能与发布回归。",
    skills: JSON.stringify(["自动化测试", "Selenium", "性能测试", "测试设计", "CI 集成"]),
    roadmapTopic: "测试工程师 QA 职业路径"
  },
  {
    title: "产品经理（技术型）",
    category: "product",
    languages: JSON.stringify(["SQL"]),
    avgSalary: "18k-45k",
    demand: "high",
    description: "能读懂技术边界与数据指标，把业务问题拆解为可交付需求，推动研发与业务对齐。",
    skills: JSON.stringify(["需求分析", "原型设计", "数据分析", "项目管理", "A/B 实验"]),
    roadmapTopic: "技术型产品经理职业路径"
  },
  {
    title: "架构师",
    category: "backend",
    languages: JSON.stringify(["Java", "Go", "Python"]),
    avgSalary: "35k-80k",
    demand: "medium",
    description: "负责系统级技术选型、容量与高可用设计，平衡性能、成本与演进路线。",
    skills: JSON.stringify(["系统设计", "微服务", "高可用", "技术选型", "容量规划"]),
    roadmapTopic: "软件架构师职业路径"
  },
  {
    title: "机器学习工程师",
    category: "ai",
    languages: JSON.stringify(["Python", "C++"]),
    avgSalary: "22k-55k",
    demand: "high",
    description: "把算法模型工程化上线，关注训练流水线、推理性能与线上监控闭环。",
    skills: JSON.stringify(["PyTorch", "模型部署", "特征平台", "MLOps", "A/B 测试"]),
    roadmapTopic: "机器学习工程师职业路径"
  },
  {
    title: "大数据开发工程师",
    category: "data",
    languages: JSON.stringify(["Java", "Scala", "SQL", "Python"]),
    avgSalary: "18k-42k",
    demand: "high",
    description: "建设离线/实时数仓与主题域模型，支撑报表、标签与推荐等数据应用。",
    skills: JSON.stringify(["Hive", "Spark", "Kafka", "数据湖", "维度建模"]),
    roadmapTopic: "大数据开发工程师职业路径"
  },
  {
    title: "SRE / 站点可靠性工程师",
    category: "cloud",
    languages: JSON.stringify(["Python", "Go", "Shell"]),
    avgSalary: "22k-50k",
    demand: "high",
    description: "以 SLO 为导向保障线上稳定性，推动自动化、容量与事故文化。",
    skills: JSON.stringify(["Kubernetes", "可观测性", "事故响应", "SLO/SLI", "容量管理"]),
    roadmapTopic: "SRE 站点可靠性工程师职业路径"
  },
  {
    title: "UI/UX 设计师（技术向）",
    category: "frontend",
    languages: JSON.stringify(["Figma", "HTML", "CSS", "JavaScript"]),
    avgSalary: "14k-32k",
    demand: "medium",
    description: "兼顾视觉与交互设计，能与前端还原像素级细节并理解组件与设计系统。",
    skills: JSON.stringify(["设计系统", "交互原型", "可用性测试", "动效", "无障碍"]),
    roadmapTopic: "技术向 UIUX 设计师职业路径"
  }
];

const careers = careerSeedRows.map((row) => {
  const skills = JSON.parse(row.skills) as string[];
  const languages = JSON.parse(row.languages) as string[];
  return {
    ...row,
    detailMeta: buildCareerDetailMeta({
      title: row.title,
      category: row.category,
      avgSalary: row.avgSalary,
      demand: row.demand,
      description: row.description,
      skills,
      languages
    })
  };
});

const competitionSeedRows = [
  {
    name: "ACM-ICPC 国际大学生程序设计竞赛",
    shortName: "ACM-ICPC",
    level: 1,
    goldValue: 98,
    category: "algorithm",
    organizer: "ICPC Foundation",
    frequency: "每年10-12月区域赛，次年春季世界赛",
    description: "全球顶级大学生算法竞赛，金牌含金量极高，大厂认可度非常高。",
    requirements: "3人组队，算法与编码能力强，英语读题能力良好",
    awards: "金银铜牌，世界总决赛金牌",
    officialUrl: "https://icpc.global/",
    tips: "重点训练数据结构、图论、动态规划、数论与团队协作。"
  },
  {
    name: "NOI 全国青少年信息学奥林匹克",
    shortName: "NOI",
    level: 2,
    goldValue: 95,
    category: "algorithm",
    organizer: "中国计算机学会CCF",
    frequency: "每年7-8月",
    description: "国内信息学竞赛体系的顶级赛事，算法深度与难度高。",
    requirements: "以中学阶段为主，大学可关注同体系竞赛训练",
    awards: "金银铜牌",
    officialUrl: "https://www.noi.cn/",
    tips: "强化高级算法模板与严格复杂度分析。"
  },
  {
    name: "CCF CSP 计算机软件能力认证",
    shortName: "CSP",
    level: 3,
    goldValue: 90,
    category: "algorithm",
    organizer: "中国计算机学会CCF",
    frequency: "每年3月/9月",
    description: "CCF官方认证，企业和高校认可度高，可用于简历与保研加分。",
    requirements: "个人参赛，限时编程答题",
    awards: "分数认证",
    officialUrl: "https://cspro.org/",
    tips: "5道题逐级加难，重视代码细节与调试速度。"
  },
  {
    name: "全国大学生软件创新大赛",
    shortName: "软创赛",
    level: 4,
    goldValue: 85,
    category: "innovation",
    organizer: "教育部",
    frequency: "每年",
    description: "教育部主办A类赛事，作品导向，保研与评优加分明显。",
    requirements: "团队项目制",
    awards: "国家级一二三等奖",
    officialUrl: "https://www.china-csw.com/",
    tips: "选题要有应用价值，突出创新点与落地性。"
  },
  {
    name: "中国高校计算机大赛-网络技术挑战赛",
    shortName: "网络挑战赛",
    level: 5,
    goldValue: 83,
    category: "web",
    organizer: "教育部高等学校计算机类专业教指委",
    frequency: "每年",
    description: "偏网络与云方向，考察工程能力与系统实践。",
    requirements: "团队参赛",
    awards: "国一/国二/国三",
    officialUrl: "https://www.race.c4best.cn/",
    tips: "提前准备网络协议、云原生与运维实践。"
  },
  {
    name: "蓝桥杯全国软件和信息技术专业人才大赛",
    shortName: "蓝桥杯",
    level: 6,
    goldValue: 80,
    category: "algorithm",
    organizer: "工业和信息化部人才交流中心",
    frequency: "每年3-4月省赛，5-6月国赛",
    description: "参与人数极多的IT竞赛，企业认可度高，适合入门到进阶。",
    requirements: "个人参赛，按语言组别",
    awards: "省赛奖项/国赛奖项",
    officialUrl: "https://dasai.lanqiao.cn/",
    tips: "优先打牢基础算法与读题速度。"
  },
  {
    name: "华为ICT大赛",
    shortName: "华为ICT",
    level: 7,
    goldValue: 78,
    category: "innovation",
    organizer: "华为技术有限公司",
    frequency: "每年10月-次年4月",
    description: "华为官方认证赛事，涉及云、大数据、AI、网络等赛道。",
    requirements: "个人或团队，按赛道要求",
    awards: "全球总决赛奖项",
    officialUrl: "https://ictcompetition.huawei.com/",
    tips: "结合华为技术栈备赛，重视实操。"
  },
  {
    name: "全国大学生数学建模竞赛（计算机方向）",
    shortName: "数模",
    level: 8,
    goldValue: 75,
    category: "algorithm",
    organizer: "教育部高教司",
    frequency: "每年9月",
    description: "72小时团队建模竞赛，强调编程+数学+写作综合能力。",
    requirements: "3人组队",
    awards: "国奖/省奖",
    officialUrl: "http://www.mcm.edu.cn/",
    tips: "训练数据清洗、模型构建与论文表达。"
  },
  {
    name: "中国大学生计算机设计大赛",
    shortName: "计设大赛",
    level: 9,
    goldValue: 73,
    category: "design",
    organizer: "教育部高校计算机类专业教指委",
    frequency: "每年",
    description: "A类竞赛，偏软件作品设计与创意实现。",
    requirements: "团队参赛",
    awards: "国家级奖项",
    officialUrl: "https://jsjds.blcu.edu.cn/",
    tips: "突出作品体验和展示表达。"
  },
  {
    name: "字节跳动青训营竞赛",
    shortName: "青训营",
    level: 10,
    goldValue: 70,
    category: "web",
    organizer: "字节跳动",
    frequency: "每年多期",
    description: "面向前后端与AI方向，获奖有机会获得面试直通。",
    requirements: "个人或组队",
    awards: "训练营证书与专项奖励",
    officialUrl: "https://camp.bytedance.com/",
    tips: "把项目与工程实践能力展示出来。"
  },
  {
    name: "腾讯犀牛鸟开源人才培养计划",
    shortName: "犀牛鸟",
    level: 11,
    goldValue: 68,
    category: "innovation",
    organizer: "腾讯",
    frequency: "每年",
    description: "通过开源项目实战培养工程能力，对就业帮助明显。",
    requirements: "提交开源贡献",
    awards: "证书/实习机会",
    officialUrl: "https://opensource.tencent.com/",
    tips: "坚持高质量 PR 与文档贡献。"
  },
  {
    name: "网络安全竞赛CTF",
    shortName: "CTF",
    level: 12,
    goldValue: 85,
    category: "security",
    organizer: "各高校/企业",
    frequency: "全年多场",
    description: "攻防兼备，安全方向核心赛事体系。",
    requirements: "个人或团队",
    awards: "线上线下奖项",
    officialUrl: "https://ctftime.org/",
    tips: "重点训练 Web/Pwn/Reverse/Crypto/Misc。"
  },
  {
    name: "阿里云天池大赛",
    shortName: "天池",
    level: 13,
    goldValue: 72,
    category: "ai",
    organizer: "阿里云",
    frequency: "全年多场",
    description: "AI与数据科学方向，贴近真实工业问题。",
    requirements: "个人或团队",
    awards: "奖金/证书/实习机会",
    officialUrl: "https://tianchi.aliyun.com/",
    tips: "重视特征工程与模型泛化能力。"
  },
  {
    name: "Kaggle 国际数据科学竞赛",
    shortName: "Kaggle",
    level: 14,
    goldValue: 88,
    category: "ai",
    organizer: "Google Kaggle",
    frequency: "全年多场",
    description: "国际影响力极高的数据科学竞赛平台，称号全球认可。",
    requirements: "个人或团队",
    awards: "奖金/勋章/称号",
    officialUrl: "https://www.kaggle.com/competitions",
    tips: "保持公开榜单与私有榜单的平衡，重视验证策略。"
  },
  {
    name: "Google Code Jam",
    shortName: "Code Jam",
    level: 15,
    goldValue: 86,
    category: "algorithm",
    organizer: "Google",
    frequency: "每年多轮在线赛（以当年公告为准）",
    description: "Google 举办的全球编程竞赛，题目覆盖算法与数学思维，**在线参加**，成绩优异者可获得 **Google 面试机会** 等职业发展通道。",
    requirements: "个人参赛，具备较强算法与编码能力，熟悉在线评测环境",
    awards: "全球名次与区域荣誉、纪念品等（以官方为准）",
    officialUrl: "https://codingcompetitions.withgoogle.com/",
    tips: "在线参加，通过者可获 Google 面试资格；重视多轮赛制下的体力分配与边界情况。"
  },
  {
    name: "Meta Hacker Cup",
    shortName: "Hacker Cup",
    level: 16,
    goldValue: 84,
    category: "algorithm",
    organizer: "Meta (Facebook)",
    frequency: "年度线上算法赛（以 Meta 公告为准）",
    description: "Meta 主办的算法竞赛，题目风格偏工程与算法结合，**获奖可直推 Meta 面试** 的机会常被参赛者关注。",
    requirements: "个人参赛，需注册 Meta 相关账号并遵守赛规",
    awards: "全球排名与证书等（以官方为准）",
    officialUrl: "https://www.facebook.com/codingcompetitions",
    tips: "算法竞赛，获奖可直推 Meta 面试；建议系统刷题并训练读题与证明能力。"
  },
  {
    name: "全国大学生嵌入式芯片与系统设计竞赛",
    shortName: "嵌入式芯片赛",
    level: 17,
    goldValue: 76,
    category: "embedded",
    organizer: "教育部及相关教指委",
    frequency: "每年一届（以官网通知为准）",
    description: "面向嵌入式与芯片应用方向的全国性赛事，**硬件 + 软件结合**，是嵌入式方向简历与能力的强力背书。",
    requirements: "高校团队，使用指定或推荐芯片平台完成系统设计",
    awards: "全国一、二、三等奖及专项奖",
    officialUrl: "https://www.moocollege.com/",
    tips: "硬件 + 软件结合，嵌入式方向必参加；提前熟悉板卡、驱动与实时调试工具链。"
  },
  {
    name: "中国软件杯大学生软件设计大赛",
    shortName: "软件杯",
    level: 18,
    goldValue: 74,
    category: "innovation",
    organizer: "工业和信息化部",
    frequency: "每年一届",
    description: "**A 类竞赛**，面向软件设计与创新应用，赛题常对接产业真实需求，适合软件工程与产品创新团队。",
    requirements: "高校团队，按赛题提交软件作品与文档",
    awards: "特等奖、一、二、三等奖",
    officialUrl: "http://www.cnsoftbei.com/",
    tips: "A 类竞赛，软件创新方向；重视需求文档、架构说明与可演示成品。"
  },
  {
    name: "互联网+大学生创新创业大赛",
    shortName: "互联网+",
    level: 19,
    goldValue: 88,
    category: "innovation",
    organizer: "教育部",
    frequency: "校赛—省赛—国赛，年度周期",
    description: "**国内最高含金量的创业类竞赛之一**，金奖在保研、评优与投融资对接中认可度极高，需要完整商业计划与路演能力。",
    requirements: "团队项目，需指导教师，符合参赛组别（创意组/创业组等）",
    awards: "国赛金/银/铜奖及省赛奖项",
    officialUrl: "https://cy.ncss.cn/",
    tips: "需要完整的商业计划，技术 + 商业结合；PPT、财务预测与路演表达同样关键。"
  },
  {
    name: "挑战杯全国大学生课外学术科技作品竞赛",
    shortName: "挑战杯（大挑）",
    level: 20,
    goldValue: 85,
    category: "innovation",
    organizer: "共青团中央等",
    frequency: "奇数年举办「大挑」（学术科技作品赛）",
    description: "国内大学生**课外学术科技作品**顶级赛事之一，**特等奖含金量极高**，偏重学术创新与社会价值。",
    requirements: "团队作品，符合自然科学、哲学社科等类别要求",
    awards: "特等奖、一、二、三等奖",
    officialUrl: "http://www.tiaozhanbei.net/",
    tips: "学术科技类顶级赛事，特等奖含金量极高；论文、实验数据与原创性审查非常严格。"
  },
  {
    name: "DataFountain 数据科学竞赛",
    shortName: "DataFountain",
    level: 21,
    goldValue: 65,
    category: "ai",
    organizer: "CCF（联合平台）",
    frequency: "全年多场赛题",
    description: "国内知名的数据科学与算法竞赛平台，赛题覆盖金融、医疗、工业等场景，**适合练手与组队积累经验**。",
    requirements: "个人或团队，按赛题报名",
    awards: "奖金、积分与电子证书等（以平台规则为准）",
    officialUrl: "https://www.datafountain.cn/",
    tips: "国内数据科学平台，适合练手；建议固定验证集策略，避免过拟合排行榜。"
  },
  {
    name: "飞桨黑客马拉松（PaddlePaddle）",
    shortName: "飞桨黑客松",
    level: 22,
    goldValue: 63,
    category: "ai",
    organizer: "百度",
    frequency: "每年多期活动",
    description: "围绕 **飞桨 PaddlePaddle** 开源生态的黑客松与创新赛，优秀项目有机会获得 **百度实习/技术对接** 等激励。",
    requirements: "按当期主题组队或单人参赛，使用飞桨相关技术栈",
    awards: "奖金、证书与生态贡献认证等（以当期规则为准）",
    officialUrl: "https://www.paddlepaddle.org.cn/",
    tips: "飞桨 AI 框架相关，获奖可推百度实习；多关注模型压缩、部署与文档示例。"
  }
];

const competitions = competitionSeedRows.map((c) => ({
  ...c,
  detailMeta: buildCompetitionDetailMeta(c)
}));

const competitionQuestionsSeed = [
  { shortName: "ACM-ICPC", year: 2023, title: "最短路径模板题", content: "给定带权图，求 1 到 n 的最短路径。", type: "coding", difficulty: "medium", answer: "dijkstra,priority_queue", explanation: "使用 Dijkstra + 堆优化。", tags: JSON.stringify(["图论", "最短路"]) },
  { shortName: "CSP", year: 2024, title: "序列统计选择题", content: "下列复杂度最优方案是？", type: "choice", difficulty: "easy", answer: "前缀和", explanation: "区间统计常用前缀和。", tags: JSON.stringify(["基础算法"]) },
  { shortName: "蓝桥杯", year: 2023, title: "最大子段和", content: "求连续子数组最大和。", type: "coding", difficulty: "easy", answer: "dp,贪心", explanation: "Kadane 算法。", tags: JSON.stringify(["动态规划"]) },
  { shortName: "CTF", year: 2024, title: "Web SQL 注入判断", content: "哪一项是经典注入 payload？", type: "choice", difficulty: "medium", answer: "or 1=1", explanation: "逻辑恒真导致鉴权绕过。", tags: JSON.stringify(["Web安全"]) },
  { shortName: "Kaggle", year: 2024, title: "交叉验证策略", content: "时间序列任务应优先使用哪种验证？", type: "choice", difficulty: "medium", answer: "time series split", explanation: "避免未来信息泄露。", tags: JSON.stringify(["机器学习"]) }
];

async function main() {
  await prisma.userCareer.deleteMany();
  await prisma.compQuestion.deleteMany();
  await prisma.competition.deleteMany();
  await prisma.career.deleteMany();
  await prisma.commentLike.deleteMany();
  await prisma.postLike.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.userProject.deleteMany();
  await prisma.project.deleteMany();
  await prisma.project.createMany({ data: projects });
  await prisma.questionComment.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.question.deleteMany();
  await prisma.question.createMany({ data: questions });
  await prisma.career.createMany({ data: careers });
  await prisma.competition.createMany({ data: competitions });

  const competitionMap = new Map(
    (await prisma.competition.findMany({ select: { id: true, shortName: true } })).map((x) => [x.shortName, x.id])
  );
  for (const q of competitionQuestionsSeed) {
    const cid = competitionMap.get(q.shortName);
    if (!cid) continue;
    await prisma.compQuestion.create({
      data: {
        competitionId: cid,
        year: q.year,
        title: q.title,
        content: q.content,
        type: q.type,
        difficulty: q.difficulty,
        answer: q.answer,
        explanation: q.explanation,
        tags: q.tags
      }
    });
  }

  const seedUser = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (seedUser) {
    for (let i = 0; i < forumSeedPosts.length; i++) {
      const x = forumSeedPosts[i]!;
      await prisma.post.create({
        data: {
          userId: seedUser.id,
          title: x.title,
          content: x.content,
          category: x.category,
          tags: x.tags,
          isPinned: i === 0
        }
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log(
    `Seeded ${questions.length} questions, ${projects.length} projects, ${careers.length} careers, ${competitions.length} competitions and ${
      seedUser ? forumSeedPosts.length : 0
    } forum posts`
  );
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


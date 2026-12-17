/** JSON stored in Competition.detailMeta — rendered on competition detail page */

export type CompetitionDetailMeta = {
  timeline: Array<{ phase: string; timeNote: string }>;
  processSteps: string[];
  winningProjects: string[];
  alumniTips: string[];
  books: Array<{ title: string; author: string; note: string }>;
  extraLinks: Array<{ title: string; url: string }>;
};

export function buildCompetitionDetailMeta(p: {
  name: string;
  shortName: string;
  organizer: string;
  officialUrl: string;
  frequency: string;
  category: string;
  tips: string;
}): string {
  const tipShort = p.tips.length > 100 ? `${p.tips.slice(0, 100)}…` : p.tips;
  const meta: CompetitionDetailMeta = {
    timeline: [
      {
        phase: "报名阶段",
        timeNote: `结合「${p.frequency}」安排，关注 ${p.organizer} 与官网公告，完成注册、组队与材料上传。`
      },
      {
        phase: "初赛 / 海选",
        timeNote: "资格审核通过后进入初赛：可能是线上机试、作品初评或资格赛，以当年竞赛手册为准。"
      },
      {
        phase: "复赛 / 分赛区",
        timeNote: "晋级队伍参加复赛或分区决赛，评审侧重完整性、创新点、工程实现与可复现性。"
      },
      {
        phase: "决赛 / 全国总决赛",
        timeNote: "终审答辩、现场演示或终榜锁定，角逐特等奖/国一等等级，并公示获奖名单。"
      }
    ],
    processSteps: [
      `① 访问「${p.name}」官网，下载最新章程、评分标准与作品/赛题模板，确认参赛资格与赛道。`,
      `② 如需组队：确定队长、分工（算法/工程/文档/答辩），并在系统中完成报名与指导教师绑定。`,
      `③ 搭建环境：安装指定语言、框架、数据集或硬件开发板，跑通官方 Demo 与基准测试。`,
      `④ 完成初赛交付物（代码、论文、视频或榜单提交），自查格式与大小限制后按时上传。`,
      `⑤ 根据初赛/复赛反馈迭代：补实验、修 Bug、优化叙事与可视化，预留答辩彩排时间。`,
      `⑥ 参加决赛展示或终榜公示；结束后归档仓库与文档，关注证书、奖金与后续实习/保研政策。`
    ],
    winningProjects: [
      `「${p.shortName}」类金奖作品常见特征：问题来自真实场景，技术路线清晰，有量化指标对比基线。`,
      "另一类高分方案强调全链路工程：需求分析、架构图、测试用例、部署说明与开源仓库规范 README。",
      "近年评审也关注社会责任与可持续：开源可复用、文档国际化、或对教学/公益有明确赋能。"
    ],
    alumniTips: [
      "往届参赛者：一定对照官方评分表自检，不要只按自己理解「炫技」，容易在文档与可复现性上丢分。",
      "往届参赛者：每周固定同步进度，用看板拆任务；答辩稿至少完整彩排 3 遍并计时。",
      `往届参赛者：${tipShort}`
    ],
    books: [
      { title: "刻意练习", author: "安德斯·艾利克森", note: "把备赛当成技能训练：设定子目标、及时反馈、走出舒适区。" },
      { title: "高效能人士的七个习惯", author: "史蒂芬·柯维", note: "团队分工、要事第一与双赢思维，适合长周期赛事协作。" },
      { title: "深入理解计算机系统（CSAPP）", author: "Randal E. Bryant 等", note: "算法与系统类竞赛通读前几章，对性能与内存模型帮助很大。" }
    ],
    extraLinks: [
      { title: "竞赛官方网站", url: p.officialUrl },
      {
        title: "MDN / 技术文档（通用）",
        url: "https://developer.mozilla.org/zh-CN/"
      },
      {
        title: "GitHub Topics · 开源参考",
        url: `https://github.com/topics/${p.category === "ai" ? "machine-learning" : p.category === "security" ? "security" : "open-source"}`
      }
    ]
  };
  return JSON.stringify(meta);
}

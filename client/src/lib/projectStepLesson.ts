import type { ProjectDetail, ProjectDifficulty, ProjectStep } from "../hooks/useProjects";

type ProjectSnippet = ProjectDetail["rich"]["codeSnippets"][number];

export type ProjectStepLesson = {
  summary: string;
  objectives: string[];
  focusFiles?: Array<{ path: string; detail: string }>;
  preparation: string[];
  actionPlan: Array<{ title: string; detail: string }>;
  checks: string[];
  mistakes: Array<{ title: string; detail: string }>;
  afterFinish: string[];
  codeSnippet?: ProjectSnippet;
};

type GuideContext = {
  project: ProjectDetail;
  step: ProjectStep;
  stepIndex: number;
  totalSteps: number;
  previousStep?: ProjectStep;
  nextStep?: ProjectStep;
  structureHints: string[];
  snippet?: ProjectSnippet;
  difficultyLabel: string;
};

type LessonBuilder = {
  test: RegExp;
  build: (ctx: GuideContext) => ProjectStepLesson;
};

const PROJECT_RUN_COMMANDS: Record<string, string> = {
  "天气查询App": "npm run dev",
  "Todo List + 本地存储": "npm run dev",
  "贪吃蛇小游戏": "npm run dev",
  "实时聊天室 Socket.io": "npm run dev（client） + npm run dev（server）",
  "股票数据可视化": "python scripts/fetch.py 或 jupyter notebook",
  "聊天机器人 CLI": "python bot/main.py",
  "网页爬虫+数据分析": "python crawler/parse.py",
  "图片识别 Flask API": "python app/main.py 或 flask --app app run",
  "电商网站（React+Node）": "npm run dev（web） + npm run dev（api）",
  "博客系统（Vue+Express）": "npm run dev（client） + npm run dev（server）",
  "音乐播放器（全栈）": "npm run dev（web） + npm run dev（api）",
  "数据看板（React+Python）": "npm run dev（web） + uvicorn bi.api.main:app --reload",
  "音乐播放器（Web Audio API）": "npm run dev",
  "股票实时看板（WebSocket）": "npm run dev",
  "地图标记应用（Leaflet.js）": "npm run dev",
  "Markdown 编辑器（带预览）": "npm run dev",
  "像素画板（Canvas）": "npm run dev",
  "微信机器人（itchat / 替代方案）": "python bot/main.py",
  "邮件自动发送系统": "python mailer/sender.py",
  "文字冒险游戏（CLI）": "python game/engine.py",
  "基金收益分析工具": "python fund/load.py",
  "招聘信息爬虫+分析": "python jobs/crawl.py",
  "银行管理系统（控制台版）": "java bank.App",
  "图书馆管理系统（Spring Boot）": "./mvnw spring-boot:run",
  "简易电商后台 API": "./mvnw spring-boot:run",
  "高性能短链接服务": "go run ./cmd/shortd",
  "文件同步工具（类坚果云）": "go run ./syncd",
  "在线考试系统（与本平台相关）": "npm run dev（exam-web） + npm run dev（exam-api）",
  "团队协作工具（类 Trello）": "npm run dev（kanban） + npm run dev（api）",
  "租房信息平台": "npm run dev（web） + npm run dev（api）",
};

function difficultyLabel(difficulty: ProjectDifficulty) {
  if (difficulty === "beginner") return "入门";
  if (difficulty === "intermediate") return "进阶";
  return "高级";
}

function extractStructureHints(structureDiagram: string) {
  return structureDiagram
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^src\/?$/.test(line))
    .slice(0, 4);
}

function extractTechPoints(techStackDetail: string) {
  return techStackDetail
    .split("\n")
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter((line) => line && !line.startsWith("##"))
    .slice(0, 4);
}

function buildKeywordSet(step: ProjectStep) {
  return `${step.title} ${step.detail} ${step.tip ?? ""}`
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function pickSnippet(project: ProjectDetail, step: ProjectStep) {
  const snippets = project.rich.codeSnippets ?? [];
  if (!snippets.length) return undefined;

  const keywords = buildKeywordSet(step);
  if (!keywords.length) return snippets[0];

  const scored = snippets.map((snippet) => {
    const haystack = `${snippet.title} ${snippet.lang} ${snippet.code}`.toLowerCase();
    const score = keywords.reduce((sum, keyword) => sum + (haystack.includes(keyword) ? keyword.length : 0), 0);
    return { snippet, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.score ? scored[0].snippet : snippets[0];
}

function buildTeachingSnippet(project: ProjectDetail, step: ProjectStep, stepIndex: number, original?: ProjectSnippet): ProjectSnippet | undefined {
  const text = `${project.title} ${step.title} ${step.detail} ${step.tip ?? ""}`;
  const lower = text.toLowerCase();
  const lang = original?.lang ?? (project.language === "python" ? "python" : project.language === "java" ? "java" : project.language === "go" ? "go" : "typescript");
  const label = `${stepIndex + 1}`;

  if (/命令行|交互|repl|菜单|世界模型|解析器|插件命令|流水/.test(text)) {
    if (lang === "python") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `cmd = input("step${label}> ").strip()\nif not cmd:\n    print("请输入内容")\nelif cmd == "exit":\n    print("bye")`,
      };
    }
    if (lang === "java") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `String cmd = scanner.nextLine().trim();\nif (cmd.isEmpty()) {\n    System.out.println("请输入内容");\n} else if ("exit".equals(cmd)) {\n    System.out.println("bye");\n}`,
      };
    }
  }

  if (/api|接口|请求|上传|抓取|获取|预测|行情|详情抽取|列表页翻页|消息广播|重连|订阅/.test(text)) {
    if (lang === "python") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `resp = requests.get(url, timeout=5)\nresp.raise_for_status()\ndata = resp.json()\nprint(data)`,
      };
    }
    if (lang === "go") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `resp, err := http.Get(targetURL)\nif err != nil {\n    return err\n}\ndefer resp.Body.Close()`,
      };
    }
    if (lang === "java") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `ResponseEntity<String> res = restTemplate.getForEntity(url, String.class);\nif (res.getStatusCode().is2xxSuccessful()) {\n    return res.getBody();\n}`,
      };
    }
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `const res = await fetch(url);\nif (!res.ok) throw new Error("request failed");\nconst data = await res.json();\nconsole.log(data);`,
    };
  }

  if (/状态|渲染|本地持久化|localstorage|任务数据模型|数据模型|实体|模型|索引|结构化|快照|订单状态机|领域模型|商品与库存|房源模型/.test(text)) {
    if (lang === "python") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `record = {"id": "${label}", "name": "demo"}\nitems.append(record)\nprint(items[-1])`,
      };
    }
    if (lang === "java") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `public record Item(Long id, String name) {}\nItem item = new Item(1L, "demo");\nSystem.out.println(item.name());`,
      };
    }
    if (lang === "go") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `type Item struct {\n    ID   string\n    Name string\n}\nitem := Item{ID: "${label}", Name: "demo"}`,
      };
    }
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `const item = { id: "${label}", done: false };\nconst next = [...list, item];\nlocalStorage.setItem("demo", JSON.stringify(next));`,
    };
  }

  if (/图表|可视化|输出报告|分析面板|报表|指标|绘图|预览管道/.test(text)) {
    if (lang === "python") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `plt.plot([1, 2, 3], [2, 4, 3])\nplt.title("step ${label}")\nplt.savefig("report.png")`,
      };
    }
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `const option = { xAxis: { data: ["A", "B"] }, series: [{ type: "bar", data: [3, 5] }] };\nchart.setOption(option);`,
    };
  }

  if (/画布|网格|碰撞|像素|AudioContext|可视化|拖拽|地图|标记/.test(text)) {
    if (lang === "typescript") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `ctx.fillStyle = "#4f46e5";\nctx.fillRect(10, 10, 20, 20);\nconst active = { x: 10, y: 10 };`,
      };
    }
  }

  if (/部署|上线|跨域|备份|监控|分享|告警|幂等|安全|权限|校验/.test(text)) {
    if (lang === "python") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `value = os.getenv("APP_ENV", "dev")\nif value == "prod":\n    print("production ready")`,
      };
    }
    if (lang === "java") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `@GetMapping("/health")\npublic String health() {\n    return "ok";\n}`,
      };
    }
    if (lang === "go") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {\n    w.Write([]byte("ok"))\n})`,
      };
    }
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `const apiBase = import.meta.env.VITE_API_BASE_URL ?? "/api";\nconsole.log("deploy target:", apiBase);`,
    };
  }

  if (/socket|ws|实时|房间|评论系统|用户与订单|后台管理|前台商城|播放器核心|歌词同步/.test(lower)) {
    if (lang === "typescript") {
      return {
        title: `${step.title} 教学版`,
        lang,
        code: `socket.on("message", (msg) => {\n  setItems((prev) => [...prev, msg]);\n});`,
      };
    }
  }

  if (lang === "python") {
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `result = "${project.title}-${label}"\nprint(result)`,
    };
  }
  if (lang === "java") {
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `String result = "${project.title}-${label}";\nSystem.out.println(result);`,
    };
  }
  if (lang === "go") {
    return {
      title: `${step.title} 教学版`,
      lang,
      code: `result := "${project.title}-${label}"\nfmt.Println(result)`,
    };
  }
  return {
    title: `${step.title} 教学版`,
    lang,
    code: `const result = "${project.title}-${label}";\nconsole.log(result);`,
  };
}

function scoreStructurePath(path: string, step: ProjectStep, project: ProjectDetail) {
  const haystack = `${path} ${project.title} ${step.title} ${step.detail}`.toLowerCase();
  let score = 0;

  for (const keyword of buildKeywordSet(step)) {
    if (haystack.includes(keyword)) score += keyword.length * 2;
  }

  if (/api|接口|上传|抓取|预测|路由|server|后端|数据接口/i.test(step.title + step.detail) && /api|route|server|http|predict|crawl|fetch|store/.test(haystack)) {
    score += 10;
  }

  if (/ui|页面|前台|前端|编辑器|看板|地图|播放器|预览|图表|可视化|商城/i.test(step.title + step.detail) && /web|client|view|editor|chart|map|player|component|page/.test(haystack)) {
    score += 10;
  }

  if (/模型|实体|订单|库存|仓储|持久化|存档|落库|结构|索引|世界|数据模型/i.test(step.title + step.detail) && /model|store|manifest|metrics|world|service|catalog|loan|order|fund/.test(haystack)) {
    score += 10;
  }

  if (/部署|上线|跨域|监控|备份|压测|分享|信任/i.test(step.title + step.detail) && /api|server|infra|cmd|syncd|web|apps/.test(haystack)) {
    score += 8;
  }

  return score;
}

function describeFocusPath(path: string, step: ProjectStep) {
  const source = `${path} ${step.title} ${step.detail}`;

  if (/main|App|index|entry|cmd\//i.test(source)) {
    return `这里通常是「${step.title}」接入主流程的入口，先把整体调用链路接通。`;
  }
  if (/route|api|server|predict|fetch|crawl|sender|http/i.test(source)) {
    return `这一步的接口或请求链路最可能落在这里，建议先把 ${step.detail} 的主逻辑补全。`;
  }
  if (/component|page|view|editor|chart|map|player|web|client/i.test(source)) {
    return `这里最接近用户能看到的界面或交互层，适合把「${step.title}」做成可演示状态。`;
  }
  if (/model|store|history|metrics|manifest|world|service|catalog|loan|security/i.test(source)) {
    return `这里承接项目核心状态或数据结构，先把这一层稳住，后续步骤才不会返工。`;
  }
  return `这里和「${step.title}」最接近，建议先从这里落第一版实现。`;
}

function inferFocusFiles(project: ProjectDetail, step: ProjectStep, structureHints: string[], snippet?: ProjectSnippet) {
  const ranked = structureHints
    .map((path) => ({ path, score: scoreStructurePath(path, step, project) }))
    .sort((a, b) => b.score - a.score);

  const picked = ranked.slice(0, Math.min(3, Math.max(1, ranked.length)));
  const files = picked.map(({ path }) => ({
    path,
    detail: describeFocusPath(path, step),
  }));

  if (snippet) {
    files.push({
      path: `代码片段：${snippet.title}`,
      detail: `这段示例代码和当前步骤最贴近，建议一边对照它，一边把真实实现接回项目结构中。`,
    });
  }

  return files.slice(0, 3);
}

function inferRunCommand(project: ProjectDetail, structureHints: string[]) {
  const explicit = PROJECT_RUN_COMMANDS[project.title];
  if (explicit) return explicit;

  if (project.language === "python") return structureHints[0] ? `python ${structureHints[0]}` : "python main.py";
  if (project.language === "go") return structureHints[0]?.startsWith("cmd/") ? `go run ./${structureHints[0]}` : "go run .";
  if (project.language === "java") return /spring/i.test(project.rich.techStackDetail) ? "./mvnw spring-boot:run" : "java App";
  return "npm run dev";
}

function basePreparation(ctx: GuideContext) {
  const items = [
    `先明确这一小步的目标：${ctx.step.detail}`,
    ctx.structureHints.length
      ? `优先定位这些代码位置：${ctx.structureHints.join(" / ")}`
      : "先从项目入口文件、主流程文件或当前页面对应的模块开始定位代码。",
    `这一步属于 ${ctx.project.title} 的第 ${ctx.stepIndex + 1} / ${ctx.totalSteps} 步，建议单独完成并手动验证后再继续。`,
  ];

  if (ctx.project.tags.length) {
    items.push(`相关技术点：${ctx.project.tags.slice(0, 4).join("、")}。`);
  }

  if (ctx.step.tip) {
    items.push(`实现时记住这个提示：${ctx.step.tip}`);
  }

  return items;
}

function baseChecks(ctx: GuideContext) {
  const checks = [
    `你可以亲自演示或运行一遍“${ctx.step.title}”对应功能，不依赖口头解释。`,
    "这一步新增的逻辑边界清晰，没有把所有代码都堆进一个函数里。",
    "异常输入、空数据或失败场景至少被手动验证过一次。",
  ];

  if (ctx.nextStep) {
    checks.push(`现在的实现已经为下一步「${ctx.nextStep.title}」留好了清晰接口或可复用的数据结构。`);
  }

  return checks;
}

function baseMistakes(ctx: GuideContext) {
  return [
    {
      title: "一上来写太多",
      detail: `这一小步先只完成“${ctx.step.detail}”的最小闭环，别把后面步骤的内容一次性塞进来。`,
    },
    {
      title: "没有留测试入口",
      detail: "每写完一段逻辑，都要给自己留一个容易触发的测试方式，不然排错会越来越难。",
    },
    {
      title: "只顾写代码，不整理接口",
      detail: "函数名、返回值、状态字段尽量一次想清楚，这会直接影响后续步骤是否顺手。",
    },
  ];
}

function baseAfterFinish(ctx: GuideContext) {
  const items = [
    `完成这一小步后，你应该能清楚说明自己是如何实现“${ctx.step.title}”的，而不只是把代码跑起来。`,
  ];

  if (ctx.nextStep) {
    items.push(`接下来可以进入下一步「${ctx.nextStep.title}」，继续把项目往可交付状态推进。`);
  } else {
    items.push("如果这是最后一步，就回到项目详情页做一次整体联调和收尾检查。");
  }

  return items;
}

function buildFallbackLesson(ctx: GuideContext): ProjectStepLesson {
  return {
    summary: `这一步的核心是把“${ctx.step.title}”真正落到代码里：先搭好最小骨架，再补充必要逻辑，最后做一次可演示的验证。`,
    objectives: [
      `理解并实现本步要求：${ctx.step.detail}`,
      "把实现拆成清晰的小动作，而不是一次性堆完所有代码。",
      "让这一小步能独立验证，并能顺利衔接到后续步骤。",
    ],
    preparation: basePreparation(ctx),
    actionPlan: [
      {
        title: "先写最小可运行骨架",
        detail: `根据标题“${ctx.step.title}”先确定要改哪些文件、要新增哪些函数或状态，只写最基础的入口，不急着补完整。`,
      },
      {
        title: "把数据和接口先定下来",
        detail: "先想清楚输入是什么、输出是什么、状态怎么保存，再去写内部逻辑，后面会少很多返工。",
      },
      {
        title: "围绕目标逐条补实现",
        detail: `把“${ctx.step.detail}”拆成 2 到 4 个更小动作，写完一个就跑一下，确保每次只解决一个问题。`,
      },
      {
        title: "补上失败与边界场景",
        detail: "除了正常流程，也要试试空值、重复点击、异常输入、请求失败等情况，避免页面或程序一遇到意外就中断。",
      },
      {
        title: "整理代码并为下一步留接口",
        detail: ctx.nextStep
          ? `把这一步里复用性强的逻辑单独抽出来，给下一步「${ctx.nextStep.title}」留一个好接入的结构。`
          : "把命名、注释和结构收一收，为整个项目最终联调做准备。",
      },
    ],
    checks: baseChecks(ctx),
    mistakes: baseMistakes(ctx),
    afterFinish: baseAfterFinish(ctx),
    codeSnippet: ctx.snippet,
  };
}

function buildChatbotCliLesson(project: ProjectDetail, stepIndex: number): ProjectStepLesson | null {
  if (project.title !== "聊天机器人 CLI") return null;

  const nextTitle = project.steps[stepIndex + 1]?.title;

  const lessons: ProjectStepLesson[] = [
    {
      summary:
        "这一步先不要急着做“智能回复”。先把 `bot/main.py` 做成一个稳定的命令行循环：程序能持续读取输入、支持退出和清屏，并用一个占位回复函数把整条交互链路跑通。",
      objectives: [
        "在 `bot/main.py` 中写出 `main()` 入口和 `while True` 主循环。",
        "处理 `exit` / `quit` / `clear` / 空输入这 4 类基础交互。",
        "先用占位函数 `build_reply()` 返回固定回复，把主流程跑通。",
      ],
      focusFiles: [
        {
          path: "bot/main.py",
          detail: "主循环、基础命令、占位回复函数都先放在这里，第一步先保证程序能完整跑起来。",
        },
      ],
      preparation: [
        "先新建 `bot/` 目录和 `bot/main.py` 文件，确保项目入口固定下来。",
        "这一步先只做输入输出闭环，不做上下文记忆，也不做插件拆分。",
        "运行方式先定好，例如在项目根目录执行 `python bot/main.py`。",
        "先接受“回复很简单”这件事，第一步的目标是交互骨架，不是智能程度。",
      ],
      actionPlan: [
        {
          title: "先搭主循环，不接复杂逻辑",
          detail:
            "在 `main()` 里打印欢迎语，然后进入 `while True`。每轮只做三件事：读取输入、判断是不是基础命令、输出回复。把结构立起来后，后面每一步都只是在这个骨架上补能力。",
        },
        {
          title: "把基础命令收进最前面的判断分支",
          detail:
            "先判断空输入，再判断 `exit` / `quit` 是否退出，然后处理 `clear`。这样主流程一眼就能看清优先级，学生也容易理解程序为什么这样分支。",
        },
        {
          title: "先写一个占位回复函数",
          detail:
            "这里先不要连模型，也不要做上下文拼接。直接写 `build_reply(user_text)`，让它返回诸如“机器人收到：xxx”的字符串。先打通闭环，下一步再升级。",
        },
        {
          title: "把异常输入挡在主循环入口",
          detail:
            "对 `input()` 结果做 `.strip()`；遇到空字符串就 `continue`。同时要捕获 `KeyboardInterrupt` 和 `EOFError`，保证按下 `Ctrl+C` 或 `Ctrl+D` 时程序能优雅退出。",
        },
        {
          title: "亲自跑一遍完整演示",
          detail:
            "至少验证 5 个场景：普通文本、空输入、`clear`、`exit`、`Ctrl+C`。第一步能稳，后面叠功能时才不会边开发边修基础设施。",
        },
      ],
      checks: [
        "程序启动后会持续等待下一次输入，而不是回复一次就结束。",
        "`exit` 和 `quit` 都能正常结束程序，并打印结束提示。",
        "`clear` 能清屏，至少在当前平台上表现正确。",
        "主循环里还没有混入上下文、插件、日志这些后续步骤的逻辑。",
      ],
      mistakes: [
        {
          title: "第一步就想做成智能机器人",
          detail:
            "这样会把“输入输出闭环”和“回复质量”两个问题混在一起。先让 CLI 骨架稳定，再逐步往上叠功能。",
        },
        {
          title: "把所有逻辑都塞进 while 循环里",
          detail:
            "一旦第二步开始做上下文记忆，这种写法会马上变乱。主循环只负责调度，具体行为交给独立函数。",
        },
        {
          title: "没有处理 `KeyboardInterrupt`",
          detail:
            "学生实际演示时很容易按 `Ctrl+C` 退出。如果没有捕获，终端会直接抛栈，体验很差。",
        },
      ],
      afterFinish: [
        "完成后，你应该已经有一个真正可用的 CLI 骨架，而不是一段只能跑一次的脚本。",
        `下一步进入「${nextTitle ?? "上下文记忆"}」时，只需要在现有主循环里补状态和历史记录，不需要推倒重来。`,
      ],
      codeSnippet: {
        title: "bot/main.py",
        lang: "python",
        code: `import os


def clear_screen() -> None:
    os.system("cls" if os.name == "nt" else "clear")


def build_reply(user_text: str) -> str:
    return f"机器人收到：{user_text}"


def main() -> None:
    print("Chatbot CLI 已启动，输入 exit 退出。")

    while True:
        try:
            line = input("> ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\\n再见！")
            break

        if not line:
            continue

        if line in ("exit", "quit"):
            print("再见！")
            break

        if line == "clear":
            clear_screen()
            continue

        reply = build_reply(line)
        print(reply)


if __name__ == "__main__":
    main()`,
      },
    },
    {
      summary:
        "这一步开始把“单轮输入输出”升级成“多轮对话”。关键不是多存几个字符串，而是把历史消息结构化保存，并且把裁剪逻辑独立出去，避免主循环越来越乱。",
      objectives: [
        "把历史消息从临时变量升级为结构化的 `history` 列表。",
        "把追加历史和裁剪长度的逻辑抽到 `bot/history.py`。",
        "让 `build_reply()` 能拿到最近几轮上下文，而不是只看到当前输入。",
      ],
      focusFiles: [
        {
          path: "bot/history.py",
          detail: "集中管理消息追加、历史裁剪和上下文格式化，避免历史逻辑散落在主循环里。",
        },
        {
          path: "bot/main.py",
          detail: "把用户消息和机器人回复按顺序写入 history，并把 history 传进回复函数。",
        },
      ],
      preparation: [
        "先明确历史记录的数据结构：推荐使用 `{ role, content }` 对象数组。",
        "本步只保留“最近几轮”历史，不做长期存储。",
        "先约定最大历史长度，例如最近 6 条消息，而不是无限追加。",
        "这一步做完后，回复函数应当能感知前文，但仍然不需要真正接模型。",
      ],
      actionPlan: [
        {
          title: "先把历史结构独立出来",
          detail:
            "新建 `bot/history.py`，放 `append_message()` 和 `format_history()`。这样“主循环负责调度，历史模块负责状态整理”的边界就清楚了。",
        },
        {
          title: "每轮对话都按 user / assistant 两次写入",
          detail:
            "收到输入后先写入用户消息，生成回复后再写入助手消息。这个顺序不能反，否则你拼出来的上下文会不自然。",
        },
        {
          title: "把裁剪逻辑放在追加函数内部",
          detail:
            "不要在主循环里手动写切片。让 `append_message()` 自己负责截断长度，这样以后改历史上限只改一处。",
        },
        {
          title: "让 build_reply() 真正接收 history 参数",
          detail:
            "哪怕当前回复逻辑只是 echo，也要让函数签名变成 `build_reply(user_text, history)`。这一步是在为后面的模型调用和命令扩展铺路。",
        },
        {
          title: "验证历史是否真的影响回复",
          detail:
            "连续输入几轮内容，打印格式化后的 history 看看顺序和裁剪是否正确。不要只凭想象认为自己已经存成功了。",
        },
      ],
      checks: [
        "history 中的每条消息都包含 `role` 和 `content`，没有只存裸字符串。",
        "历史长度超过上限时，最旧消息会被自动移除。",
        "`build_reply()` 已经能拿到 history 参数，不再是单参数函数。",
        "主循环没有直接写复杂切片逻辑，而是调用 history 模块。",
      ],
      mistakes: [
        {
          title: "把历史写成单纯字符串数组",
          detail:
            "后面一旦要区分用户和机器人，或者拼装给模型的上下文，就会马上失控。角色字段是必须的。",
        },
        {
          title: "裁剪逻辑散落在多处",
          detail:
            "如果主循环、命令处理和回复函数都在截断 history，最终一定会出现顺序错乱或消息丢失。",
        },
        {
          title: "把“有历史”误认为“有上下文能力”",
          detail:
            "这一步只是把数据存好了，真正怎么利用这些数据生成更好的回复，是下一层逻辑的事。",
        },
      ],
      afterFinish: [
        "完成后，你的机器人已经不再是“一问一答即失忆”的脚本，而是一个能携带短期上下文的 CLI 程序。",
        `接下来做「${nextTitle ?? "插件命令"}」时，就可以把普通聊天和斜杠命令放进同一个调度入口了。`,
      ],
      codeSnippet: {
        title: "bot/history.py + bot/main.py",
        lang: "python",
        code: `# bot/history.py
MAX_HISTORY = 6


def append_message(history: list[dict], role: str, content: str) -> None:
    history.append({"role": role, "content": content})
    if len(history) > MAX_HISTORY:
        del history[:-MAX_HISTORY]


def format_history(history: list[dict]) -> str:
    return "\\n".join(f"{item['role']}: {item['content']}" for item in history)


# bot/main.py
from history import append_message, format_history


def build_reply(user_text: str, history: list[dict]) -> str:
    context = format_history(history[:-1])
    if not context:
        return f"这是你的第一句输入：{user_text}"
    return f"结合前文，我看到你刚才说了：{user_text}\\n---\\n{context}"


history: list[dict] = []
append_message(history, "user", line)
reply = build_reply(line, history)
append_message(history, "assistant", reply)
print(reply)`,
      },
    },
    {
      summary:
        "这一步要把 `/time`、`/echo` 这类内置命令从主循环里拆出去，做成真正的 command dispatcher。这样主循环只负责判断是不是命令，具体执行交给 `bot/commands/` 下的模块。",
      objectives: [
        "建立 `/命令名 参数` 的统一输入格式。",
        "在 `bot/commands/__init__.py` 中做命令分发，而不是在 `main.py` 里堆 if/else。",
        "至少实现 `/time` 和 `/echo` 两个插件命令，并处理未知命令。",
      ],
      focusFiles: [
        {
          path: "bot/main.py",
          detail: "主循环只判断是否为命令输入，并决定是交给 dispatcher 还是走普通聊天流程。",
        },
        {
          path: "bot/commands/__init__.py",
          detail: "放统一的 `dispatch_command()`，把命令名映射到具体处理函数。",
        },
        {
          path: "bot/commands/time_cmd.py / bot/commands/echo_cmd.py",
          detail: "每个命令各写一个模块，保证扩展新命令时不会碰主循环。",
        },
      ],
      preparation: [
        "先约定命令一律以 `/` 开头，例如 `/time`、`/echo 你好`。",
        "基础命令 `exit` / `quit` / `clear` 仍然保留在主循环最前面，不强行并到插件系统里。",
        "每个命令函数尽量只接收 `args`，返回字符串结果，保持接口统一。",
        "未知命令要有友好提示，这本身就是学习体验的一部分。",
      ],
      actionPlan: [
        {
          title: "先把命令识别从主循环里抽出来",
          detail:
            "在 `main.py` 中加一段统一入口：`handled, result = dispatch_command(line)`。如果 `handled` 为真，就打印结果并继续下一轮；否则再走普通聊天回复。",
        },
        {
          title: "在 commands/__init__.py 中维护命令表",
          detail:
            "用一个字典把 `time`、`echo` 等命令名映射到处理函数。之后新增命令时，只需要新增模块并注册，不用再改主循环。",
        },
        {
          title: "把每个命令拆成独立模块",
          detail:
            "`time_cmd.py` 只负责返回当前时间，`echo_cmd.py` 只负责回显参数。学生在这里能真正理解“模块化扩展”而不是“写很多 if”。",
        },
        {
          title: "把未知命令也纳入统一返回",
          detail:
            "不要直接抛异常。若命令不存在，dispatcher 应返回 `True, '未知命令：/xxx'`，让主循环统一打印。",
        },
        {
          title: "回归测试聊天分支和命令分支",
          detail:
            "至少试 4 种情况：普通输入、`/time`、`/echo hello world`、`/notfound`。确保命令逻辑没有把聊天逻辑干扰坏。",
        },
      ],
      checks: [
        "主循环里不再直接写 `/time`、`/echo` 的细节逻辑。",
        "`dispatch_command()` 能区分“不是命令输入”和“是命令但执行失败/未知命令”。",
        "新增命令时，只需要新增模块并注册映射。",
        "普通聊天输入仍然走原来的 `build_reply()` 分支，没有被命令系统抢走。",
      ],
      mistakes: [
        {
          title: "把插件命令写回 main.py",
          detail:
            "这样扩展第三个、第四个命令时就会重新回到巨型 if/else。dispatcher 的意义就是把扩展点收口。",
        },
        {
          title: "命令函数接口不统一",
          detail:
            "如果有的命令收 `text`，有的收 `args`，有的直接 print，会导致 dispatcher 很快变复杂。统一返回字符串最稳。",
        },
        {
          title: "未知命令直接抛异常",
          detail:
            "这类输入其实是正常用户行为，不应该当程序错误处理，而应该给出友好提示。",
        },
      ],
      afterFinish: [
        "完成后，你已经把聊天分支和命令分支拆开了，整个 CLI 的扩展性会明显提升。",
        `最后进入「${nextTitle ?? "异常与日志"}」时，只需要围绕现有主循环和 dispatcher 补稳定性，不需要再改架构。`,
      ],
      codeSnippet: {
        title: "bot/commands/__init__.py + bot/main.py",
        lang: "python",
        code: `# bot/commands/time_cmd.py
from datetime import datetime


def run(args: list[str]) -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


# bot/commands/echo_cmd.py
def run(args: list[str]) -> str:
    return " ".join(args) if args else "请在 /echo 后输入内容。"


# bot/commands/__init__.py
from .echo_cmd import run as run_echo
from .time_cmd import run as run_time


def dispatch_command(text: str) -> tuple[bool, str]:
    if not text.startswith("/"):
        return False, ""

    parts = text.split()
    name = parts[0][1:]
    args = parts[1:]
    table = {"time": run_time, "echo": run_echo}
    handler = table.get(name)

    if handler is None:
        return True, f"未知命令：/{name}"

    return True, handler(args)


# bot/main.py
handled, result = dispatch_command(line)
if handled:
    print(result)
    continue`,
      },
    },
    {
      summary:
        "最后一步不是再加一个新功能，而是把这个 CLI 项目从“能跑”提升到“出错也能继续演示、也方便排查”。核心是把日志和用户提示分开处理。",
      objectives: [
        "给项目加一个独立的 logger 配置，而不是临时 `print(error)`。",
        "把每轮处理包进 `try/except`，保证异常不会直接打崩主循环。",
        "对用户返回友好提示，对开发者保留完整日志。",
      ],
      focusFiles: [
        {
          path: "bot/logger.py",
          detail: "集中初始化 logging，统一日志级别、输出格式和日志文件位置。",
        },
        {
          path: "bot/main.py",
          detail: "在主循环里接入 logger，并把命令处理和聊天处理包进统一的异常保护层。",
        },
      ],
      preparation: [
        "先决定日志输出到哪里，例如 `logs/bot.log`。",
        "用户看到的错误提示要短、友好、能继续操作；日志则要保留完整堆栈。",
        "这一层处理的是“程序稳定性”，不是再去改聊天逻辑本身。",
        "建议主动制造一次错误来验证日志是否真的写入文件。",
      ],
      actionPlan: [
        {
          title: "先单独建 logger.py",
          detail:
            "不要在 `main.py` 里临时调用 `logging.basicConfig()` 了事。把日志初始化收进 `bot/logger.py`，后面任何模块都可以直接复用同一个 logger。",
        },
        {
          title: "把一轮输入处理包进 try/except",
          detail:
            "注意异常捕获的位置：不要把 `input()` 和退出逻辑都吞掉，而是把“命令分发 + 回复生成 + 历史写入”这一整段作为核心业务保护起来。",
        },
        {
          title: "区分用户提示和开发日志",
          detail:
            "对终端用户只输出“抱歉，这次处理失败了，请稍后重试”；对日志使用 `logger.exception(...)` 保留完整堆栈。两者目的完全不同。",
        },
        {
          title: "记录关键行为日志",
          detail:
            "除了异常日志，也可以记录命令调用、程序启动、退出等关键事件。这样学生能真正理解“日志不是只在出错时才有用”。",
        },
        {
          title: "做一次故障演练",
          detail:
            "故意让某个命令抛错，或者在回复函数里制造异常。验证两件事：用户端能继续使用，`logs/bot.log` 里能看到完整问题。",
        },
      ],
      checks: [
        "程序出错后不会直接退出到系统终端，而是能继续下一轮输入。",
        "`logs/bot.log` 会实际生成，并写入异常信息。",
        "用户端错误提示简洁友好，没有直接把堆栈甩出来。",
        "基础命令、上下文、插件命令在加上日志后仍然正常工作。",
      ],
      mistakes: [
        {
          title: "except 后只 print 一句错误",
          detail:
            "这样学生表面上看见了提示，但你自己完全丢掉了排查线索。日志一定要保留完整异常信息。",
        },
        {
          title: "把所有异常都吞掉却不记录",
          detail:
            "这会让程序看起来“很稳定”，但一旦真出问题你根本不知道哪里坏了。",
        },
        {
          title: "把用户输入原样写进异常堆栈之外的敏感日志",
          detail:
            "如果后面接真实模型或敏感信息，日志内容要有边界意识，别什么都无脑记录。",
        },
      ],
      afterFinish: [
        "完成后，这个项目就不只是一个练手脚本，而是一个结构清晰、可扩展、出错也能继续运行的 Chatbot CLI。",
        "回到项目详情页后，你应该可以完整演示：循环输入、多轮记忆、`/time` `/echo` 命令，以及异常时的友好提示。",
      ],
      codeSnippet: {
        title: "bot/logger.py + bot/main.py",
        lang: "python",
        code: `# bot/logger.py
import logging
from pathlib import Path


LOG_DIR = Path("logs")
LOG_DIR.mkdir(exist_ok=True)

logging.basicConfig(
    filename=LOG_DIR / "bot.log",
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

logger = logging.getLogger("chatbot_cli")


# bot/main.py
from logger import logger


def main() -> None:
    logger.info("Chatbot CLI started")

    while True:
        try:
            line = input("> ").strip()
        except (EOFError, KeyboardInterrupt):
            logger.info("Chatbot CLI stopped by user")
            print("\\n再见！")
            break

        if not line:
            continue

        try:
            handled, result = dispatch_command(line)
            if handled:
                logger.info("command handled: %s", line)
                print(result)
                continue

            append_message(history, "user", line)
            reply = build_reply(line, history)
            append_message(history, "assistant", reply)
            print(reply)
        except Exception:
            logger.exception("failed to handle input: %s", line)
            print("抱歉，这次处理失败了，请稍后重试。")`,
      },
    },
  ];

  return lessons[stepIndex] ?? null;
}

function buildChatbotCliLessonSimple(project: ProjectDetail, stepIndex: number): ProjectStepLesson | null {
  if (project.title !== "聊天机器人 CLI") return null;

  const nextTitle = project.steps[stepIndex + 1]?.title;

  const lessons: ProjectStepLesson[] = [
    {
      summary: "先把 CLI 主循环跑通。学生这一关先学会持续读取输入、处理退出和清屏，再谈更复杂的聊天能力。",
      objectives: ["写出最小可运行的输入输出循环。", "处理空输入、退出、清屏这几个基础分支。", "先用简单回复函数把流程跑通。"],
      focusFiles: [{ path: "bot/main.py", detail: "入口文件先稳定下来，后面的记忆、命令、日志都会从这里接入。" }],
      preparation: ["先确定运行方式，例如 `python bot/main.py`。", "这一关只做命令行闭环，不接上下文和插件。", "先接受回复很简单，当前目标是把结构搭稳。"],
      actionPlan: [
        { title: "先写 while 循环", detail: "每轮先读输入，再决定退出、清屏还是回复。" },
        { title: "把基础命令放前面", detail: "优先判断空输入、`exit`、`quit`、`clear`，主流程会更清楚。" },
        { title: "最后调用 reply()", detail: "只要不是基础命令，就把文本交给回复函数并打印。" },
      ],
      checks: ["输入普通文本会得到回复。", "输入 `exit` 或 `quit` 会结束程序。", "输入 `clear` 后不会继续走回复逻辑。"],
      mistakes: [
        { title: "第一步就接模型", detail: "这样会把交互骨架和模型逻辑混在一起，学生很难看清每层职责。" },
        { title: "把所有逻辑都塞进主循环", detail: "后面一加上下文和命令，主循环很快就会变乱。" },
      ],
      afterFinish: ["做完后，你应该已经能完整演示一次“输入一句话并收到回复”的流程。", `下一步就可以进入“${nextTitle ?? "上下文记忆"}”，开始让程序记住最近几轮内容。`],
      codeSnippet: {
        title: "bot/main.py",
        lang: "python",
        code: `import os


def reply(text: str) -> str:
    return f"收到：{text}"


while True:
    line = input("> ").strip()
    if not line:
        continue
    if line in {"exit", "quit"}:
        print("再见！")
        break
    if line == "clear":
        os.system("cls" if os.name == "nt" else "clear")
        continue
    print(reply(line))`,
      },
    },
    {
      summary: "这一关开始让机器人记住最近几轮内容。重点不是多存几句话，而是把历史记录整理成清楚的数据结构。",
      objectives: ["建立 `history` 列表。", "把追加和裁剪历史的逻辑独立出来。", "让回复函数开始接收历史上下文。"],
      focusFiles: [
        { path: "bot/history.py", detail: "这里负责写入历史和控制长度，是上下文记忆的核心。" },
        { path: "bot/main.py", detail: "这里负责在每轮对话时按顺序写入 user 和 assistant 消息。" },
      ],
      preparation: ["先决定历史格式，推荐 `{ role, content }`。", "只保留最近几条，不做长期存储。", "记得 user 和 assistant 两类消息都要保存。"],
      actionPlan: [
        { title: "先写 add()", detail: "把追加消息和裁剪长度封装到一个小函数里。" },
        { title: "主循环里先存 user", detail: "先记录学生输入，再生成回复。" },
        { title: "打印后再存 assistant", detail: "这样历史顺序才和真实对话一致。" },
      ],
      checks: ["history 中同时有 `user` 和 `assistant` 两种角色。", "长度超过上限时最旧记录会被裁掉。", "回复函数现在能接收到 history。"],
      mistakes: [
        { title: "只存用户消息", detail: "只记 user 不记 assistant，后面展示上下文会断掉。" },
        { title: "无限累积历史", detail: "短期能跑，后面一接模型就会很快失控。" },
      ],
      afterFinish: ["做完后，程序就不再是单轮问答，而是有了最基础的多轮记忆。", `下一步进入“${nextTitle ?? "插件命令"}”时，就可以把聊天和命令都接进同一个循环。`],
      codeSnippet: {
        title: "bot/history.py + bot/main.py",
        lang: "python",
        code: `# bot/history.py
MAX_HISTORY = 4


def add(history: list[dict], role: str, content: str) -> list[dict]:
    history.append({"role": role, "content": content})
    return history[-MAX_HISTORY:]


# bot/main.py
history: list[dict] = []
history = add(history, "user", line)
reply = build_reply(history)
history = add(history, "assistant", reply)`,
      },
    },
    {
      summary: "这一关把普通聊天和斜杠命令分开。目标不是做复杂插件系统，而是让主循环别再堆满 if/else。",
      objectives: ["识别以 `/` 开头的命令。", "把命令判断收敛到一个 dispatch 函数里。", "保留普通聊天路径。"],
      focusFiles: [
        { path: "bot/commands.py", detail: "这里先放最小的命令分发表和处理逻辑。" },
        { path: "bot/main.py", detail: "主循环只负责调用 dispatch，再决定是否继续聊天。" },
      ],
      preparation: ["先只做两个命令，例如 `/time` 和 `/echo hello`。", "约定命令格式比一开始追求多功能更重要。", "保持普通文本输入仍然能走原来的回复逻辑。"],
      actionPlan: [
        { title: "先识别命令输入", detail: "规定以 `/` 开头的内容才进入命令分支。" },
        { title: "再写 dispatch()", detail: "由它统一返回命令结果或 `None`，主循环不关心细节。" },
        { title: "给未知命令兜底", detail: "学生输错命令时要有提示，而不是直接报错。" },
      ],
      checks: ["输入 `/time` 会命中命令分支。", "输入普通文本时不会被命令系统拦住。", "未知命令会返回友好提示。"],
      mistakes: [
        { title: "把每个命令都写回主循环", detail: "这样命令一多，主循环马上又会变成大杂烩。" },
        { title: "命令函数返回风格不统一", detail: "最好都统一返回字符串，终端层只负责显示。" },
      ],
      afterFinish: ["做完后，CLI 的扩展点就出来了，新命令不需要每次都改一堆地方。", `最后再进入“${nextTitle ?? "异常与日志"}”，把整条链路补稳。`],
      codeSnippet: {
        title: "bot/commands.py + bot/main.py",
        lang: "python",
        code: `from datetime import datetime


def dispatch(text: str) -> str | None:
    if text == "/time":
        return datetime.now().strftime("%H:%M")
    if text.startswith("/echo "):
        return text[6:]
    if text.startswith("/"):
        return "未知命令"
    return None


result = dispatch(line)
if result is not None:
    print(result)
    continue`,
      },
    },
    {
      summary: "最后一关补的是稳定性。学生要学会区分“给用户看的提示”和“给开发者排查的日志”。",
      objectives: ["给项目加一个最小 logger。", "用 `try/except` 保护回复流程。", "报错时继续运行，而不是直接崩掉。"],
      focusFiles: [
        { path: "bot/logger.py", detail: "这里放日志初始化，让日志配置别散在业务代码里。" },
        { path: "bot/main.py", detail: "这里包住回复调用，出异常时写日志并给用户提示。" },
      ],
      preparation: ["先约定日志文件位置，例如 `logs/bot.log`。", "用户提示要短，日志内容要完整。", "建议主动制造一次错误来验证日志是否真的生效。"],
      actionPlan: [
        { title: "先把 logger 建出来", detail: "让日志初始化有独立位置，后面别再临时 `print(error)`。" },
        { title: "再包住回复逻辑", detail: "把真正容易出错的部分放进 `try/except`。" },
        { title: "区分两种输出", detail: "终端给学生友好提示，日志给开发者排查信息。" },
      ],
      checks: ["出错后程序不会直接结束。", "日志文件里能看到异常记录。", "用户看到的是简短提示，而不是整段堆栈。"],
      mistakes: [
        { title: "只 print 错误不写日志", detail: "这样学生看到报错了，但你自己没有任何排查线索。" },
        { title: "把所有异常都吞掉", detail: "表面稳定，实际上问题被藏起来，后面更难查。" },
      ],
      afterFinish: ["做完后，这个 CLI 就不只是演示脚本，而是更像真实项目的小程序。", "回到项目页时，你应该能完整演示：输入、记忆、命令、报错提示都正常工作。"],
      codeSnippet: {
        title: "bot/logger.py + bot/main.py",
        lang: "python",
        code: `# bot/logger.py
import logging

logging.basicConfig(filename="logs/bot.log", level=logging.INFO)
logger = logging.getLogger("bot")


# bot/main.py
try:
    reply = build_reply(line)
    print(reply)
except Exception:
    logger.exception("reply failed")
    print("这次处理失败了，请重试。")`,
      },
    },
  ];

  return lessons[stepIndex] ?? null;
}

function buildProjectAwareLesson(project: ProjectDetail, stepIndex: number): ProjectStepLesson | null {
  const step = project.steps[stepIndex];
  if (!step) return null;

  const previousStep = project.steps[stepIndex - 1];
  const nextStep = project.steps[stepIndex + 1];
  const structureHints = extractStructureHints(project.rich.structureDiagram);
  const snippet = buildTeachingSnippet(project, step, stepIndex, pickSnippet(project, step));
  const focusFiles = inferFocusFiles(project, step, structureHints, snippet);
  const techPoints = extractTechPoints(project.rich.techStackDetail);
  const runCommand = inferRunCommand(project, structureHints);
  const primarySurface = focusFiles[0]?.path ?? "当前项目主模块";
  const secondarySurface = focusFiles[1]?.path ?? "相关辅助模块";

  return {
    summary:
      `在 ${project.title} 里，这一步对应「${step.title}」。你不是单独写一段孤立代码，而是要围绕 ${primarySurface}` +
      ` 把“${step.detail}”真正接到项目现有结构里，确保它能为${nextStep ? `下一步「${nextStep.title}」` : "最终交付"}直接服务。`,
    objectives: [
      `把 ${step.detail} 落到 ${project.title} 当前的真实结构中，而不是只写示例代码。`,
      `优先理顺 ${primarySurface}${focusFiles[1] ? ` 和 ${secondarySurface}` : ""} 之间的数据流或调用关系。`,
      nextStep ? `为下一步「${nextStep.title}」保留清晰接口，避免后面返工。` : `把这一层实现收稳，为整个项目的联调与交付收尾。`,
    ],
    focusFiles,
    preparation: [
      `先用 ${runCommand} 把 ${project.title} 跑起来，确认你改动前的基线状态。`,
      structureHints.length ? `先走读项目结构：${structureHints.join(" / ")}。` : "先定位项目入口、核心模块和承载当前步骤的代码位置。",
      techPoints.length ? `当前步骤最相关的技术面：${techPoints.join("；")}。` : `先回看 ${project.title} 的技术栈和交付目标，别脱离项目本身写实现。`,
      snippet ? `先通读参考代码「${snippet.title}」，理解它在当前步骤里的作用，再决定怎么接到真实项目结构。` : "先明确这一小步的输入、输出和验证方式，再开始写代码。",
      step.tip ? `实现时记住这个项目自己的提示：${step.tip}` : `开始前先确认这一步完成后，学生应该能亲自演示什么效果。`,
    ],
    actionPlan: [
      {
        title: "先定位主改动面，不要一上来全局开写",
        detail:
          `优先打开 ${primarySurface}${focusFiles[1] ? `，再看 ${secondarySurface}` : ""}。先弄清这一步是落在入口、界面、接口还是数据层，再决定从哪里下手。`,
      },
      {
        title: "围绕当前步骤把最小闭环做出来",
        detail:
          `当前步骤的明确任务是：${step.detail}。先把最小闭环写通，让项目里至少有一条真实路径能跑到这里，而不是只写半成品函数。`,
      },
      {
        title: "把示例代码接回真实项目结构",
        detail:
          snippet
            ? `参考「${snippet.title}」里的写法，但不要停留在示例层。要把它真正接回 ${primarySurface}${focusFiles[1] ? ` 或 ${secondarySurface}` : ""}，让现有项目代码能调用到它。`
            : `把这一步拆成明确的函数、组件或模块，挂回 ${primarySurface}，保证后续步骤能继续叠加。`,
      },
      {
        title: "验证当前步骤的项目效果",
        detail:
          `改完后重新执行 ${runCommand}，亲自验证「${step.title}」已经在 ${project.title} 中真实生效。不要只看类型通过或页面能打开。`,
      },
      {
        title: "回头整理边界，再衔接下一步",
        detail:
          nextStep
            ? `确认命名、状态字段、返回结构已经稳定，然后再进入下一步「${nextStep.title}」。这样后续扩展时不需要推倒重来。`
            : `这是项目后段收尾的一步，改完后要顺手整理接口、命名和验证记录，为最终展示做准备。`,
      },
    ],
    checks: [
      `你可以指出 ${primarySurface}${focusFiles[1] ? ` 和 ${secondarySurface}` : ""} 里分别承担了什么职责，而不是只说“我把功能写好了”。`,
      `使用 ${runCommand} 或对应运行方式时，「${step.title}」已经能在 ${project.title} 里被真实触发和演示。`,
      snippet ? `你能解释参考代码「${snippet.title}」和当前项目真实实现之间的关系，而不是简单复制。` : `这一步的核心逻辑已经被放进合适模块，而不是临时堆在一个大函数里。`,
      nextStep ? `现在的实现已经能自然衔接下一步「${nextStep.title}」，没有明显的结构性阻碍。` : "这一步完成后，项目已经具备进入最终联调或展示阶段的基础。",
    ],
    mistakes: [
      {
        title: "脱离项目结构单写示例代码",
        detail:
          `如果只把逻辑写成孤立 demo，没有真正接回 ${primarySurface}${focusFiles[1] ? ` / ${secondarySurface}` : ""}，学生学到的就不是项目开发，而只是片段练习。`,
      },
      {
        title: "一步里同时改太多层",
        detail:
          `当前只聚焦「${step.title}」。先把这一步的主链路稳住，再去改下一层；否则 ${project.title} 很快会变成到处都是半成品。`,
      },
      {
        title: "忽略项目自己的提示和边界",
        detail:
          step.tip
            ? `这一步已经明确提醒你：${step.tip}。如果忽略这个边界，后面十有八九会返工。`
            : previousStep
            ? `这一步必须承接上一步「${previousStep.title}」的结果，别把前面的结构推翻重来。`
            : `开始阶段最容易犯的错是骨架没立稳就继续堆功能，结果后面每一步都在返工。`,
      },
    ],
    afterFinish: [
      `完成后，你应该能用 ${project.title} 自己的代码结构，把「${step.title}」从入口到结果完整讲一遍。`,
      nextStep ? `然后再进入「${nextStep.title}」，继续沿着同一套项目结构往下推进。` : `接下来回到项目详情页做一次整体联调，确保所有步骤串起来就是一个完整作品。`,
    ],
    codeSnippet: snippet,
  };
}

const builders: LessonBuilder[] = [
  {
    test: /命令行|交互|repl/i,
    build: (ctx) => ({
      summary: "这一小步要先把命令行程序跑成一个真正可交互的 REPL 循环，让学生可以持续输入、看到输出，并能正常退出。",
      objectives: [
        "写出最小可运行的输入输出循环。",
        "支持至少一种退出命令，并处理空输入。",
        "把“读取输入”和“处理命令”分开，方便后面接上下文记忆。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先让程序持续读取用户输入",
          detail: "先别接复杂逻辑，只要做到启动后能反复读取输入，并把结果打印出来，就已经完成了这一步的基础骨架。",
        },
        {
          title: "补上最基础的内置命令",
          detail: "至少实现 `exit` / `quit` 退出；如果你愿意，也可以补 `clear` 或 `help`。关键是让学生理解“命令分支”和“普通输入分支”要分开处理。",
        },
        {
          title: "把业务逻辑抽成单独函数",
          detail: "不要把所有处理都写在 `while True` 里。推荐单独写一个 `handle_input()` 或 `dispatch_command()`，主循环只负责读输入和打印结果。",
        },
        {
          title: "处理空输入和格式清洗",
          detail: "对输入做 `strip()`，遇到空字符串时给出轻提示或直接跳过。这样程序的交互体验会稳定很多。",
        },
        {
          title: "手动跑一遍完整会话",
          detail: "至少测试：普通输入、空输入、退出命令、未知命令。确保每一种输入都有明确反馈，而不是程序卡住或直接报错。",
        },
      ],
      checks: [
        "程序启动后可以连续输入多轮内容，不会执行一次就结束。",
        "输入 `exit` 或 `quit` 能优雅退出。",
        "主循环里没有塞进太多业务逻辑，核心处理函数是独立的。",
        "学生能清楚说出：主循环负责什么，处理函数负责什么。",
      ],
      mistakes: [
        {
          title: "把所有逻辑都写进死循环",
          detail: "这样一到第二步做上下文记忆时就会很难改。主循环保持薄一点，后面扩展更顺手。",
        },
        {
          title: "没有处理空输入",
          detail: "学生一旦按下回车看到报错，会很难判断问题出在哪里。空输入应当直接跳过或给提示。",
        },
        {
          title: "退出逻辑太随意",
          detail: "退出前最好打印一句结束提示，帮助学生理解程序生命周期已经结束。",
        },
      ],
      afterFinish: [
        "完成后，学生应该能亲自演示一段完整的命令行对话流程。",
        `下一步就可以进入「${ctx.nextStep?.title ?? "后续步骤"}」，把每轮对话内容真正存起来。`,
      ],
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /上下文|记忆|历史/i,
    build: (ctx) => ({
      summary: "这一小步要把对话从“单轮输入输出”升级成“能记住最近几轮内容”的状态系统，为真正的聊天体验打底。",
      objectives: [
        "确定历史消息的数据结构。",
        "在每轮对话后正确追加用户与助手消息。",
        "限制历史长度，避免上下文无限增长。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先定义历史记录的数据结构",
          detail: "推荐使用数组保存消息对象，例如 `role + content`。先确定结构，再去想怎么增删改，这样后面扩展最稳。",
        },
        {
          title: "每轮交互都写入历史",
          detail: "用户发言和程序回复都要入库，不能只记一边。这样后续模型调用或命令处理才能拿到完整上下文。",
        },
        {
          title: "把最近几轮历史送进处理函数",
          detail: "如果后面会接模型或回复生成函数，就把最近 N 条消息作为参数传进去，而不是只传当前输入。",
        },
        {
          title: "实现历史长度上限",
          detail: "限制只保留最近几轮，既能让学生理解“窗口”的概念，也能避免输出越来越慢、日志越来越长。",
        },
        {
          title: "验证历史是否真的生效",
          detail: "连续输入 3 到 5 轮内容，观察程序是否能基于前文做出更连贯的响应，同时确认最老的数据会被淘汰。",
        },
      ],
      checks: [
        "历史记录结构统一，用户消息和助手消息字段一致。",
        "连续多轮对话后，程序拿到的不只是当前这一句输入。",
        "当历史超过上限时，最旧内容会被正确移除。",
        "刷新或重新启动后的表现，符合你设计的记忆策略。",
      ],
      mistakes: [
        {
          title: "只存文本，不存角色",
          detail: "如果没有 `user` / `assistant` 之类的角色区分，后面拼装上下文时会非常混乱。",
        },
        {
          title: "无限追加历史",
          detail: "短期看能跑，长期一定会让上下文臃肿，尤其是接模型时更明显。",
        },
        {
          title: "在多个地方偷偷修改同一份历史",
          detail: "建议把“读历史”和“写历史”集中管理，避免状态不一致。",
        },
      ],
      afterFinish: [
        "完成后，学生应该能解释最近几轮对话是如何被保存、读取和裁剪的。",
        `接着就可以做「${ctx.nextStep?.title ?? "后续命令扩展"}」，把普通聊天和内置命令放到同一套分发流程里。`,
      ],
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /插件|命令|dispatcher/i,
    build: (ctx) => ({
      summary: "这一小步要让程序学会识别和分发内置命令，把不同功能拆成可扩展的小插件，而不是全部写死在 if/else 里。",
      objectives: [
        "建立统一的命令入口和分发结构。",
        "让新增命令只需要注册，不需要反复改主流程。",
        "为天气、时间等功能留出清晰扩展位。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先约定命令格式",
          detail: "例如 `/time`、`/weather 北京` 或 `help`。先把格式定清楚，学生才能理解后面为什么要做 dispatcher。",
        },
        {
          title: "写一个命令分发表",
          detail: "可以用对象或字典把命令名映射到处理函数。主流程只负责解析命令名和参数，不负责执行每个细节。",
        },
        {
          title: "每个命令拆成独立函数",
          detail: "例如 `handleTime()`、`handleWeather()`。这样学生会更容易理解“功能模块化”而不是“一个函数包打天下”。",
        },
        {
          title: "处理未知命令和帮助信息",
          detail: "如果命令不存在，就返回友好提示；如果用户输入 `help`，就列出当前可用命令。这个体验非常重要。",
        },
        {
          title: "用两三个命令做演示回归",
          detail: "至少试一遍正常命令、错误命令、带参数命令，确认 dispatcher 真正把解析和执行职责分开了。",
        },
      ],
      checks: [
        "新增一个命令时，不需要重写主循环。",
        "未知命令有明确提示，而不是直接报错。",
        "命令处理函数命名清晰，参数也能看懂。",
        "普通聊天输入和命令输入的分支边界清楚。",
      ],
      mistakes: [
        {
          title: "命令解析和命令执行混在一起",
          detail: "一旦命令变多，主流程会迅速失控。最好先解析，再按名字分发给不同函数。",
        },
        {
          title: "命令返回格式不统一",
          detail: "建议所有命令都返回字符串或统一结构，后续输出层会更好维护。",
        },
        {
          title: "没有保留扩展点",
          detail: "如果你写一个新命令还要修改三四处代码，就说明结构还可以继续收敛。",
        },
      ],
      afterFinish: [
        "完成后，学生应该能自己新增一个简单命令，而不是只会照着已有命令改。",
        `下一步就可以做「${ctx.nextStep?.title ?? "异常与日志"}」，让这些命令在失败时也能稳定反馈。`,
      ],
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /异常|日志|错误/i,
    build: (ctx) => ({
      summary: "这一小步的目标不是“让错误消失”，而是让错误出现时程序仍然可理解、可排查、可恢复。",
      objectives: [
        "区分给学生看的提示和给开发者看的日志。",
        "避免程序因为一个异常直接崩掉。",
        "记录关键上下文，方便后续定位问题。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先找出最可能出错的位置",
          detail: "例如输入解析、命令执行、网络请求、文件读写等，把这些点先圈出来，再决定哪里该 try/catch。",
        },
        {
          title: "统一用户提示文案",
          detail: "学生看到错误时需要知道“出了什么问题、下一步该怎么做”，而不是只看到一串难懂的异常堆栈。",
        },
        {
          title: "给关键流程加日志",
          detail: "日志至少要能说明：发生在什么命令、什么输入、什么阶段。这样你回头看日志时才知道问题在哪。",
        },
        {
          title: "把异常处理集中起来",
          detail: "不要每个地方都零散地 `print(error)`。把记录日志、包装提示、决定是否继续运行这些动作收拢起来。",
        },
        {
          title: "主动制造一次错误做演练",
          detail: "比如输入非法参数或让某个命令抛错，确认程序会给出友好反馈，同时日志里能留下足够线索。",
        },
      ],
      checks: [
        "程序遇到异常时不会直接无声退出。",
        "用户提示能看懂，开发日志也能看懂。",
        "关键异常路径至少被手动触发测试过一次。",
        "日志记录的位置稳定，不会丢失上下文。",
      ],
      mistakes: [
        {
          title: "把堆栈直接甩给学生",
          detail: "学生需要的是下一步行动建议，不是技术细节全量输出。",
        },
        {
          title: "只提示失败，不记录原因",
          detail: "没有日志的错误等于没法复盘，后面很难持续改进。",
        },
        {
          title: "异常处理过度吞错",
          detail: "不能什么都 `except: pass`。失败可以被接住，但信息不能丢。",
        },
      ],
      afterFinish: [
        "完成后，你的项目应该在出错时依然能继续教学和演示，而不是一报错就中断。",
        "如果这已经是最后一步，就回到项目详情页把整个项目从头到尾联调一遍。",
      ],
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /初始化|结构|骨架|搭建|画布|网格|需求|模型设计/i,
    build: (ctx) => ({
      summary: "这一小步主要是在搭项目骨架或定义核心结构。只要骨架清楚，后面的功能开发就会顺很多。",
      objectives: [
        "明确本步要落下哪些文件、模块或数据结构。",
        "把项目主流程的骨架先搭出来。",
        "为后续步骤保留稳定的命名和扩展空间。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先画出这一步要新增的结构",
          detail: "不用急着写代码，先列出你要增加的文件、组件、模块或数据表，让学生先理解整体地图。",
        },
        {
          title: "搭出最小骨架",
          detail: "只创建入口、占位函数、基本类型或页面框架，确保项目结构先站起来。",
        },
        {
          title: "把关键命名统一",
          detail: "变量、函数、文件夹、数据字段现在就统一好，后面越往后改成本越高。",
        },
        {
          title: "留出扩展接口",
          detail: "如果下一步要接 API、补状态或添加业务逻辑，现在就提前把参数和模块边界留出来。",
        },
        {
          title: "做一次结构级自检",
          detail: "确认目录结构、模块职责和命名都说得清楚，学生一看就知道项目各部分大致负责什么。",
        },
      ],
      checks: baseChecks(ctx),
      mistakes: baseMistakes(ctx),
      afterFinish: baseAfterFinish(ctx),
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /api|接入|请求|上传|抓取|获取|预测|行情|接口/i,
    build: (ctx) => ({
      summary: "这一小步通常是在把外部数据或服务真正接进项目。重点不是“调通一次”，而是形成稳定、可处理失败的接入层。",
      objectives: [
        "把外部接口调用封装成清晰的函数或服务层。",
        "确认输入参数、返回数据和异常情况都能被处理。",
        "让学生理解请求成功与失败时程序分别怎么走。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先看清接口输入和输出",
          detail: "先确认要传什么参数、能拿回什么字段、哪些字段是必填，再开始写代码。",
        },
        {
          title: "封装请求函数",
          detail: "不要把请求逻辑直接散落在页面或主流程里。先收口成一个函数，后面调试、替换、测试都更容易。",
        },
        {
          title: "先处理成功路径",
          detail: "先保证拿到正确返回后能更新界面、状态或结果对象，再继续补失败分支。",
        },
        {
          title: "补上失败与空数据处理",
          detail: "接口最常见的问题就是超时、返回为空、参数错误。把这些情况处理好，学生就不会一遇到异常就不知道怎么办。",
        },
        {
          title: "做最少一次真实联调",
          detail: "不要只靠假数据。至少跑一次真实请求，确认路径、参数和字段名都没有写错。",
        },
      ],
      checks: baseChecks(ctx),
      mistakes: baseMistakes(ctx),
      afterFinish: baseAfterFinish(ctx),
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /状态|渲染|持久化|本地存储|localstorage|ui|界面|列表|图表/i,
    build: (ctx) => ({
      summary: "这一小步通常涉及状态管理、界面展示或本地数据持久化。重点是让数据流向清楚，页面能稳定反映真实状态。",
      objectives: [
        "明确状态存在哪里、谁来更新、谁来消费。",
        "让界面变化和数据变化保持一致。",
        "避免刷新、切换条件或空数据时出现混乱。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先列出要维护的状态",
          detail: "把 loading、data、error、筛选条件、输入值等状态先列出来，学生会更容易理解页面为什么会变化。",
        },
        {
          title: "实现单向数据流",
          detail: "先保证状态更新后，界面一定会跟着变化；不要又改 DOM 又改状态，让逻辑分叉。",
        },
        {
          title: "处理刷新和初始化",
          detail: "如果这一步涉及本地存储或持久化，就要明确初始化从哪里读数据、更新后什么时候写回去。",
        },
        {
          title: "补齐空态和边界态",
          detail: "比如没有数据时显示什么、加载中显示什么、失败时显示什么，这些都是学生需要学会的真实页面状态。",
        },
        {
          title: "站在用户视角操作一遍",
          detail: "新增、删除、刷新、筛选、切换状态都试一下，确认页面和数据始终同步。",
        },
      ],
      checks: baseChecks(ctx),
      mistakes: baseMistakes(ctx),
      afterFinish: baseAfterFinish(ctx),
      codeSnippet: ctx.snippet,
    }),
  },
  {
    test: /部署|发布|上线|压测/i,
    build: (ctx) => ({
      summary: "这一小步是把项目从“本地能跑”推进到“别人也能访问或验证”。重点是环境配置、上线检查和最基本的运维意识。",
      objectives: [
        "确认项目可以在目标环境稳定启动。",
        "把环境变量、构建命令和访问地址整理清楚。",
        "上线前做一轮最基础的回归验证。",
      ],
      preparation: basePreparation(ctx),
      actionPlan: [
        {
          title: "先梳理部署前提",
          detail: "把启动命令、构建命令、依赖版本、环境变量列清楚。没有这一步，后面部署平台上最容易翻车。",
        },
        {
          title: "在本地模拟生产环境",
          detail: "尽量先用接近生产的方式跑一次，例如构建后预览，看看是否还有只在开发环境有效的代码。",
        },
        {
          title: "配置平台与环境变量",
          detail: "把 API 地址、密钥、数据库连接等配置拆清楚，避免把敏感信息写死在代码里。",
        },
        {
          title: "上线后做关键路径回归",
          detail: "不要只看首页能打开就结束。至少试核心流程一遍，确认真正可用。",
        },
        {
          title: "记录上线结果与问题",
          detail: "把访问地址、已知问题、后续优化点写下来，这也是学生理解交付意识的一部分。",
        },
      ],
      checks: [
        "线上环境能正常打开，不只是构建通过。",
        "环境变量没有写死在源码里。",
        "至少完成过一次关键路径回归检查。",
        "学生知道本地运行和线上部署的差异在哪里。",
      ],
      mistakes: [
        {
          title: "部署前不做本地构建验证",
          detail: "开发模式能跑，不代表生产构建没问题。很多问题都藏在这一步。",
        },
        {
          title: "把配置和代码混在一起",
          detail: "地址、密钥、环境差异要抽离，否则切环境时会反复踩坑。",
        },
        {
          title: "上线后不回归",
          detail: "看见页面打开并不等于项目可用，至少要走一遍核心业务流程。",
        },
      ],
      afterFinish: baseAfterFinish(ctx),
      codeSnippet: ctx.snippet,
    }),
  },
];

export function buildProjectStepLesson(project: ProjectDetail, stepIndex: number): ProjectStepLesson | null {
  const step = project.steps[stepIndex];
  if (!step) return null;

  const customLesson = buildChatbotCliLessonSimple(project, stepIndex) ?? buildChatbotCliLesson(project, stepIndex);
  if (customLesson) return customLesson;

  const projectAwareLesson = buildProjectAwareLesson(project, stepIndex);
  if (projectAwareLesson) return projectAwareLesson;

  const ctx: GuideContext = {
    project,
    step,
    stepIndex,
    totalSteps: project.steps.length,
    previousStep: project.steps[stepIndex - 1],
    nextStep: project.steps[stepIndex + 1],
    structureHints: extractStructureHints(project.rich.structureDiagram),
    snippet: buildTeachingSnippet(project, step, stepIndex, pickSnippet(project, step)),
    difficultyLabel: difficultyLabel(project.difficulty),
  };

  const lessonText = `${step.title} ${step.detail} ${step.tip ?? ""}`;
  const matched = builders.find((builder) => builder.test.test(lessonText));

  if (matched) {
    const lesson = matched.build(ctx);
    return {
      ...lesson,
      preparation: lesson.preparation.length ? lesson.preparation : basePreparation(ctx),
      checks: lesson.checks.length ? lesson.checks : baseChecks(ctx),
      mistakes: lesson.mistakes.length ? lesson.mistakes : baseMistakes(ctx),
      afterFinish: lesson.afterFinish.length ? lesson.afterFinish : baseAfterFinish(ctx),
      codeSnippet: lesson.codeSnippet ?? ctx.snippet,
    };
  }

  return buildFallbackLesson(ctx);
}

export function buildProjectStepMeta(project: ProjectDetail, stepIndex: number) {
  const step = project.steps[stepIndex];
  if (!step) return null;

  const stepCount = project.steps.length;
  const previousStep = project.steps[stepIndex - 1];
  const nextStep = project.steps[stepIndex + 1];

  return {
    step,
    stepCount,
    previousStep,
    nextStep,
    difficultyLabel: difficultyLabel(project.difficulty),
  };
}

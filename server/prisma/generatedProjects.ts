/** 实战项目种子：30 个（25+），含 extraMeta（CSS 预览动效、五维雷达、技术栈、结构图、代码片段、完成展示、徽章） */

export type ProjectSeedRow = {
  title: string;
  description: string;
  language: string;
  difficulty: string;
  estimatedDays: number;
  tags: string;
  steps: string;
  githubUrl: string;
  previewUrl: string;
  coverEmoji: string;
  extraMeta: string;
};

type Radar = { tech: number; volume: number; breadth: number; practicality: number; fun: number };
type Snip = { title: string; lang: string; code: string };

const R = (tech: number, volume: number, breadth: number, practicality: number, fun: number): Radar => ({
  tech,
  volume,
  breadth,
  practicality,
  fun
});

function em(p: {
  previewVariant?: string;
  radar: Radar;
  techStackDetail: string;
  structureDiagram: string;
  codeSnippets: Snip[];
  completionShowcase: string;
  badge: { name: string; short: string; emoji: string };
}) {
  return JSON.stringify({
    previewVariant: p.previewVariant ?? "default",
    radar: p.radar,
    techStackDetail: p.techStackDetail,
    structureDiagram: p.structureDiagram,
    codeSnippets: p.codeSnippets.slice(0, 5),
    completionShowcase: p.completionShowcase,
    badge: p.badge
  });
}

function row(
  title: string,
  description: string,
  language: string,
  difficulty: string,
  estimatedDays: number,
  tags: string[],
  steps: { title: string; detail: string; tip?: string }[],
  coverEmoji: string,
  meta: string
): ProjectSeedRow {
  return {
    title,
    description,
    language,
    difficulty,
    estimatedDays,
    tags: JSON.stringify(tags),
    steps: JSON.stringify(steps),
    githubUrl: "",
    previewUrl: "",
    coverEmoji,
    extraMeta: meta
  };
}

export const projectSeed: ProjectSeedRow[] = [
  row(
    "天气查询App",
    "输入城市后实时展示天气、温度与未来趋势，练习 API 调用和状态管理。",
    "javascript",
    "beginner",
    5,
    ["API", "前端", "异步请求"],
    [
      { title: "初始化页面结构", detail: "搭建搜索框、天气信息卡片和错误提示区。", tip: "先完成静态布局再接接口。" },
      { title: "接入天气 API", detail: "通过 fetch/axios 请求天气接口并解析返回。", tip: "注意处理城市不存在和网络失败。" },
      { title: "状态与渲染", detail: "维护 loading/data/error 三种状态。", tip: "避免在数据为空时直接渲染字段。" },
      { title: "UI 优化", detail: "添加图标、背景渐变和响应式布局。", tip: "移动端宽度优先适配。" },
      { title: "发布部署", detail: "部署到 Vercel 或 Netlify。", tip: "把 API key 放到环境变量里。" }
    ],
    "🌤️",
    em({
      previewVariant: "default",
      radar: R(2, 2, 3, 5, 4),
      techStackDetail: "## 技术栈\n- **Vite + React** 或原生 HTML\n- **Open-Meteo / 和风** 等公开接口\n- **Tailwind** 可选",
      structureDiagram: "src/\n├── components/\n├── pages/\n└── main.tsx",
      codeSnippets: [
        { title: "查询天气", lang: "typescript", code: "async function fetchWeather(city: string) {\n  const u = new URL('/api/weather');\n  u.searchParams.set('q', city);\n  return fetch(u).then(r => r.json());\n}" },
        { title: "状态切换", lang: "typescript", code: "const [st, setSt] = useState<'idle'|'loading'|'ok'|'err'>('idle');" },
        { title: "入口挂载", lang: "typescript", code: "createRoot(document.getElementById('root')!).render(<App />);" }
      ],
      completionShowcase: "## 完成后长这样\n- 输入城市 → 卡片展示温度、湿度、未来 24h 曲线\n- 失败时出现可重试提示",
      badge: { name: "前端异步与数据展示", short: "FE-Async", emoji: "🌤️" }
    })
  ),
  row(
    "Todo List + 本地存储",
    "实现可增删改查、过滤和持久化的任务管理工具。",
    "javascript",
    "beginner",
    3,
    ["LocalStorage", "CRUD", "组件状态"],
    [
      { title: "任务数据模型", detail: "定义 id、title、done 字段结构。", tip: "id 建议使用时间戳或 uuid。" },
      { title: "实现增删改查", detail: "完成新增、删除、切换状态和编辑标题。", tip: "避免直接修改原数组。" },
      { title: "本地持久化", detail: "用 localStorage 保存与恢复列表。", tip: "初始化时做 JSON.parse try/catch。" }
    ],
    "📝",
    em({
      previewVariant: "pulse",
      radar: R(2, 2, 2, 5, 4),
      techStackDetail: "## 技术栈\n- React/Vue/Svelte 任一\n- `localStorage` JSON 序列化",
      structureDiagram: "src/\n├── components/TodoItem.tsx\n└── App.tsx",
      codeSnippets: [
        { title: "持久化", lang: "typescript", code: "const KEY = 'sf-todos';\nexport function load() {\n  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }\n  catch { return []; }\n}" },
        { title: "不可变更新", lang: "typescript", code: "setTodos((xs) => xs.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));" }
      ],
      completionShowcase: "完成后：列表可筛选全部/未完成/已完成，刷新页面数据仍在。",
      badge: { name: "本地状态与持久化", short: "CRUD-LS", emoji: "📋" }
    })
  ),
  row(
    "贪吃蛇小游戏",
    "用 Canvas 实现经典贪吃蛇，练习动画循环和碰撞检测。",
    "javascript",
    "intermediate",
    7,
    ["Canvas", "游戏循环", "碰撞检测"],
    [
      { title: "搭建画布和网格", detail: "创建固定网格坐标体系。", tip: "用单元格坐标比像素更好处理逻辑。" },
      { title: "移动与方向控制", detail: "监听键盘更新蛇头方向。", tip: "防止 180 度反向操作。" },
      { title: "食物与增长逻辑", detail: "随机生成食物并处理吃到后的增长。", tip: "避免食物刷在蛇身上。" },
      { title: "碰撞与重开", detail: "检测撞墙/撞自己并显示结束状态。", tip: "分离 update 和 render 逻辑。" },
      { title: "分数与难度", detail: "显示分数，速度随分数提升。", tip: "可用 requestAnimationFrame 控制。" }
    ],
    "🎮",
    em({
      previewVariant: "pixel",
      radar: R(3, 3, 3, 4, 5),
      techStackDetail: "## 技术栈\n- Canvas 2D\n- `requestAnimationFrame` 主循环",
      structureDiagram: "game/\n├── loop.ts\n├── snake.ts\n└── render.ts",
      codeSnippets: [
        { title: "主循环", lang: "typescript", code: "function tick(now: number) {\n  update(dt);\n  draw(ctx);\n  requestAnimationFrame(tick);\n}" },
        { title: "碰撞", lang: "typescript", code: "const hit = body.some((c) => c.x === head.x && c.y === head.y);" }
      ],
      completionShowcase: "完成后：流畅蛇身为格子动画，Game Over 可一键重开。",
      badge: { name: "Canvas 与实时交互", short: "GAME-CV", emoji: "🐍" }
    })
  ),
  row(
    "实时聊天室 Socket.io",
    "实现多用户实时通信，支持加入房间和在线状态。",
    "javascript",
    "intermediate",
    10,
    ["Socket.io", "Node.js", "实时通信"],
    [
      { title: "服务端搭建", detail: "创建 Express + Socket.io 服务。", tip: "先在本地单房间联调。" },
      { title: "用户连接管理", detail: "处理连接、断开、用户名登记。", tip: "用 map 维护 socketId -> user 信息。" },
      { title: "消息广播与私聊", detail: "实现房间消息广播和私聊事件。", tip: "统一消息体结构便于扩展。" },
      { title: "前端 UI", detail: "消息列表、输入框、在线用户面板。", tip: "注意消息滚动到底部体验。" },
      { title: "部署与跨域", detail: "上线并配置跨域与环境变量。", tip: "本地和线上地址分开配置。" }
    ],
    "💬",
    em({
      previewVariant: "wave",
      radar: R(4, 4, 4, 5, 4),
      techStackDetail: "## 技术栈\n- **Express + socket.io**\n- 前端 **socket.io-client**",
      structureDiagram: "server/index.ts\nclient/src/chat/",
      codeSnippets: [
        { title: "服务端事件", lang: "typescript", code: "io.on('connection', (s) => {\n  s.on('msg', (m) => io.emit('msg', m));\n});" },
        { title: "客户端订阅", lang: "typescript", code: "const s = io(API_BASE, { transports: ['websocket'] });" }
      ],
      completionShowcase: "多标签页同时在线，消息实时推送，断线重连提示。",
      badge: { name: "实时通信基础", short: "RT-CHAT", emoji: "💬" }
    })
  ),
  row(
    "股票数据可视化",
    "抓取公开股票行情并通过图表展示趋势，练习数据处理。",
    "python",
    "beginner",
    5,
    ["Pandas", "Matplotlib", "数据可视化"],
    [
      { title: "获取行情数据", detail: "调用 API 或读取 CSV。", tip: "先固定一个股票代码调通流程。" },
      { title: "清洗与特征", detail: "处理缺失值、日期格式和指标。", tip: "保留最少必要列。" },
      { title: "绘制图表", detail: "绘制收盘价、均线和成交量。", tip: "图例和坐标轴要清晰。" },
      { title: "输出报告", detail: "将图和结论输出到文件。", tip: "可用 Jupyter Notebook 展示。" }
    ],
    "📊",
    em({
      previewVariant: "chart",
      radar: R(2, 2, 3, 5, 3),
      techStackDetail: "## 技术栈\n- **pandas / polars**\n- **matplotlib** 或 plotly",
      structureDiagram: "notebooks/\nscripts/fetch.py\nplots/",
      codeSnippets: [
        { title: "读 CSV", lang: "python", code: "df = pd.read_csv('quotes.csv', parse_dates=['date'])\ndf = df.sort_values('date')" },
        { title: "绘图", lang: "python", code: "df.plot(x='date', y='close'); plt.savefig('out.png')" }
      ],
      completionShowcase: "生成带均线与成交量的 PNG/HTML 报告。",
      badge: { name: "数据分析入门", short: "PY-DV", emoji: "📈" }
    })
  ),
  row(
    "聊天机器人 CLI",
    "构建命令行机器人，实现上下文对话和命令扩展。",
    "python",
    "beginner",
    4,
    ["CLI", "Prompt", "文本处理"],
    [
      { title: "命令行交互", detail: "实现循环输入输出。", tip: "加入 exit/clear 等基础命令。" },
      { title: "上下文记忆", detail: "保存最近几轮对话。", tip: "限制历史长度避免过长。" },
      { title: "插件命令", detail: "支持天气、时间等内置命令。", tip: "采用 command dispatcher 结构。" },
      { title: "异常与日志", detail: "完善错误处理与日志。", tip: "遇到异常返回友好提示。" }
    ],
    "🤖",
    em({
      previewVariant: "terminal",
      radar: R(2, 2, 2, 4, 4),
      techStackDetail: "## 技术栈\n- Python 3\n- 可选 `rich` 美化终端",
      structureDiagram: "bot/\n├── main.py\n└── commands/",
      codeSnippets: [
        { title: "REPL 循环", lang: "python", code: "while True:\n    line = input('> ').strip()\n    if line in ('exit','quit'): break" }
      ],
      completionShowcase: "彩色终端输出 + 内置 `/time` `/echo` 等命令。",
      badge: { name: "CLI 与模块化", short: "PY-CLI", emoji: "⌨️" }
    })
  ),
  row(
    "网页爬虫+数据分析",
    "采集网页数据并做统计分析，练习爬虫与清洗流程。",
    "python",
    "intermediate",
    8,
    ["爬虫", "BeautifulSoup", "数据分析"],
    [
      { title: "目标站点分析", detail: "识别页面结构和反爬策略。", tip: "先确认 robots 协议和合法性。" },
      { title: "抓取与解析", detail: "请求网页并抽取核心字段。", tip: "解析规则尽量稳定可维护。" },
      { title: "数据落库", detail: "存入 CSV/SQLite 并去重。", tip: "为唯一字段建索引。" },
      { title: "统计可视化", detail: "输出统计图和关键词分析。", tip: "分析维度不要过多。" },
      { title: "定时任务", detail: "实现周期抓取。", tip: "先手动运行验证再定时。" }
    ],
    "🕷️",
    em({
      previewVariant: "grid",
      radar: R(3, 3, 4, 4, 3),
      techStackDetail: "## 技术栈\n- `httpx` / requests\n- BeautifulSoup4 / selectolax",
      structureDiagram: "crawler/\n├── parse.py\n└── store.py",
      codeSnippets: [
        { title: "解析表格", lang: "python", code: "soup = BeautifulSoup(html, 'lxml')\nrows = soup.select('table tr')" }
      ],
      completionShowcase: "导出清洗后的 CSV + 简单词频柱状图。",
      badge: { name: "数据采集与清洗", short: "PY-SCRAPE", emoji: "🕷️" }
    })
  ),
  row(
    "图片识别 Flask API",
    "构建图片识别接口并返回预测标签，练习模型服务化。",
    "python",
    "intermediate",
    10,
    ["Flask", "CV", "模型部署"],
    [
      { title: "准备模型", detail: "加载预训练模型并封装推理函数。", tip: "先在本地脚本跑通推理。" },
      { title: "实现上传接口", detail: "支持图片上传和格式校验。", tip: "限制大小并检查 mime type。" },
      { title: "返回预测结果", detail: "输出类别与置信度。", tip: "返回固定 JSON 格式。" },
      { title: "性能优化", detail: "复用模型实例，避免重复加载。", tip: "可引入缓存与批量预测。" },
      { title: "部署上线", detail: "使用 gunicorn/容器部署。", tip: "记录请求耗时。" }
    ],
    "🖼️",
    em({
      previewVariant: "default",
      radar: R(4, 3, 4, 5, 3),
      techStackDetail: "## 技术栈\n- Flask / FastAPI\n- torch 或 onnxruntime（按需）",
      structureDiagram: "app/\n├── model.py\n└── routes/predict.py",
      codeSnippets: [
        { title: "上传路由", lang: "python", code: "@app.post('/predict')\ndef predict():\n    f = request.files['img']\n    return jsonify(run_model(f))" }
      ],
      completionShowcase: "POST 图片 → JSON 返回 `label` 与 `score`。",
      badge: { name: "模型服务化", short: "PY-MLAPI", emoji: "🧠" }
    })
  ),
  row(
    "电商网站（React+Node）",
    "完整电商流程：商品、购物车、订单、支付与后台管理。",
    "fullstack",
    "advanced",
    20,
    ["React", "Node", "支付", "权限"],
    [
      { title: "需求与模型设计", detail: "设计商品、用户、订单数据模型。", tip: "先画 ER 图和接口清单。" },
      { title: "前台商城", detail: "实现首页、列表、详情、购物车。", tip: "状态管理要规范。" },
      { title: "用户与订单", detail: "登录、地址、下单流程。", tip: "关键接口加鉴权。" },
      { title: "支付联调", detail: "接入沙箱支付并处理回调。", tip: "注意幂等和签名校验。" },
      { title: "后台管理", detail: "商品管理、订单管理与统计。", tip: "区分管理员角色。" },
      { title: "压测与上线", detail: "进行性能测试并发布。", tip: "预留日志与告警。" }
    ],
    "🛒",
    em({
      previewVariant: "pulse",
      radar: R(5, 5, 5, 5, 4),
      techStackDetail: "## 技术栈\n- **React + TanStack Query**\n- **Node + Prisma + PostgreSQL**\n- JWT / Session + RBAC",
      structureDiagram: "apps/web\napps/api\npackages/ui",
      codeSnippets: [
        { title: "幂等回调", lang: "typescript", code: "await db.order.updateMany({\n  where: { outTradeNo, status: 'pending' },\n  data: { status: 'paid' }\n});" }
      ],
      completionShowcase: "沙箱支付闭环 + 管理后台订单检索。",
      badge: { name: "全栈电商工程", short: "FS-ECOM", emoji: "🛒" }
    })
  ),
  row(
    "博客系统（Vue+Express）",
    "支持文章发布、评论和标签管理的内容平台。",
    "fullstack",
    "intermediate",
    15,
    ["Vue", "Express", "CMS"],
    [
      { title: "账号与权限", detail: "实现管理员与普通用户权限。", tip: "统一 token 中间件。" },
      { title: "文章模块", detail: "文章 CRUD 与草稿功能。", tip: "富文本内容要防 XSS。" },
      { title: "评论系统", detail: "评论发布、审核与删除。", tip: "加入基础敏感词过滤。" },
      { title: "标签与归档", detail: "分类、标签、搜索和归档页。", tip: "查询接口支持分页。" },
      { title: "部署与备份", detail: "上线并配置数据库备份。", tip: "每天自动备份一次。" }
    ],
    "📰",
    em({
      previewVariant: "markdown",
      radar: R(4, 4, 4, 5, 3),
      techStackDetail: "## 技术栈\n- Vue 3 + Vue Router\n- Express + zod 校验",
      structureDiagram: "server/routes\nclient/src/views",
      codeSnippets: [
        { title: "XSS 防护", lang: "typescript", code: "import sanitizeHtml from 'sanitize-html';\nconst safe = sanitizeHtml(input);" }
      ],
      completionShowcase: "Markdown 文章渲染 + 评论楼中楼。",
      badge: { name: "内容平台开发", short: "FS-CMS", emoji: "📰" }
    })
  ),
  row(
    "音乐播放器（全栈）",
    "实现播放列表、歌词同步和个人收藏。",
    "fullstack",
    "intermediate",
    12,
    ["音频流", "前后端联动", "状态管理"],
    [
      { title: "播放器核心", detail: "实现播放/暂停/进度/音量。", tip: "封装统一 Player service。" },
      { title: "歌曲与歌单", detail: "歌曲列表、歌单增删改。", tip: "接口要支持分页与搜索。" },
      { title: "歌词同步", detail: "按时间轴滚动高亮歌词。", tip: "先支持 LRC 基础格式。" },
      { title: "用户收藏", detail: "登录后可收藏并跨端同步。", tip: "收藏关系表加唯一索引。" },
      { title: "UI 与体验", detail: "优化动效与移动端适配。", tip: "控制重绘避免卡顿。" }
    ],
    "🎵",
    em({
      previewVariant: "wave",
      radar: R(4, 4, 4, 4, 5),
      techStackDetail: "## 技术栈\n- HTMLAudioElement / MediaSource（按需求）\n- 后端静态资源或签名 URL",
      structureDiagram: "api/tracks\nweb/player",
      codeSnippets: [
        { title: "播放控制", lang: "typescript", code: "audioRef.current?.play();\nsetPlaying(true);" }
      ],
      completionShowcase: "歌单切换 + 歌词高亮跟唱进度。",
      badge: { name: "流媒体与状态", short: "FS-AUDIO", emoji: "🎵" }
    })
  ),
  row(
    "数据看板（React+Python）",
    "构建实时业务看板，支持多图表联动和筛选。",
    "fullstack",
    "advanced",
    18,
    ["React", "Python", "BI", "图表"],
    [
      { title: "指标体系设计", detail: "定义核心指标和维度。", tip: "先做最小可用指标集。" },
      { title: "数据接口层", detail: "后端提供聚合查询 API。", tip: "复杂查询提前建索引。" },
      { title: "图表组件化", detail: "封装折线、柱状、漏斗等组件。", tip: "统一颜色与交互规范。" },
      { title: "筛选与联动", detail: "时间、地域、产品维度联动。", tip: "状态管理集中处理。" },
      { title: "权限与分享", detail: "支持角色权限和看板分享。", tip: "导出功能可后置实现。" },
      { title: "部署监控", detail: "上线并监控接口性能。", tip: "慢查询加入告警。" }
    ],
    "📈",
    em({
      previewVariant: "chart",
      radar: R(5, 5, 5, 5, 3),
      techStackDetail: "## 技术栈\n- React + ECharts/Recharts\n- FastAPI + SQL 聚合",
      structureDiagram: "bi/api\nbi/web",
      codeSnippets: [
        { title: "聚合 SQL", lang: "sql", code: "SELECT date_trunc('day', ts) d, sum(v) FROM facts\nGROUP BY 1 ORDER BY 1;" }
      ],
      completionShowcase: "多图表刷选联动 + 导出 PNG。",
      badge: { name: "数据可视化工程", short: "FS-BI", emoji: "📊" }
    })
  ),
  row(
    "音乐播放器（Web Audio API）",
    "纯前端实现波形可视化、均衡器与播放列表，深入理解音频图与缓冲区。",
    "javascript",
    "intermediate",
    9,
    ["Web Audio", "Canvas", "AudioBuffer"],
    [
      { title: "AudioContext 生命周期", detail: "创建、resume、关闭与浏览器策略。", tip: "用户手势后再 resume。" },
      { title: "解码与播放", detail: "fetch → arrayBuffer → decodeAudioData。", tip: "大文件考虑分片或流式。" },
      { title: "可视化", detail: "AnalyserNode + requestAnimationFrame 绘制频谱。", tip: "fftSize 与 smoothing。" },
      { title: "歌单与状态", detail: "队列、上一曲/下一曲、进度条拖拽。", tip: "单一真相源管理 currentTime。" }
    ],
    "🎵",
    em({
      previewVariant: "wave",
      radar: R(4, 3, 4, 4, 5),
      techStackDetail: "## 技术栈\n- **Web Audio API**（AudioContext、Gain、Analyser）\n- Canvas / WebGL 可选",
      structureDiagram: "src/audio/\n├── graph.ts\n└── visualizer/",
      codeSnippets: [
        { title: "建图", lang: "typescript", code: "const ctx = new AudioContext();\nconst src = ctx.createBufferSource();" },
        { title: "分析器", lang: "typescript", code: "const an = ctx.createAnalyser();\nan.fftSize = 2048;\nsrc.connect(an).connect(ctx.destination);" }
      ],
      completionShowcase: "音轨播放中频谱条随节拍跳动，可静音/音量滑杆。",
      badge: { name: "Web Audio 工程师", short: "JS-WAA", emoji: "🎛️" }
    })
  ),
  row(
    "股票实时看板（WebSocket）",
    "自选股列表 + K 线/分时，WebSocket 推送模拟或真实行情。",
    "javascript",
    "intermediate",
    10,
    ["WebSocket", "ECharts", "实时数据"],
    [
      { title: "WS 重连与心跳", detail: "指数退避、ping/pong。", tip: "页面可见性变化时暂停订阅。" },
      { title: "数据归一", detail: "统一 tick 结构，合并增量与全量快照。", tip: "用 Map 按 symbol 索引。" },
      { title: "图表更新", detail: "ECharts setOption 增量更新避免闪烁。", tip: "大数据时降采样。" },
      { title: "告警与筛选", detail: "涨跌幅阈值高亮、自选股拖拽排序。", tip: "localStorage 持久化自选。" }
    ],
    "📊",
    em({
      previewVariant: "chart",
      radar: R(4, 4, 4, 5, 4),
      techStackDetail: "## 技术栈\n- **WebSocket** 客户端\n- **ECharts** / uPlot\n- Vite + React",
      structureDiagram: "src/ws/\n├── client.ts\ncharts/",
      codeSnippets: [
        { title: "订阅", lang: "typescript", code: "const ws = new WebSocket(WS_URL);\nws.onmessage = (e) => applyTick(JSON.parse(e.data));" }
      ],
      completionShowcase: "列表价格与迷你图实时跳动，断线提示与一键重连。",
      badge: { name: "实时金融前端", short: "JS-WS-MKT", emoji: "📈" }
    })
  ),
  row(
    "地图标记应用（Leaflet.js）",
    "在地图上打点、聚合、弹窗详情与路径规划入口。",
    "javascript",
    "beginner",
    6,
    ["Leaflet", "GeoJSON", "地图"],
    [
      { title: "底图与控件", detail: "引入 OSM 或 Mapbox 瓦片，缩放/定位控件。", tip: "注意 token 与用量。" },
      { title: "标记与聚合", detail: "MarkerClusterGroup 或网格聚合。", tip: "大量点必须聚合。" },
      { title: "弹窗与交互", detail: "Popup 绑定 React/Vue 内容或静态 HTML。", tip: "内存泄漏：销毁时 removeLayer。" },
      { title: "数据导入", detail: "上传 GeoJSON 或调用后端列表接口。", tip: "校验坐标系 WGS84。" }
    ],
    "🗺️",
    em({
      previewVariant: "map",
      radar: R(3, 2, 3, 5, 4),
      techStackDetail: "## 技术栈\n- **leaflet** + leaflet.markercluster\n- GeoJSON 图层",
      structureDiagram: "src/map/\n├── MapView.tsx\n└── layers/",
      codeSnippets: [
        { title: "初始化", lang: "typescript", code: "const map = L.map('map').setView([39.9, 116.4], 11);\nL.tileLayer(OSM, { maxZoom: 19 }).addTo(map);" }
      ],
      completionShowcase: "点击标记弹出卡片，缩放时聚合数字变化。",
      badge: { name: "地理可视化入门", short: "JS-MAP", emoji: "📍" }
    })
  ),
  row(
    "Markdown 编辑器（带预览）",
    "分屏编辑与实时预览，支持快捷键与代码高亮。",
    "javascript",
    "intermediate",
    7,
    ["Markdown", "CodeMirror", "安全渲染"],
    [
      { title: "编辑器集成", detail: "CodeMirror 6 / Monaco 二选一。", tip: "大文档用 web worker 高亮。" },
      { title: "预览管道", detail: "marked / markdown-it + DOMPurify。", tip: "禁止 raw HTML 或严格白名单。" },
      { title: "同步滚动", detail: "两侧 scroll 比例映射。", tip: "节流 scroll 事件。" },
      { title: "导出", detail: "导出 HTML / 下载 .md 文件。", tip: "Blob + a[download]。" }
    ],
    "💬",
    em({
      previewVariant: "markdown",
      radar: R(3, 3, 3, 5, 4),
      techStackDetail: "## 技术栈\n- **@codemirror/lang-markdown**\n- **markdown-it** + **dompurify**",
      structureDiagram: "src/editor/\n├── EditorPane.tsx\n└── PreviewPane.tsx",
      codeSnippets: [
        { title: "安全 HTML", lang: "typescript", code: "const html = DOMPurify.sanitize(md.render(src));" }
      ],
      completionShowcase: "左侧打字右侧即时预览，代码块带深色主题。",
      badge: { name: "富文本与安全渲染", short: "JS-MD", emoji: "✍️" }
    })
  ),
  row(
    "像素画板（Canvas）",
    "网格取色、画笔/橡皮、撤销栈与导出 PNG。",
    "javascript",
    "beginner",
    5,
    ["Canvas", "像素艺术", "撤销栈"],
    [
      { title: "栅格模型", detail: "二维数组或 ImageData 表示像素。", tip: "缩放用 CSS image-rendering: pixelated。" },
      { title: "工具栏", detail: "颜色、笔刷大小、油漆桶（可选 BFS）。", tip: "大画布分块重绘。" },
      { title: "历史栈", detail: "命令模式 push/pop 撤销重做。", tip: "限制栈深度。" },
      { title: "导出", detail: "canvas.toBlob('image/png')。", tip: "透明背景需处理默认白底。" }
    ],
    "🎨",
    em({
      previewVariant: "pixel",
      radar: R(2, 3, 2, 4, 5),
      techStackDetail: "## 技术栈\n- Canvas 2D\n- 可选 **react-colorful** 取色",
      structureDiagram: "src/pixel/\n├── grid.ts\n└── history.ts",
      codeSnippets: [
        { title: "画格", lang: "typescript", code: "ctx.fillStyle = color;\nctx.fillRect(x * CELL, y * CELL, CELL, CELL);" }
      ],
      completionShowcase: "32×32 像素画可一键导出，撤销流畅。",
      badge: { name: "Canvas 像素交互", short: "JS-PIX", emoji: "🖌️" }
    })
  ),
  row(
    "微信机器人（itchat / 替代方案）",
    "登录后自动回复、群消息监听与定时推送（注意微信风控与合规）。",
    "python",
    "intermediate",
    8,
    ["itchat", "WeChat", "自动化"],
    [
      { title: "环境与账号", detail: "扫码登录、会话持久化路径。", tip: "阅读官方风控政策，避免违规群发。" },
      { title: "消息路由", detail: "注册 handler 按消息类型分发。", tip: "异步队列削峰。" },
      { title: "插件化", detail: "天气、提醒、关键词回复模块。", tip: "配置与代码分离 yaml。" },
      { title: "部署", detail: "长期运行使用 systemd/docker。", tip: "异常重启与日志轮转。" }
    ],
    "🤖",
    em({
      previewVariant: "terminal",
      radar: R(3, 3, 3, 3, 4),
      techStackDetail: "## 技术栈\n- **itchat-uos** 或 **wxpy**（社区维护情况自行评估）\n- APScheduler 定时",
      structureDiagram: "bot/\n├── handlers/\n└── main.py",
      codeSnippets: [
        { title: "注册回复", lang: "python", code: "@itchat.msg_register(itchat.content.TEXT)\ndef on_text(msg):\n    return '收到: ' + msg['Text']" }
      ],
      completionShowcase: "私聊自动回声 + 群关键词触发固定回复。",
      badge: { name: "IM 自动化脚本", short: "PY-WXBOT", emoji: "💬" }
    })
  ),
  row(
    "邮件自动发送系统",
    "模板渲染、队列重试、SMTP 与第三方 API 双适配。",
    "python",
    "beginner",
    5,
    ["SMTP", "Jinja2", "队列"],
    [
      { title: "模板", detail: "Jinja2 渲染 HTML 与纯文本 multipart。", tip: "内联 CSS 谨慎使用。" },
      { title: "发送层", detail: "smtplib 或 SendGrid SDK。", tip: "环境变量存放密钥。" },
      { title: "重试与幂等", detail: "失败退避、message-id 去重。", tip: "记录发送状态表。" },
      { title: "CLI/定时", detail: "Typer CLI + cron 触发批量。", tip: "速率限制防封。" }
    ],
    "📧",
    em({
      previewVariant: "email",
      radar: R(2, 2, 2, 5, 3),
      techStackDetail: "## 技术栈\n- **aiosmtplib** 或同步 smtplib\n- **jinja2**",
      structureDiagram: "mailer/\n├── templates/\n└── sender.py",
      codeSnippets: [
        { title: "MIME", lang: "python", code: "msg = EmailMessage()\nmsg.set_content('text')\nmsg.add_alternative(html, subtype='html')" }
      ],
      completionShowcase: "控制台选择模板并发送测试邮件到邮箱。",
      badge: { name: "邮件工程基础", short: "PY-MAIL", emoji: "📧" }
    })
  ),
  row(
    "文字冒险游戏（CLI）",
    "多分支剧情、背包与战斗掷骰，纯终端体验。",
    "python",
    "beginner",
    6,
    ["CLI", "游戏设计", "JSON"],
    [
      { title: "世界模型", detail: "房间图、物品、敌人数据结构。", tip: "用 dataclass 描述实体。" },
      { title: "解析器", detail: "动词-名词指令或数字菜单。", tip: "统一 normalize 输入。" },
      { title: "存档", detail: "JSON 序列化游戏状态。", tip: "版本号字段兼容旧存档。" },
      { title: "平衡", detail: "随机数种子、难度曲线。", tip: "单元测试关键战斗。" }
    ],
    "🎮",
    em({
      previewVariant: "terminal",
      radar: R(2, 3, 2, 4, 5),
      techStackDetail: "## 技术栈\n- Python 3 + **Typer** / argparse\n- **rich** 排版",
      structureDiagram: "game/\n├── world.json\n└── engine.py",
      codeSnippets: [
        { title: "房间转移", lang: "python", code: "def go(player, direction):\n    nxt = player.room.exits.get(direction)\n    if not nxt: print('无路'); return\n    player.room = nxt" }
      ],
      completionShowcase: "多结局文本 + 彩色地图展示当前房间连接。",
      badge: { name: "终端游戏设计", short: "PY-ADV", emoji: "🧙" }
    })
  ),
  row(
    "基金收益分析工具",
    "导入持有记录与净值 CSV，计算 XIRR、最大回撤与对比基准。",
    "python",
    "intermediate",
    7,
    ["pandas", "XIRR", "量化入门"],
    [
      { title: "数据清洗", detail: "日期对齐、货币统一、缺失处理。", tip: "用 merge_asof 对齐净值。" },
      { title: "指标", detail: "累计收益、年化、最大回撤区间。", tip: "向量化避免 Python 慢循环。" },
      { title: "可视化", detail: "净值曲线与回撤阴影。", tip: "matplotlib 双轴展示基准。" },
      { title: "报告", detail: "导出 PDF/Markdown 摘要。", tip: "免责声明模板。" }
    ],
    "📈",
    em({
      previewVariant: "chart",
      radar: R(3, 3, 4, 5, 3),
      techStackDetail: "## 技术栈\n- **pandas** + **numpy**\n- **matplotlib**",
      structureDiagram: "fund/\n├── load.py\n└── metrics.py",
      codeSnippets: [
        { title: "日收益", lang: "python", code: "df['ret'] = df['nav'].pct_change().fillna(0)" }
      ],
      completionShowcase: "一键生成「持仓 vs 沪深300」对比图与表格。",
      badge: { name: "个人理财数据分析", short: "PY-FUND", emoji: "💹" }
    })
  ),
  row(
    "招聘信息爬虫+分析",
    "抓取职位 JD，清洗技能词、薪资分布与城市热度。",
    "python",
    "intermediate",
    9,
    ["爬虫", "NLP", "可视化"],
    [
      { title: "列表页翻页", detail: "解析分页参数或 API offset。", tip: "礼貌限速 sleep + User-Agent。" },
      { title: "详情抽取", detail: "技能关键词正则 + jieba 可选。", tip: "统一小写与去 HTML。" },
      { title: "结构化", detail: "薪资区间解析为数值上下界。", tip: "处理「面议」「15k-25k」多种格式。" },
      { title: "分析面板", detail: "Streamlit 或静态 HTML 输出。", tip: "导出 top skills 词云。" }
    ],
    "🕷️",
    em({
      previewVariant: "grid",
      radar: R(4, 3, 4, 5, 3),
      techStackDetail: "## 技术栈\n- httpx + selectolax/parsel\n- pandas + **jieba**（可选）",
      structureDiagram: "jobs/\n├── crawl.py\n└── analyze.ipynb",
      codeSnippets: [
        { title: "解析薪资", lang: "python", code: "import re\nm = re.search(r'(\\d+)k\\s*-\\s*(\\d+)k', s, re.I)" }
      ],
      completionShowcase: "词云 + 城市柱状图 + 薪资箱线图。",
      badge: { name: "招聘情报分析", short: "PY-JOB", emoji: "💼" }
    })
  ),
  row(
    "银行管理系统（控制台版）",
    "账户开户、存取款、转账与交易流水查询（教学用简化模型）。",
    "java",
    "beginner",
    8,
    ["OOP", "集合", "控制台"],
    [
      { title: "领域模型", detail: "Account、Transaction、Bank 服务划分。", tip: "BigDecimal 表示金额。" },
      { title: "内存仓储", detail: "ConcurrentHashMap 或单线程 HashMap。", tip: "先不做持久化。" },
      { title: "命令行菜单", detail: "Scanner 循环 + 命令分发。", tip: "输入校验与友好错误。" },
      { title: "流水", detail: "不可变 Transaction 列表追加。", tip: "按时间排序输出。" }
    ],
    "🏦",
    em({
      previewVariant: "terminal",
      radar: R(3, 3, 3, 4, 3),
      techStackDetail: "## 技术栈\n- Java 17+\n- 仅 JDK（无框架）",
      structureDiagram: "src/main/java/bank/\n├── model/\n├── service/\n└── App.java",
      codeSnippets: [
        { title: "金额类型", lang: "java", code: "BigDecimal amt = new BigDecimal(scanner.nextLine());\nif (amt.scale() > 2) throw new IllegalArgumentException();" }
      ],
      completionShowcase: "菜单驱动完成开户→存钱→转账→打印流水闭环。",
      badge: { name: "Java OOP 与业务建模", short: "JV-BANK", emoji: "🏦" }
    })
  ),
  row(
    "图书馆管理系统（Spring Boot）",
    "图书、读者、借阅与逾期罚金 REST API + 简单管理页。",
    "java",
    "intermediate",
    14,
    ["Spring Boot", "JPA", "REST"],
    [
      { title: "实体与关系", detail: "Book、Member、Loan 多对多时间戳。", tip: "loan 唯一约束防重复借。" },
      { title: "分层", detail: "Controller → Service → Repository。", tip: "DTO 与实体分离。" },
      { title: "校验", detail: "Bean Validation + 全局异常处理。", tip: "统一 ProblemDetail 返回。" },
      { title: "安全", detail: "Spring Security JWT 或 Session。", tip: "角色 LIBRARIAN vs READER。" },
      { title: "集成测试", detail: "@SpringBootTest + Testcontainers（可选）。", tip: "覆盖借还核心用例。" }
    ],
    "📚",
    em({
      previewVariant: "default",
      radar: R(4, 4, 4, 5, 3),
      techStackDetail: "## 技术栈\n- **Spring Boot 3** + **Spring Data JPA**\n- **Spring Security**",
      structureDiagram: "src/main/java/com/lib/\n├── catalog/\n├── loan/\n└── api/",
      codeSnippets: [
        { title: "借阅", lang: "java", code: "@PostMapping(\"/loans\")\npublic LoanDto borrow(@RequestBody @Valid BorrowReq r) {\n  return loanService.borrow(r);\n}" }
      ],
      completionShowcase: "Swagger 可调通借书、还书、查询逾期列表。",
      badge: { name: "Spring 业务后端", short: "JV-LIB", emoji: "📚" }
    })
  ),
  row(
    "简易电商后台 API",
    "商品 SKU、库存扣减、订单状态机与管理员鉴权。",
    "java",
    "intermediate",
    12,
    ["Spring", "REST", "事务"],
    [
      { title: "商品与库存", detail: "乐观锁版本号或悲观锁。", tip: "超卖场景单测。" },
      { title: "订单状态机", detail: "CREATED→PAID→SHIPPED。", tip: "非法转移抛业务异常。" },
      { title: "幂等", detail: "客户端 Idempotency-Key 头。", tip: "Redis 或 DB 唯一索引。" },
      { title: "分页筛选", detail: "Specification 或 QueryDSL。", tip: "禁止字符串拼接 SQL。" }
    ],
    "💳",
    em({
      previewVariant: "pulse",
      radar: R(4, 4, 4, 5, 3),
      techStackDetail: "## 技术栈\n- Spring Boot + JPA/Hibernate\n- MapStruct（可选）",
      structureDiagram: "admin-api/\n├── order/\n├── catalog/\n└── security/",
      codeSnippets: [
        { title: "事务扣减", lang: "java", code: "@Transactional\npublic void deduct(String skuId, int qty) {\n  int n = repo.deductStock(skuId, qty, version);\n  if (n == 0) throw new ConflictException();\n}" }
      ],
      completionShowcase: "Postman 集合跑通上架→下单→发货全流程。",
      badge: { name: "电商领域与事务", short: "JV-MALL-API", emoji: "💳" }
    })
  ),
  row(
    "高性能短链接服务",
    "发号、Base62 编码、302 跳转与访问计数，压测友好。",
    "go",
    "intermediate",
    9,
    ["Go", "Redis", "HTTP"],
    [
      { title: "ID 生成", detail: "Snowflake / DB 自增 / 号段缓存。", tip: "提前基准压测。" },
      { title: "路由", detail: "chi/gin 注册 `GET /:code`。", tip: "恶意扫描限流。" },
      { title: "存储", detail: "badger/redis + 过期策略。", tip: "布隆过滤器防穿透（可选）。" },
      { title: "观测", detail: "pprof + Prometheus metrics。", tip: "记录延迟直方图。" }
    ],
    "⚡",
    em({
      previewVariant: "link",
      radar: R(4, 3, 3, 5, 4),
      techStackDetail: "## 技术栈\n- **Go 1.22+** net/http 或 **chi**\n- Redis / Postgres",
      structureDiagram: "cmd/shortd\ninternal/store\ninternal/http",
      codeSnippets: [
        { title: "重定向", lang: "go", code: "func Redirect(w http.ResponseWriter, r *http.Request) {\n  http.Redirect(w, r, longURL, http.StatusFound)\n}" }
      ],
      completionShowcase: "短链毫秒级跳转，仪表盘展示 QPS 与错误率。",
      badge: { name: "高并发 Go 服务", short: "GO-SHORT", emoji: "🔗" }
    })
  ),
  row(
    "文件同步工具（类坚果云）",
    "双向同步、冲突检测与块级哈希校验（教学简化版）。",
    "go",
    "advanced",
    14,
    ["Go", "文件系统", "同步"],
    [
      { title: "快照索引", detail: "递归扫描 + SHA256 分块。", tip: "大文件分块并行。" },
      { title: "差异算法", detail: "对比本地与远端 manifest。", tip: "mtime+size 快速路径。" },
      { title: "传输", detail: "分块上传与断点续传。", tip: "校验和失败重试。" },
      { title: "冲突", detail: "最后写入获胜或生成 conflict 副本。", tip: "用户可配置策略。" }
    ],
    "📁",
    em({
      previewVariant: "sync",
      radar: R(5, 5, 4, 4, 3),
      techStackDetail: "## 技术栈\n- Go **fsnotify** 监听\n- gRPC 或 REST 传输层",
      structureDiagram: "syncd/\n├── watcher/\n├── transfer/\n└── manifest/",
      codeSnippets: [
        { title: "监听目录", lang: "go", code: "w, _ := fsnotify.NewWatcher()\n_ = w.Add(root)" }
      ],
      completionShowcase: "两目录在修改后数秒内保持一致，冲突文件带后缀备份。",
      badge: { name: "分布式同步基础", short: "GO-SYNC", emoji: "📁" }
    })
  ),
  row(
    "在线考试系统（与本平台相关）",
    "题库抽题、计时、防切屏提示、自动阅卷与成绩导出。",
    "fullstack",
    "advanced",
    16,
    ["React", "Node", "考试", "WebSocket"],
    [
      { title: "考试会话", detail: "试卷快照 + 倒计时服务端校验。", tip: "切屏次数记录。" },
      { title: "客观题阅卷", detail: "提交即算分 + 记录错题。", tip: "主观题可先占位。" },
      { title: "监考辅助", detail: "WebSocket 推送剩余时间。", tip: "断线重连恢复剩余秒。" },
      { title: "报表", detail: "成绩分布与导出 CSV。", tip: "权限隔离考生/教师。" }
    ],
    "🎓",
    em({
      previewVariant: "exam",
      radar: R(5, 5, 5, 5, 4),
      techStackDetail: "## 技术栈\n- React + TanStack Query\n- Node + Prisma + PostgreSQL\n- JWT 角色",
      structureDiagram: "apps/exam-web\napps/exam-api",
      codeSnippets: [
        { title: "交卷校验", lang: "typescript", code: "await api.post(`/attempts/${id}/submit`, { answers });" }
      ],
      completionShowcase: "学生端全屏答题，教师端批改列表与统计图。",
      badge: { name: "在线教育工程", short: "FS-EXAM", emoji: "🎓" }
    })
  ),
  row(
    "团队协作工具（类 Trello）",
    "看板、列表、卡片拖拽、成员与评论。",
    "fullstack",
    "intermediate",
    15,
    ["React", "DnD", "实时协作"],
    [
      { title: "数据模型", detail: "Board、Column、Card、Member。", tip: "card.position 浮点避免重排风暴。" },
      { title: "拖拽", detail: "@dnd-kit 或 react-beautiful-dnd。", tip: "乐观更新 + 回滚。" },
      { title: "评论", detail: "卡片线程评论 + @提醒。", tip: "Markdown 安全渲染。" },
      { title: "权限", detail: "工作区邀请链接与角色。", tip: "审计日志。" }
    ],
    "📅",
    em({
      previewVariant: "kanban",
      radar: R(4, 4, 4, 5, 5),
      techStackDetail: "## 技术栈\n- React + **dnd-kit**\n- NestJS/Express + Postgres",
      structureDiagram: "apps/kanban\npackages/shared",
      codeSnippets: [
        { title: "移动卡片", lang: "typescript", code: "await api.patch(`/cards/${id}`, { columnId, position });" }
      ],
      completionShowcase: "拖拽卡片跨列流畅，评论实时刷新。",
      badge: { name: "协同与交互设计", short: "FS-KAN", emoji: "📌" }
    })
  ),
  row(
    "租房信息平台",
    "房源发布、地图找房、筛选与收藏，房东租客双角色。",
    "fullstack",
    "advanced",
    17,
    ["Next.js", "地图", "支付"],
    [
      { title: "房源模型", detail: "价格、面积、地铁距离、图片 CDN。", tip: "图片压缩与水印。" },
      { title: "搜索", detail: "Elastic/Postgres 全文与地理半径。", tip: "分页游标。" },
      { title: "预约看房", detail: "日历冲突检测 + 消息通知。", tip: "防重复预约。" },
      { title: "信任", detail: "实名认证占位 + 举报入口。", tip: "敏感词过滤。" }
    ],
    "🏠",
    em({
      previewVariant: "house",
      radar: R(5, 5, 5, 5, 4),
      techStackDetail: "## 技术栈\n- **Next.js** App Router\n- PostGIS / 经纬度索引\n- 对象存储",
      structureDiagram: "apps/web\napps/api\ninfra/",
      codeSnippets: [
        { title: "地理查询", lang: "sql", code: "SELECT * FROM listings\nWHERE ST_DWithin(geom, ST_MakePoint(lng,lat)::geography, 2000);" }
      ],
      completionShowcase: "地图圈选 + 列表联动筛选，房东后台维护房源。",
      badge: { name: "O2O 信息平台", short: "FS-RENT", emoji: "🏠" }
    })
  )
];

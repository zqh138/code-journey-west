/** 题库种子：137 道（远超 100 题目标），含 meta（难度星、参考耗时、标签、B站搜索链接） */

export type PracticeQuestionSeed = {
  title: string;
  description: string;
  language: string;
  difficulty: "easy" | "medium" | "hard";
  type: "choice" | "code" | "bug_find" | "read_code" | "fill_blank" | "design";
  options: string | null;
  answer: string;
  explanation: string;
  extraMeta: string;
};

function meta(stars: number, mins: number, tags: string[], videoKeyword: string) {
  return JSON.stringify({
    starRating: stars,
    avgPassMinutes: mins,
    tags,
    videoUrl: `https://search.bilibili.com/all?keyword=${encodeURIComponent(videoKeyword)}`
  });
}

function qc(
  lang: string,
  title: string,
  desc: string,
  diff: "easy" | "medium" | "hard",
  typ: PracticeQuestionSeed["type"],
  opts: string[],
  ans: string,
  expl: string,
  stars: number,
  mins: number,
  tags: string[],
  vk: string
): PracticeQuestionSeed {
  return {
    title,
    description: desc,
    language: lang,
    difficulty: diff,
    type: typ,
    options: JSON.stringify(opts),
    answer: ans,
    explanation: expl,
    extraMeta: meta(stars, mins, tags, vk)
  };
}

function qo(
  lang: string,
  title: string,
  desc: string,
  diff: "easy" | "medium" | "hard",
  typ: "code" | "fill_blank" | "design",
  ans: string,
  expl: string,
  stars: number,
  mins: number,
  tags: string[],
  vk: string
): PracticeQuestionSeed {
  return {
    title,
    description: desc,
    language: lang,
    difficulty: diff,
    type: typ,
    options: null,
    answer: ans,
    explanation: expl,
    extraMeta: meta(stars, mins, tags, vk)
  };
}

const O = (s: string[]) => s;

function jsPack(): PracticeQuestionSeed[] {
  const L = "javascript";
  return [
    qc(L, "闭包：var 与循环", "`for (var i=0;i<3;i++){ setTimeout(()=>console.log(i),0) }` 最可能输出？", "medium", "read_code", O(["0 1 2", "3 3 3", "undefined", "报错"]), "3 3 3", "`var` 无块作用域，回调执行时 i 已为 3。", 3, 2.5, ["闭包", "异步"], "JavaScript闭包"),
    qc(L, "闭包：保存私有状态", "以下哪项最准确描述闭包？", "easy", "choice", O(["只能读全局变量", "函数与其词法环境的组合", "等同于匿名函数", "仅 async 函数才有"]), "函数与其词法环境的组合", "闭包让内部函数访问外部函数的变量。", 2, 1.2, ["闭包"], "JavaScript闭包"),
    qc(L, "🐛 找错：立即执行", "```js\nconst x = (function(){ return {a:1} }()\n```", "medium", "bug_find", O(["缺少右括号 )", "IIFE 语法错误", "return 后不能有对象", "无错误"]), "缺少右括号 )", "应为 `}());` 或 `}())`。", 3, 2, ["语法"], "JavaScript IIFE"),
    qc(L, "原型链终点", "`Object.getPrototypeOf(Object.prototype)` 是？", "easy", "choice", O(["Object.prototype", "null", "Function.prototype", "window"]), "null", "原型链顶端为 null。", 2, 1, ["原型链"], "JavaScript原型链"),
    qc(L, "instanceof 原理", "`instanceof` 主要检查？", "medium", "choice", O(["可枚举属性", "原型链上是否存在构造器的 prototype", "类型标签 typeof", "对象键数量"]), "原型链上是否存在构造器的 prototype", "沿 `__proto__` 链查找 `Ctor.prototype`。", 3, 2, ["原型链"], "instanceof原理"),
    qc(L, "🐛 找错：箭头函数", "```js\nconst obj = { x: 1, f: () => this.x }\n``` `obj.f()` 期望得到 1 时的问题？", "medium", "bug_find", O(["箭头函数不绑定 this", "obj 不能含方法", "this 被冻结", "无问题"]), "箭头函数不绑定 this", "应改为普通函数 `f(){ return this.x }`。", 3, 2.2, ["this", "ES6"], "箭头函数this"),
    qc(L, "async 返回值", "`async function f(){ return 1 }` 调用 `f()` 得到？", "easy", "read_code", O(["1", "Promise<1>", "undefined", "报错"]), "Promise<1>", "async 函数总是返回 Promise。", 2, 1.5, ["异步", "ES6"], "async await"),
    qc(L, "Promise 链", "`Promise.resolve(2).then(x=>x*2).then(x=>x+1)` 结果？", "easy", "read_code", O(["2", "4", "5", "Promise 挂起"]), "5", "2*2=4，+1=5。", 2, 1.3, ["Promise"], "Promise教程"),
    qc(L, "微任务 vs 宏任务", "`console.log(1); queueMicrotask(()=>console.log(2)); setTimeout(()=>console.log(3),0); console.log(4);` 输出顺序？", "medium", "read_code", O(["1 4 2 3", "1 2 4 3", "1 2 3 4", "1 4 3 2"]), "1 4 2 3", "同步 1,4 → 微任务 2 → 宏任务 3。", 4, 3, ["事件循环"], "JavaScript事件循环"),
    qc(L, "解构默认值", "`const {a=10} = {a: undefined};` 中 a？", "easy", "read_code", O(["undefined", "10", "报错", "null"]), "10", "值为 undefined 时触发默认值。", 2, 1, ["ES6", "解构"], "ES6解构"),
    qc(L, "展开与浅拷贝", "`const o={x:{y:1}}; const c={...o}; c.x.y=2; o.x.y` 为？", "medium", "read_code", O(["1", "2", "undefined", "报错"]), "2", "浅拷贝，嵌套对象仍共享引用。", 3, 2, ["ES6", "对象"], "浅拷贝深拷贝"),
    qo(L, "📝 填空：可选链", "补全：`const n = obj?.a?.b ?? ___` 表示 b 缺失时用 0。（只填空白处）", "easy", "fill_blank", "0", "空值合并 `?? 0`。", 2, 1, ["ES6"], "可选链"),
    qo(L, "📝 填空：模板字符串", "写出表达式：变量 `name` 拼成 `Hello, ${name}` 的 **字面量写法**（只写模板字符串本身，不含分号）。", "easy", "fill_blank", "`hello, ${name}`", "模板字符串用反引号。", 2, 1.2, ["ES6"], "模板字符串"),
    qc(L, "Symbol 用途", "Symbol 主要解决？", "easy", "choice", O(["更快算术", "创建唯一属性键", "替代 JSON", "加密字符串"]), "创建唯一属性键", "避免属性名冲突。", 2, 1, ["ES6"], "JavaScript Symbol"),
    qc(L, "🏗️ 设计：前端埋点", "统计按钮点击，如何避免阻塞主线程？", "medium", "design", O(["sendBeacon / 异步上报队列", "同步 XMLHttpRequest", "alert 记录", "写 cookie 即可"]), "sendBeacon / 异步上报队列", "优先 `navigator.sendBeacon` 或批量异步上报。", 4, 6, ["设计", "性能"], "前端埋点"),
    qo(L, "编程：数组去重", "用 ES6+ 写一行：将数组 `arr` 转为去重后的数组（答案写关键片段，用逗号分隔关键词）。", "easy", "code", "Array.from,new Set", "`Array.from(new Set(arr))` 或 `[...new Set(arr)]`。", 2, 3, ["ES6"], "Set去重"),
    qc(L, "class 字段", "类字段（class fields）属于？", "medium", "choice", O(["仅原型", "实例或类自身依语法而定", "仅静态", "编译器虚构"]), "实例或类自身依语法而定", "实例字段在每个实例上；static 在类上。", 3, 2, ["ES6"], "class字段"),
    qc(L, "🐛 找错：比较", "`[] == false` 与 `[] === false`？", "easy", "bug_find", O(["都 true", "== true === false", "都 false", "报错"]), "== true === false", "== 触发类型转换，=== 严格不等。", 2, 1.5, ["类型"], "JavaScript=="),
    qc(L, "迭代器协议", "可迭代对象需实现？", "medium", "choice", O(["[Symbol.iterator]", "[Symbol.asyncIterator] 必选", "next 在对象根上", "forEach"]), "[Symbol.iterator]", "`for...of` 使用 `@@iterator`。", 3, 2, ["ES6"], "迭代器协议"),
    qo(L, "📝 填空：顶层 await", "在 ES2022 模块中，可直接使用关键字 ______ 等待 Promise。（只填关键字）", "hard", "fill_blank", "await", "模块顶层 await。", 4, 2.5, ["ES6", "异步"], "顶层await"),
    qc(L, "WeakMap 键", "WeakMap 的键必须是？", "medium", "choice", O(["任意字符串", "对象", "数字", "Symbol"]), "对象", "弱引用键只能是对象。", 3, 1.8, ["ES6"], "WeakMap"),
    qc(L, "🏗️ 设计：防抖节流", "搜索框联想请求如何设计？", "medium", "design", O(["防抖；最后一次输入后请求", "每次 keydown 立即请求", "用 alert 节流", "仅 onblur"]), "防抖；最后一次输入后请求", "输入防抖 + 取消过期请求（AbortController）。", 4, 5, ["设计"], "防抖节流")
  ];
}

function pyPack(): PracticeQuestionSeed[] {
  const L = "python";
  return [
    qc(L, "列表推导：带条件", "`[x for x in range(10) if x%2==0]` 长度？", "easy", "read_code", O(["4", "5", "10", "0"]), "5", "0,2,4,6,8 共 5 个。", 2, 1.2, ["列表推导"], "Python列表推导"),
    qc(L, "推导式 vs map", "列表推导相对 map+lambda 常见优势？", "medium", "choice", O(["一定更快", "可读性更好且可带条件", "不能用条件", "只能处理字符串"]), "可读性更好且可带条件", "条件、嵌套更直观。", 3, 2, ["列表推导"], "列表推导"),
    qc(L, "装饰器本质", "装饰器通常返回？", "medium", "choice", O(["字符串", "新的可调用对象/包装函数", "列表", "模块"]), "新的可调用对象/包装函数", "高阶函数包装原函数。", 3, 2.5, ["装饰器"], "Python装饰器"),
    qc(L, "🐛 找错：装饰器顺序", "```python\n@b\n@a\ndef f(): pass\n``` 等价于？", "medium", "bug_find", O(["f = a(b(f))", "f = b(a(f))", "先执行 b 再定义 f", "语法错误"]), "f = a(b(f))", "靠近 def 的先应用：f=b(f); f=a(f)。", 4, 3, ["装饰器"], "装饰器顺序"),
    qc(L, "生成器 yield", "`def g(): yield 1; yield 2` 第一次 `next()`？", "easy", "read_code", O(["1", "2", "StopIteration", "None"]), "1", "首次在第一个 yield 暂停。", 2, 1.5, ["生成器"], "Python yield"),
    qc(L, "yield from", "`yield from` 用于？", "medium", "choice", O(["仅列表", "委托子迭代器", "导入模块", "异常捕获"]), "委托子迭代器", "把迭代委托给另一可迭代对象。", 3, 2, ["生成器"], "yield from"),
    qc(L, "GIL 含义", "CPython 中 GIL 主要影响？", "medium", "choice", O(["I/O 多线程一定慢", "CPU 密集多线程难以并行于多核", "无影响", "仅 Python2"]), "CPU 密集多线程难以并行于多核", "同一时刻只有一个线程执行字节码。", 4, 2.5, ["GIL"], "Python GIL"),
    qc(L, "绕过 GIL", "CPU 密集并行常用？", "medium", "choice", O(["threading", "multiprocessing / ProcessPool", "更多 GIL", "gc.disable"]), "multiprocessing / ProcessPool", "多进程利用多核。", 3, 2, ["GIL"], "multiprocessing"),
    qo(L, "📝 填空：生成器表达式", "`sum(___ for x in range(5))` 计算 0~4 平方和。（只填空白表达式）", "easy", "fill_blank", "x*x", "生成器表达式。", 2, 1, ["生成器"], "生成器表达式"),
    qo(L, "📝 填空：装饰器保留元数据", "应使用标准库 `functools.____` 包装被装饰函数以保留 docstring。", "medium", "fill_blank", "wraps", "`@functools.wraps(wrapped)`。", 3, 2, ["装饰器"], "functools wraps"),
    qc(L, "列表推导副作用", "在列表推导里修改外部状态？", "easy", "choice", O(["推荐做法", "不推荐，副作用难读", "语法禁止", "更快"]), "不推荐，副作用难读", "应用循环或生成器明确副作用。", 2, 1.2, ["列表推导"], "Python风格"),
    qc(L, "🏗️ 设计：可取消任务", "asyncio 里如何取消子任务？", "hard", "design", O(["task.cancel + await 处理 CancelledError", "os.kill 主进程", "不用 await", "用 threading"]), "task.cancel + await 处理 CancelledError", "保存 Task 句柄，cancel 并在合适点 await。", 5, 8, ["异步", "设计"], "asyncio取消"),
    qc(L, "is 与 ==", "`[] is []`？", "easy", "read_code", O(["True", "False", "Error", "None"]), "False", "不同对象身份。", 2, 1, ["对象模型"], "Python is"),
    qc(L, "默认参数陷阱", "可变默认参数问题？", "medium", "bug_find", O(["def f(a=[]): 共享同一列表", "无问题", "仅 Py2", "应用 *args"]), "def f(a=[]): 共享同一列表", "改用 None 再初始化。", 4, 2.5, ["陷阱"], "Python默认参数"),
    qc(L, "推导式嵌套", "`[(i,j) for i in range(2) for j in range(2)]` 长度？", "easy", "read_code", O(["2", "3", "4", "8"]), "4", "2*2 笛卡尔式展开。", 2, 1.5, ["列表推导"], "嵌套推导"),
    qo(L, "编程：字典计数", "写出关键词：用标准库统计可迭代对象元素频次常用的类名。", "easy", "code", "Counter,collections", "`collections.Counter`。", 2, 2, ["标准库"], "Counter"),
    qc(L, "生成器 send", "生成器 `send` 用于？", "hard", "choice", O(["只读迭代", "向生成器注入值作为 yield 表达式结果", "关闭文件", "加密"]), "向生成器注入值作为 yield 表达式结果", "协程风格双向通信。", 4, 3, ["生成器"], "生成器send"),
    qc(L, "🏗️ 设计：日志装饰器", "如何设计打印耗时且不破坏签名的装饰器？", "medium", "design", O(["functools.wraps + 记录时间差", "修改 builtins", "eval 参数字符串", "删除类型注解"]), "functools.wraps + 记录时间差", "wraps 保留元数据，time 前后差。", 4, 5, ["装饰器", "设计"], "日志装饰器"),
    qc(L, "GIL 与 I/O", "I/O 密集多线程通常？", "easy", "choice", O(["仍完全无并发", "可能因阻塞释放 GIL 而并发", "比进程快一倍", "禁用网络"]), "可能因阻塞释放 GIL 而并发", "阻塞时释放 GIL。", 2, 1.5, ["GIL"], "GIL IO"),
    qc(L, "🐛 找错：缩进", "Python3 混用 tab 与 space？", "easy", "bug_find", O(["总是合法", "TabError/IndentationError 风险", "自动修复无风险", "仅影响注释"]), "TabError/IndentationError 风险", "同一文件应统一缩进。", 2, 1, ["语法"], "Python缩进"),
    qc(L, "itertools 思路", "无限序列惰性求值常用模块？", "medium", "choice", O(["itertools", "pickle", "sqlite3", "enum"]), "itertools", "与生成器搭配。", 3, 2, ["标准库"], "itertools")
  ];
}

function javaPack(): PracticeQuestionSeed[] {
  const L = "java";
  return [
    qc(L, "HashMap get", "`map.get(k)` 无键时返回？", "easy", "read_code", O(["0", "null", "抛异常", "false"]), "null", "`get` 不抛；`getOrDefault` 可默认值。", 2, 1, ["集合"], "HashMap"),
    qc(L, "ConcurrentHashMap", "JDK8+ CHM 读操作通常？", "medium", "choice", O(["全局锁表", "分段/CAS 降低锁粒度", "单线程", "无并发版本"]), "分段/CAS 降低锁粒度", "读多写少优化。", 4, 3, ["集合", "并发"], "ConcurrentHashMap"),
    qc(L, "ArrayList vs LinkedList", "随机访问频繁选？", "easy", "choice", O(["LinkedList", "ArrayList", "Vector 总是最优", "Stack"]), "ArrayList", "数组连续内存，O(1) 索引。", 2, 1.5, ["集合"], "ArrayList"),
    qc(L, "🐛 找错：迭代删除", "for-each 遍历 ArrayList 时直接 `list.remove(obj)`？", "medium", "bug_find", O(["安全", "ConcurrentModificationException 风险", "自动同步", "仅 LinkedList 有问题"]), "ConcurrentModificationException 风险", "用迭代器 remove 或 removeIf。", 4, 2.5, ["集合"], "迭代删除"),
    qc(L, "线程 start", "`Thread` 执行任务调用？", "easy", "read_code", O(["run()", "start()", "execute()", "launch()"]), "start()", "`run()` 只会在当前线程同步执行。", 2, 1, ["多线程"], "Thread start"),
    qc(L, "synchronized", "实例方法 synchronized 锁？", "medium", "choice", O(["Class 对象", "当前实例 this", "字符串常量池", "无锁"]), "当前实例 this", "静态方法则锁 Class。", 3, 2, ["多线程"], "synchronized"),
    qc(L, "volatile", "volatile 保证？", "hard", "choice", O(["原子复合操作", "可见性有序性（有限）", "替代所有锁", "仅编译期"]), "可见性有序性（有限）", "不保证 i++ 原子性。", 4, 3.5, ["多线程", "JVM"], "volatile Java"),
    qc(L, "JVM 堆栈", "局部变量引用存在？", "easy", "choice", O(["堆", "栈帧", "元空间唯一", "本地方法栈永不存引用"]), "栈帧", "对象在堆，引用在栈。", 2, 1.5, ["JVM"], "JVM内存模型"),
    qc(L, "GC Root", "可作为 GC Root 的是？", "medium", "choice", O(["所有 null", "栈上引用、静态字段等", "已回收对象", "弱引用队列唯一"]), "栈上引用、静态字段等", "从根可达性分析。", 3, 2.5, ["JVM"], "GC Root"),
    qc(L, "单例模式（线程安全）", "懒加载双重检查要？", "medium", "design", O(["volatile 实例字段防重排序", "public 字段无需 volatile", "用 Random", "两个 synchronized 足够"]), "volatile 实例字段防重排序", "防止半初始化读取。", 4, 4, ["设计模式", "JVM"], "双重检查锁"),
    qc(L, "工厂模式收益", "工厂模式主要？", "easy", "choice", O(["删除接口", "封装创建细节", "加速 GC", "替代继承"]), "封装创建细节", "解耦构造逻辑。", 2, 1.5, ["设计模式"], "工厂模式"),
    qc(L, "🏗️ 设计：线程池参数", "CPU 密集线程池大小经验？", "medium", "design", O(["Ncpu+1 左右", "越大越好", "固定 1", "等于堆大小"]), "Ncpu+1 左右", "I/O 型可更大；需压测。", 4, 6, ["多线程", "设计"], "线程池参数"),
    qc(L, "HashSet 复杂度", "平均情况下 add/contains？", "easy", "choice", O(["O(n)", "O(1)", "O(log n)", "O(n^2)"]), "O(1)", "哈希表实现。", 2, 1, ["集合"], "HashSet"),
    qo(L, "📝 填空：接口默认方法", "Java8+ 接口里用关键字 ______ 提供方法体。（只填关键字）", "easy", "fill_blank", "default", "`default void m(){}`", 2, 1, ["Java8"], "default方法"),
    qc(L, "CopyOnWriteArrayList", "适用场景？", "medium", "choice", O(["写多读少", "读多写少", "只写不读", "排序唯一"]), "读多写少", "写时复制，读几乎无锁。", 3, 2, ["集合", "并发"], "CopyOnWriteArrayList"),
    qc(L, "🐛 找错：== 与 equals", "比较两个字符串内容应优先？", "easy", "bug_find", O(["==", "equals", "hashCode", "compareTo 仅排序"]), "equals", "`==` 比引用。", 2, 1, ["集合"], "String equals"),
    qc(L, "观察者模式", "JDK 中典型？", "medium", "choice", O(["Observer/Observable（旧）或事件监听", "只有 Stack", "FileInputStream", "Math"]), "Observer/Observable（旧）或事件监听", "现代可用 PropertyChangeSupport 等。", 3, 2, ["设计模式"], "观察者模式"),
    qo(L, "编程：线程安全计数", "写出关键词：原子整型类 `java.util.concurrent.atomic._______`。", "easy", "code", "AtomicInteger", "原子类。", 2, 2, ["多线程"], "AtomicInteger"),
    qc(L, "类加载双亲委派", "好处？", "medium", "choice", O(["更快启动", "避免核心类被覆盖、保证唯一性", "禁用反射", "减少堆"]), "避免核心类被覆盖、保证唯一性", "父加载器优先。", 3, 2.5, ["JVM"], "双亲委派"),
    qc(L, "🏗️ 设计：短 URL", "如何设计分布式发号？", "hard", "design", O(["发号器+62进制编码+DB唯一索引", "纯随机不查重", "用 int 溢出", "MD5 截断不冲突"]), "发号器+62进制编码+DB唯一索引", "全局唯一、可扩展分片。", 5, 10, ["设计"], "短链接设计"),
    qc(L, "BlockingQueue", "生产者消费者常用？", "medium", "choice", O(["ArrayBlockingQueue 等", "HashMap", "StringBuilder", "TreeSet"]), "ArrayBlockingQueue 等", "阻塞队列解耦。", 3, 2, ["并发"], "BlockingQueue")
  ];
}

function cppPack(): PracticeQuestionSeed[] {
  const L = "cpp";
  return [
    qc(L, "指针与引用", "函数参数想避免拷贝且可改实参，常用？", "easy", "choice", O(["值传递", "指针或引用", "宏", "typedef"]), "指针或引用", "大对象传 const 引用。", 2, 1.5, ["指针"], "C++引用"),
    qc(L, "野指针来源", "下列哪项最易导致悬空指针？", "medium", "bug_find", O(["栈对象返回其指针/引用", "智能指针 unique_ptr", "vector::at", "constexpr"]), "栈对象返回其指针/引用", "生命周期结束仍使用。", 4, 2.5, ["内存"], "野指针"),
    qc(L, "vector push_back", "均摊复杂度？", "easy", "choice", O(["O(n)", "均摊 O(1)", "O(log n)", "O(n^2)"]), "均摊 O(1)", "动态扩容摊还。", 2, 1.5, ["STL"], "vector复杂度"),
    qc(L, "map 底层", "std::map 通常为？", "medium", "choice", O(["哈希表", "红黑树", "链表", "数组"]), "红黑树", "有序关联容器。", 3, 2, ["STL"], "std map"),
    qc(L, "🐛 找错：迭代器失效", "vector 中间 erase 后？", "medium", "bug_find", O(["后续迭代器可能失效", "永远安全", "仅 end 失效", "自动重映射"]), "后续迭代器可能失效", "需用返回值续迭代。", 4, 3, ["STL"], "vector迭代器失效"),
    qc(L, "RAII", "RAII 核心思想？", "medium", "choice", O(["手动 new/delete", "构造获取资源析构释放", "不用析构函数", "仅 Java"]), "构造获取资源析构释放", "与智能指针配合。", 3, 2, ["内存"], "RAII"),
    qc(L, "unique_ptr", "独占所有权转移用？", "easy", "read_code", O(["拷贝构造", "std::move", "隐式转移", "clone"]), "std::move", "禁止拷贝，可移动。", 2, 1.5, ["内存", "STL"], "unique_ptr"),
    qc(L, "模板特化", "全特化与偏特化？", "hard", "choice", O(["全特化无模板参数列表", "偏特化只能用于类模板部分参数", "二者相同", "模板不能特化"]), "偏特化只能用于类模板部分参数", "函数模板只有全特化/重载。", 5, 4, ["模板"], "模板特化"),
    qc(L, "SFINAE", "SFINAE 含义？", "hard", "choice", O(["替换失败不是错误", "编译必失败", "运行时检查", "仅概念约束"]), "替换失败不是错误", "重载决议排除不适配模板。", 5, 3.5, ["模板"], "SFINAE"),
    qo(L, "📝 填空：智能指针", "共享所有权用 `std::_________`。（只填类型名）", "easy", "fill_blank", "shared_ptr", "引用计数。", 2, 1, ["内存"], "shared_ptr"),
    qo(L, "编程：swap", "写出 STL 算法名：交换两个迭代器区间元素常用 `std::____`。 ", "easy", "code", "swap", "`std::swap` 或 `iter_swap` 视语境；填 swap 即可匹配。", 2, 2, ["STL"], "std swap"),
    qc(L, "new/delete vs malloc", "new 相对 malloc？", "medium", "choice", O(["只分配不构造", "会调用构造函数", "更慢永不使用", "不能抛异常"]), "会调用构造函数", "配对 delete 析构。", 3, 2, ["内存"], "new malloc"),
    qc(L, "🏗️ 设计：对象池", "高频分配小对象如何降低碎片？", "medium", "design", O(["对象池/内存池", "每次 new 最大块", "禁用析构", "全局 static 无限增长"]), "对象池/内存池", "复用固定槽位。", 4, 6, ["内存", "设计"], "对象池"),
    qc(L, "const  correctness", "`const int*` 与 `int* const`？", "medium", "read_code", O(["相同", "前者指向常量，后者指针常量", "都改不了", "非法"]), "前者指向常量，后者指针常量", "从右向左读。", 3, 2.5, ["指针"], "const指针"),
    qc(L, "emplace_back", "相对 push_back 优势？", "medium", "choice", O(["总是慢", "原地构造减少拷贝/移动", "只用于 map", "线程安全"]), "原地构造减少拷贝/移动", "直接构造元素。", 3, 2, ["STL"], "emplace_back"),
    qc(L, "🐛 找错：未定义行为", "有符号整型溢出？", "medium", "bug_find", O(["明确定义为回绕", "C++ 中为 UB", "等价于 %", "安全"]), "C++ 中为 UB", "应避免依赖溢出。", 4, 2, ["内存"], "有符号溢出"),
    qc(L, "std::sort", "平均复杂度？", "easy", "choice", O(["O(n)", "O(n log n)", "O(n^2)", "O(log n)"]), "O(n log n)", "典型 introsort。", 2, 1, ["STL"], "std sort"),
    qc(L, "移动语义目的", "主要减少？", "easy", "choice", O(["头文件", "深拷贝开销", "注释", "宏"]), "深拷贝开销", "转移资源所有权。", 2, 1.5, ["内存"], "移动语义"),
    qc(L, "🏗️ 设计：LRU Cache", "O(1) get/put 组合？", "hard", "design", O(["哈希表 + 双向链表", "单链表", "数组扫描", "priority_queue"]), "哈希表 + 双向链表", "经典结构。", 5, 8, ["设计", "STL"], "LRU缓存"),
    qc(L, "模板 typename", "依赖嵌套名需？", "hard", "choice", O(["typename 或 class 消歧义", "永远不用", "只用 auto", "delete"]), "typename 或 class 消歧义", "`typename T::iterator it`。", 4, 3, ["模板"], "typename"),
    qc(L, "vector reserve", "预先知道大小时？", "easy", "choice", O(["reserve 减少重分配", "永不调用", "只能 shrink", "会排序"]), "reserve 减少重分配", "预留容量。", 2, 1.2, ["STL"], "vector reserve")
  ];
}

function goHtmlCss(): PracticeQuestionSeed[] {
  return [
    qc("go", "goroutine 调度", "Go 运行时调度器主要在？", "medium", "choice", O(["内核独占一个线程", "用户态多路复用+M:N", "单线程无并发", "仅 syscall"]), "用户态多路复用+M:N", "轻量协程。", 3, 2, ["Go"], "goroutine"),
    qc("go", "channel 关闭", "向已关闭 channel 发送？", "easy", "read_code", O(["阻塞", "panic", "成功", "丢弃"]), "panic", "recv 零值可继续。", 3, 1.5, ["Go"], "channel关闭"),
    qc("go", "defer 顺序", "多个 defer？", "easy", "read_code", O(["随机", "LIFO", "FIFO", "并行"]), "LIFO", "栈式延迟执行。", 2, 1, ["Go"], "defer"),
    qc("go", "🐛 找错：:=", "包级短变量声明？", "medium", "bug_find", O([":= 只能在函数内", ":= 任意位置", ":= 仅常量", ":= 仅 for"]), ":= 只能在函数内", "包级用 var。", 3, 2, ["Go"], "Go短变量"),
    qc("go", "interface{}", "`interface{}` 现推荐别名？", "easy", "choice", O(["any", "void", "Object", "dynamic"]), "any", "Go1.18+。", 2, 1, ["Go"], "Go any"),
    qc("go", "🏗️ 设计：context 取消", "HTTP 处理中传递取消？", "medium", "design", O(["context.WithCancel/Timeout", "time.Sleep 唯一", "全局变量", "panic"]), "context.WithCancel/Timeout", "沿调用链传递。", 4, 5, ["设计"], "context取消"),
    qc("html", "语义化", "整页主内容容器推荐？", "easy", "choice", O(["<div id=main>", "<main>", "<span>", "<section> 必须唯一"]), "<main>", "辅助无障碍。", 2, 1, ["HTML"], "HTML语义化"),
    qc("html", "🐛 找错：img alt", "装饰性图片 alt 应？", "easy", "bug_find", O(["空字符串或 role=presentation", "重复长段落", "不写 alt", "用 title 替代"]), "空字符串或 role=presentation", "屏幕阅读器友好。", 2, 1, ["HTML"], "img alt"),
    qc("html", "表单 method", "幂等查询常用？", "easy", "choice", O(["POST", "GET", "PUT", "CONNECT"]), "GET", "不改变服务器状态。", 2, 1, ["HTML"], "HTTP GET"),
    qc("css", "盒模型 box-sizing", "`border-box` 含义？", "medium", "choice", O(["width 含 padding+border", "width 仅 content", "忽略 margin", "禁用 border"]), "width 含 padding+border", "更直观布局。", 3, 2, ["CSS"], "box-sizing"),
    qc("css", "flex 主轴对齐", "`justify-content: space-between`？", "easy", "read_code", O(["两端贴边均匀分布", "全居中", "纵向", "换行"]), "两端贴边均匀分布", "主轴剩余空间分配。", 2, 1.2, ["CSS"], "flex布局"),
    qo("css", "📝 填空：层叠", "控制层叠顺序的属性之一是 `z-____`。（只填后半段）", "easy", "fill_blank", "index", "`z-index`。", 2, 1, ["CSS"], "z-index")
  ];
}

function extraPack(): PracticeQuestionSeed[] {
  const J = "javascript";
  const P = "python";
  const Ja = "java";
  const C = "cpp";
  return [
    qc(J, "Promise.all 行为", "`Promise.all` 任一 reject？", "easy", "read_code", O(["忽略", "整体 reject", "返回 undefined", "无限等待"]), "整体 reject", "短路失败。", 2, 1.2, ["异步"], "Promise.all"),
    qc(J, "Object.assign", "浅拷贝源对象枚举属性？", "easy", "choice", O(["深拷贝", "浅合并", "仅 symbol", "冻结对象"]), "浅合并", "一层拷贝。", 2, 1, ["ES6"], "Object.assign"),
    qc(P, "with 语句", "Python 推荐？", "easy", "choice", O(["推荐", "不推荐使用", "3.12 必选", "替代 import"]), "不推荐使用", "上下文管理用 with 指 `open()` 那类。", 2, 1, ["语法"], "Python with"),
    qc(P, "列表切片", "`[0,1,2,3][1:3]`？", "easy", "read_code", O(["[1,2]", "[1,2,3]", "[0,1]", "[]"]), "[1,2]", "右开区间。", 2, 1, ["列表推导"], "Python切片"),
    qc(Ja, "TreeMap", "TreeMap 按键排序依赖？", "medium", "choice", O(["hashCode", "Comparator 或 Comparable", "插入顺序", "随机"]), "Comparator 或 Comparable", "红黑树有序。", 3, 2, ["集合"], "TreeMap"),
    qc(Ja, "wait/notify", "必须在哪持有监视器？", "medium", "choice", O(["任意", "对同步对象持有锁的同步块内", "main", "静态初始化"]), "对同步对象持有锁的同步块内", "避免 IllegalMonitorStateException。", 4, 2.5, ["多线程"], "wait notify"),
    qc(C, "std::unordered_map", "平均查找？", "easy", "choice", O(["O(1) 均摊", "O(log n)", "O(n)", "O(n^2)"]), "O(1) 均摊", "哈希表。", 2, 1, ["STL"], "unordered_map"),
    qc(C, "虚函数", "通过基类指针调用重写方法需要？", "medium", "choice", O(["virtual", "static", "inline 必须", "friend"]), "virtual", "动态绑定。", 3, 2, ["内存"], "C++虚函数")
  ];
}

/** 第二批次：再增一批题目，保证体感上「大题库」 */
function wave2Pack(): PracticeQuestionSeed[] {
  const J = "javascript";
  const P = "python";
  const Ja = "java";
  const C = "cpp";
  return [
    qc(J, "JSON.stringify(undefined)", "`JSON.stringify({a:undefined})`？", "medium", "read_code", O(['{"a":null}', "{}", "undefined", "抛错"]), "{}", "undefined 值在对象中常被省略。", 3, 2, ["ES6"], "JSON.stringify"),
    qc(J, "Number.isNaN", "`Number.isNaN('NaN')`？", "easy", "read_code", O(["true", "false", "抛错", "NaN"]), "false", "字符串不是 NaN。", 2, 1, ["类型"], "Number.isNaN"),
    qc(J, "🐛 找错：parseInt", "`parseInt('08')` 在非严格老环境？", "medium", "bug_find", O(["一定是 8", "可能按八进制解析得 0", "NaN", "抛错"]), "可能按八进制解析得 0", "应写 `parseInt(s, 10)`。", 3, 2, ["陷阱"], "parseInt"),
    qo(J, "📝 填空：严格模式", "脚本首行写字符串 `'use ___'` 开启严格模式。", "easy", "fill_blank", "strict", "严格模式。", 2, 1, ["ES6"], "use strict"),
    qc(J, "🏗️ 设计：前端路由", "SPA 路由与 SEO 如何兼顾？", "medium", "design", O(["预渲染/SSR + 合理 meta", "只用 hash 不管 SEO", "禁用爬虫", "全用 iframe"]), "预渲染/SSR + 合理 meta", "关键页服务端输出或静态生成。", 4, 6, ["设计"], "SPA SEO"),
    qc(J, "事件捕获", "第三个参数 `true` 表示？", "medium", "choice", O(["冒泡阶段", "捕获阶段", "一次性", "被动监听"]), "捕获阶段", "`addEventListener(type, fn, true)`。", 3, 2, ["DOM"], "addEventListener捕获"),
    qc(P, "字典推导", "`{x:x*x for x in range(3)}[2]`？", "easy", "read_code", O(["2", "4", "KeyError", "None"]), "4", "平方。", 2, 1.5, ["列表推导"], "字典推导"),
    qc(P, "🐛 找错：可变默认", "`def f(a=[]):\n a.append(1)\n return a` 连续两次 `f()`？", "medium", "bug_find", O(["两次都 [1]", "第二次 [1,1]", "报错", "两次都 []"]), "第二次 [1,1]", "共享默认列表。", 4, 2.5, ["陷阱"], "Python默认参数"),
    qo(P, "编程：读取环境变量", "写出标准库模块名：_______ 可 `os.environ`。", "easy", "code", "os", "`import os`。", 2, 1.5, ["标准库"], "Python os"),
    qc(P, "🏗️ 设计：限流", "API 防刷常用？", "medium", "design", O(["令牌桶/漏桶 + 429", "无限 QPS", "只前端校验", "sleep 用户"]), "令牌桶/漏桶 + 429", "网关或中间件统一限流。", 4, 5, ["设计"], "API限流"),
    qc(P, "asyncio gather", "`asyncio.gather` 默认一个任务异常？", "medium", "read_code", O(["全部取消", "默认传播需 await 处理", "忽略", "死锁"]), "默认传播需 await 处理", "`return_exceptions` 可改行为。", 4, 3, ["异步"], "asyncio gather"),
    qc(Ja, "Optional", "Java 8 `Optional.of(null)`？", "medium", "read_code", O(["empty", "NPE", "正常", "编译错"]), "NPE", "应 `Optional.ofNullable`。", 3, 2, ["Java8"], "Optional"),
    qc(Ja, "🐛 找错：字符串拼接", "循环内 `s = s + item` 大列表？", "medium", "bug_find", O(["O(n) 总", "O(n^2) 复制风险", "一定最快", "GC 无影响"]), "O(n^2) 复制风险", "用 StringBuilder。", 4, 2.5, ["集合"], "StringBuilder"),
    qo(Ja, "📝 填空：接口方法", "Java8+ 接口中静态方法用关键字 ______。", "easy", "fill_blank", "static", "`static void util(){}`", 2, 1, ["Java8"], "接口静态方法"),
    qc(Ja, "🏗️ 设计：幂等键", "支付回调如何保证幂等？", "hard", "design", O(["业务幂等键+唯一索引", "只靠重试", "随机 UUID 不存库", "信任第三方永不重复"]), "业务幂等键+唯一索引", "订单号+状态机。", 5, 8, ["设计"], "支付幂等"),
    qc(Ja, "Stream map", "`list.stream().map(String::toUpperCase)` 惰性？", "easy", "choice", O(["立即执行", "中间操作惰性", "终端操作", "编译期"]), "中间操作惰性", "需 terminal 触发。", 2, 1.5, ["集合"], "Java Stream"),
    qc(C, "std::array", "`std::array` 与 C 数组栈分配？", "easy", "choice", O(["通常栈上大小固定", "总在堆", "不能存 int", "无 size"]), "通常栈上大小固定", "轻量固定长度。", 2, 1.5, ["STL"], "std array"),
    qc(C, "🐛 找错：未初始化", "局部 `int x;` 直接 `cout<<x`？", "medium", "bug_find", O(["UB", "一定 0", "编译错", "安全"]), "UB", "未定义行为。", 4, 2, ["内存"], "未初始化变量"),
    qo(C, "📝 填空：禁止拷贝", "声明类不可拷贝常用 `ClassName(const ClassName&) = ____;`", "medium", "fill_blank", "delete", "`= delete`。", 3, 2, ["内存"], "= delete"),
    qc(C, "🏗️ 设计：无锁队列", "MPMC 高并发队列思路？", "hard", "design", O(["环形缓冲+原子 CAS 或成熟库", "mutex 全局一把", "vector 头删", "单线程假多线程"]), "环形缓冲+原子 CAS 或成熟库", "无锁结构复杂需充分测试。", 5, 10, ["设计", "并发"], "无锁队列"),
    qc(C, "std::lower_bound", "在有序 vector 上查找下界复杂度？", "medium", "choice", O(["O(n)", "O(log n)", "O(1)", "O(n log n)"]), "O(log n)", "二分。", 3, 2, ["STL"], "lower_bound"),
    qc("go", "select 随机", "多个 channel 同时就绪？", "medium", "choice", O(["伪随机公平选择一个", "按顺序", "全执行", "死锁"]), "伪随机公平选择一个", "避免饥饿。", 3, 2, ["Go"], "go select"),
    qc("go", "panic recover", "`recover` 必须在？", "medium", "choice", O(["defer 函数内", "main 任意处", "init", "全局"]), "defer 函数内", "仅延迟调用栈有效。", 3, 2, ["Go"], "recover"),
    qo("go", "📝 填空：模块路径", "Go 模块文件名为 ____。mod（只填扩展名前单词）。", "easy", "fill_blank", "go", "`go.mod`。", 2, 1, ["Go"], "go mod"),
    qc("html", "viewport", "移动端适配常用 meta？", "easy", "choice", O(["viewport", "refresh", "charset 即可", "robots"]), "viewport", "宽度与缩放。", 2, 1, ["HTML"], "viewport"),
    qo("html", "📝 填空：可访问性", "图片内容描述用 ______ 属性（小写）。", "easy", "fill_blank", "alt", "替代文本。", 2, 1, ["HTML"], "img alt"),
    qc("css", "BFC", "BFC 可解决？", "medium", "choice", O(["外边距折叠等布局问题", "加密", "动画帧率", "字体渲染"]), "外边距折叠等布局问题", "块级格式化上下文。", 3, 2.5, ["CSS"], "BFC"),
    qc("css", "🏗️ 设计：暗色模式", "站点级暗色切换设计？", "medium", "design", O(["CSS 变量+类名/data-theme+持久化", "每页手写颜色", "仅图片反色", "禁止 prefers-color-scheme"]), "CSS 变量+类名/data-theme+持久化", "与系统偏好可组合。", 4, 5, ["设计"], "暗色模式CSS"),
    qc(J, "Proxy 基础", "`new Proxy(target, {get})` 拦截？", "hard", "choice", O(["属性读取", "仅删除", "原型链不可改", "只能数组"]), "属性读取", "可编程元编程。", 4, 3, ["ES6"], "JavaScript Proxy"),
    qc(P, "GIL 与 C 扩展", "释放 GIL 的常见情况？", "medium", "choice", O(["许多 C 扩展在计算密集段释放", "永不释放", "仅主线程", "仅 asyncio"]), "许多 C 扩展在计算密集段释放", "NumPy 等可能释放。", 3, 2.5, ["GIL"], "GIL C扩展"),
    qc(Ja, "JVM 分代", "新生代收集通常？", "medium", "choice", O(["复制算法思想", "永不压缩", "全表扫描", "只用栈"]), "复制算法思想", "From/To survivor。", 3, 2.5, ["JVM"], "新生代GC"),
    qc(C, "std::function", "`std::function` 可能开销？", "medium", "choice", O(["类型擦除与小对象优化/堆分配可能", "零开销", "仅内联", "不能用 lambda"]), "类型擦除与小对象优化/堆分配可能", "热点路径慎用。", 4, 3, ["STL"], "std function")
  ];
}

export const practiceQuestionsSeed: PracticeQuestionSeed[] = [
  ...jsPack(),
  ...pyPack(),
  ...javaPack(),
  ...cppPack(),
  ...goHtmlCss(),
  ...extraPack(),
  ...wave2Pack()
];


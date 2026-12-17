import type { LangTutorial, TutorialLesson } from "./types";

function lesson(input: {
  id: string;
  title: string;
  concept: string;
  code: string;
  codeLang: string;
}): TutorialLesson {
  return {
    id: input.id,
    title: input.title,
    concept: input.concept,
    tips: [
      "先跑通最小可运行示例，再扩展功能。",
      "每节课至少完成 1 个小练习，强化记忆。",
      "遇到报错先看第一行有效信息，再定位到对应代码。",
    ],
    mistakes: [
      { title: "只看不练", desc: "教程看懂不代表会写，必须自己动手输入并运行。" },
      { title: "一次学太多", desc: "建议单次聚焦一个主题，避免信息过载。" },
      { title: "忽略复盘", desc: "每次学习后写 3 句总结，可以显著提升吸收率。" },
    ],
    code: input.code,
    codeLang: input.codeLang,
    exercises: [
      "根据示例代码做一个轻微改造并运行通过。",
      "给当前主题写 5 行以内的最小示例。",
      "把本节关键点复述给同学或记录到笔记。",
    ],
    summary: [
      "理解概念 + 动手实践是最高效组合。",
      "把复杂问题拆分为小步骤最容易推进。",
      "养成持续复盘习惯，学习效果更稳定。",
    ],
  };
}

export const pythonTutorial: LangTutorial = {
  id: "python",
  icon: "🐍",
  name: "Python",
  color: "#3776AB",
  lessons: [
    lesson({
      id: "python-setup",
      title: "环境搭建与第一个程序",
      concept:
        "Python 语法简洁，适合入门。先安装 Python 3.10+，确认 `python --version` 可用，再用编辑器运行第一个脚本。",
      codeLang: "python",
      code: "name = input('你叫什么名字？')\nprint(f'你好，{name}！欢迎来到代码西行记')",
    }),
    lesson({
      id: "python-oop",
      title: "类与对象基础",
      concept:
        "通过 class 把数据和行为封装在一起，常用 `__init__` 初始化实例，便于组织复杂程序。",
      codeLang: "python",
      code: "class Student:\n    school = '代码西行记 学院'\n    def __init__(self, name):\n        self.name = name\n\nprint(Student('小明').name)",
    }),
  ],
};

export const javascriptTutorial: LangTutorial = {
  id: "javascript",
  icon: "🟨",
  name: "JavaScript",
  color: "#f7df1e",
  lessons: [
    lesson({
      id: "javascript-basics",
      title: "变量与流程控制",
      concept:
        "JavaScript 是 Web 交互核心语言。先掌握变量、条件和循环，再学习函数与事件。",
      codeLang: "javascript",
      code: "const goal = '完成今天学习';\nif (goal) {\n  console.log('继续前进');\n}",
    }),
    lesson({
      id: "javascript-dom",
      title: "DOM 与事件",
      concept:
        "通过 DOM 可以读取和修改页面结构，事件机制让页面具备交互能力。",
      codeLang: "javascript",
      code: "const btn = document.querySelector('#start');\nbtn?.addEventListener('click', () => {\n  console.log('开始学习');\n});",
    }),
  ],
};

export const typescriptTutorial: LangTutorial = {
  id: "typescript",
  icon: "🟦",
  name: "TypeScript",
  color: "#3178C6",
  lessons: [
    lesson({
      id: "typescript-types",
      title: "类型系统入门",
      concept:
        "TypeScript 在 JavaScript 基础上增加静态类型，能在编码阶段提前发现大量问题。",
      codeLang: "typescript",
      code: "type User = { id: string; name: string };\nconst me: User = { id: '1', name: 'Alice' };\nconsole.log(me.name);",
    }),
    lesson({
      id: "typescript-interface",
      title: "接口与函数签名",
      concept:
        "接口用于描述对象结构和行为契约，在多人协作时可以减少沟通成本。",
      codeLang: "typescript",
      code: "interface Task {\n  title: string;\n  done: boolean;\n}\n\nconst task: Task = { title: '练习 TS', done: false };",
    }),
  ],
};

export const javaTutorial: LangTutorial = {
  id: "java",
  icon: "🟧",
  name: "Java",
  color: "#ED8B00",
  lessons: [
    lesson({
      id: "java-start",
      title: "Java 开发环境与主函数",
      concept:
        "Java 程序从 `main` 方法启动。先安装 JDK，再用 `javac` 与 `java` 完成编译和运行。",
      codeLang: "java",
      code: "public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, 代码西行记\");\n  }\n}",
    }),
    lesson({
      id: "java-oop",
      title: "面向对象核心",
      concept:
        "Java 以类和对象组织代码，常见能力包括封装、继承与多态。",
      codeLang: "java",
      code: "class Student {\n  String name;\n  Student(String name) { this.name = name; }\n}\n\nSystem.out.println(new Student(\"小王\").name);",
    }),
  ],
};
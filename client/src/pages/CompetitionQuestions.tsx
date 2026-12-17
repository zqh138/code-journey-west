import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCompetition, useCompetitionQuestions, type CompQuestion } from "../hooks/useCareerCompetition";
import Editor from "@monaco-editor/react";

const codeTemplates: Record<string, string> = {
  javascript: "function solve() {\n  // 在这里写你的代码\n}\n",
  python3: "def solve():\n    # 在这里写你的代码\n    pass\n",
  java: "class Solution {\n  public void solve() {\n    // 在这里写你的代码\n  }\n}\n",
  cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main(){\n  // code\n  return 0;\n}\n"
};

export default function CompetitionQuestions() {
  const { id = "" } = useParams();
  const cq = useCompetition(id);
  const [difficulty, setDifficulty] = useState("");
  const [year, setYear] = useState<number | "">("");
  const q = useCompetitionQuestions(id, { difficulty: difficulty || undefined, year });
  const items = q.data ?? [];
  const [selected, setSelected] = useState<CompQuestion | null>(null);
  const [choice, setChoice] = useState("");
  const [lang, setLang] = useState("javascript");
  const [code, setCode] = useState(codeTemplates.javascript);
  const [result, setResult] = useState("");

  const years = useMemo(() => Array.from(new Set(items.map((x) => x.year).filter(Boolean) as number[])).sort((a, b) => b - a), [items]);

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        <div className="glass rounded-2xl p-5">
          <div className="text-2xl font-black">{cq.data?.name ?? "竞赛题库"}</div>
          <div className="text-white/65 mt-1">题目数量：{items.length}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="">全部难度</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>
            <select className="input" value={year} onChange={(e) => setYear(e.target.value ? Number(e.target.value) : "")}>
              <option value="">全部年份</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="glass rounded-2xl p-4 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-white/50">
                <tr>
                  <th className="text-left py-2">年份</th>
                  <th className="text-left py-2">题目</th>
                  <th className="text-left py-2">类型</th>
                  <th className="text-left py-2">难度</th>
                </tr>
              </thead>
              <tbody>
                {items.map((x) => (
                  <tr key={x.id} className="border-t border-white/10 cursor-pointer hover:bg-white/5" onClick={() => { setSelected(x); setResult(""); setChoice(""); }}>
                    <td className="py-3">{x.year ?? "-"}</td>
                    <td>{x.title}</td>
                    <td>{x.type === "coding" ? "💻 编程题" : "📝 选择题"}</td>
                    <td>{x.difficulty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="glass rounded-2xl p-4">
            {!selected ? (
              <div className="text-white/60">选择左侧题目开始练习</div>
            ) : (
              <div className="space-y-3">
                <div className="text-lg font-bold">{selected.title}</div>
                <div className="text-sm text-white/75 whitespace-pre-wrap">{selected.content}</div>
                {selected.type === "coding" ? (
                  <>
                    <div className="flex gap-2">
                      <select
                        className="input"
                        value={lang}
                        onChange={(e) => {
                          const next = e.target.value;
                          if (next === lang) return;
                          if (!confirm("切换语言将重置当前代码，确认切换？")) return;
                          setLang(next);
                          setCode(codeTemplates[next] ?? codeTemplates.javascript);
                        }}
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python3">Python3</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                      </select>
                    </div>
                    <div className="border border-white/10 overflow-hidden">
                      <Editor height="360px" theme="vs-dark" language={lang === "python3" ? "python" : lang} value={code} onChange={(v) => setCode(v ?? "")} options={{ minimap: { enabled: false }, fontSize: 14 }} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="btn-primary"
                        onClick={() => {
                          const kw = selected.answer.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
                          const ok = code.length > 20 && kw.some((k) => code.toLowerCase().includes(k));
                          setResult(ok ? "✅ 通过：恭喜！代码已通过" : "❌ 答案错误或关键词不足，请继续优化");
                        }}
                      >
                        提交代码
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-2">
                      {["A", "B", "C", "D"].map((k) => (
                        <button key={k} className={["btn-ghost justify-start", choice === k ? "!border-brand-400 !text-brand-200" : ""].join(" ")} onClick={() => setChoice(k)}>
                          {k}. 选项 {k}
                        </button>
                      ))}
                    </div>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        if (!choice) return;
                        setResult(choice.toLowerCase() === selected.answer.toLowerCase() ? "✅ 回答正确！+1" : "❌ 回答错误");
                      }}
                    >
                      提交答案
                    </button>
                  </>
                )}
                {result ? (
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <div>{result}</div>
                    <div className="text-xs text-white/70 mt-1">解析：{selected.explanation}</div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
        <div className="text-sm text-white/60">共收录 {years.length} 年真题，{items.length} 道题目</div>
      </div>
    </div>
  );
}


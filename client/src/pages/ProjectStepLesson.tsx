import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useProjectDetail, useUpdateProjectSteps } from "../hooks/useProjects";
import { buildProjectStepLesson, buildProjectStepMeta } from "../lib/projectStepLesson";

function stepHref(projectId: string, index: number) {
  return `/projects/${projectId}/steps/${index + 1}`;
}

export default function ProjectStepLesson() {
  const { id = "", stepIndex = "" } = useParams();
  const q = useProjectDetail(id);
  const upSteps = useUpdateProjectSteps(id);
  const currentIndex = Number(stepIndex) - 1;

  const lesson = useMemo(() => {
    if (!q.data || currentIndex < 0) return null;
    return buildProjectStepLesson(q.data, currentIndex);
  }, [currentIndex, q.data]);

  const meta = useMemo(() => {
    if (!q.data || currentIndex < 0) return null;
    return buildProjectStepMeta(q.data, currentIndex);
  }, [currentIndex, q.data]);

  const completed = q.data?.completedSteps ?? [];
  const checked = currentIndex >= 0 ? completed.includes(currentIndex) : false;

  async function toggleCurrentStep(nextChecked: boolean) {
    if (!q.data || currentIndex < 0) return;
    const set = new Set(completed);
    if (nextChecked) set.add(currentIndex);
    else set.delete(currentIndex);
    await upSteps.mutateAsync(Array.from(set).sort((a, b) => a - b));
  }

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to={`/projects/${id}`} className="btn-ghost text-sm">
            ← 返回项目详情
          </Link>

          {meta ? (
            <div className="flex flex-wrap items-center gap-2">
              {meta.previousStep ? (
                <Link to={stepHref(id, currentIndex - 1)} className="btn-ghost text-sm">
                  上一步：{meta.previousStep.title}
                </Link>
              ) : null}
              {meta.nextStep ? (
                <Link to={stepHref(id, currentIndex + 1)} className="btn-primary text-sm">
                  下一步：{meta.nextStep.title}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        {q.isLoading ? <div className="glass rounded-2xl p-6">正在加载步骤讲解...</div> : null}
        {q.isError ? <div className="glass rounded-2xl p-6 text-red-200">步骤讲解加载失败，请稍后重试。</div> : null}

        {q.data && meta && lesson ? (
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-8 space-y-4">
              <div className="glass rounded-2xl p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
                  <span>{q.data.title}</span>
                  <span>·</span>
                  <span>第 {currentIndex + 1} 步 / 共 {meta.stepCount} 步</span>
                  <span>·</span>
                  <span>{meta.difficultyLabel}</span>
                </div>

                <h1 className="mt-3 text-3xl font-black text-[var(--text)]">{meta.step.title}</h1>
                <p className="mt-3 text-base leading-7 text-[var(--text2)]">{lesson.summary}</p>

                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                    <div className="text-sm text-[var(--muted)]">本步任务</div>
                    <div className="mt-2 text-sm leading-6 text-[var(--text)]">{meta.step.detail}</div>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                    <div className="text-sm text-[var(--muted)]">学习目标</div>
                    <div className="mt-2 text-sm leading-6 text-[var(--text)]">把这一步拆成可以独立完成、独立验证的小动作。</div>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                    <div className="text-sm text-[var(--muted)]">完成标准</div>
                    <div className="mt-2 text-sm leading-6 text-[var(--text)]">写完后你要能现场演示这一步功能，并讲清楚为什么这样实现。</div>
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">这一步要完成什么</div>
                <ul className="mt-4 space-y-2 list-disc pl-5 text-sm leading-7 text-[var(--text2)]">
                  {lesson.objectives.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              {lesson.focusFiles?.length ? (
                <div className="glass rounded-2xl p-6">
                  <div className="text-lg font-bold text-[var(--text)]">这一步真正要改哪些文件</div>
                  <div className="mt-4 space-y-3">
                    {lesson.focusFiles.map((file) => (
                      <div key={file.path} className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                        <div className="text-sm font-mono font-semibold text-[var(--text)]">{file.path}</div>
                        <div className="mt-2 text-sm leading-7 text-[var(--text2)]">{file.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">开始前准备</div>
                <ol className="mt-4 space-y-2 list-decimal pl-5 text-sm leading-7 text-[var(--text2)]">
                  {lesson.preparation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>

                {meta.step.tip ? (
                  <div className="guide-tip-box">
                    <div className="guide-box-title">老师提示</div>
                    <div>{meta.step.tip}</div>
                  </div>
                ) : null}
              </div>

              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">按这个顺序完成</div>
                <div className="mt-4 space-y-3">
                  {lesson.actionPlan.map((item, index) => (
                    <div key={item.title} className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                      <div className="text-xs font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
                        小步骤 {index + 1}
                      </div>
                      <div className="mt-2 text-base font-semibold text-[var(--text)]">{item.title}</div>
                      <div className="mt-2 text-sm leading-7 text-[var(--text2)]">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              {lesson.codeSnippet ? (
                <div className="glass rounded-2xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-lg font-bold text-[var(--text)]">参考代码</div>
                    <div className="text-xs font-mono text-[var(--muted)]">
                      {lesson.codeSnippet.title} · {lesson.codeSnippet.lang}
                    </div>
                  </div>
                  <pre className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4 overflow-auto text-xs leading-6">
                    <code>{lesson.codeSnippet.code}</code>
                  </pre>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="glass rounded-2xl p-6">
                  <div className="text-lg font-bold text-[var(--text)]">完成后自检</div>
                  <div className="guide-exercise-box">
                    <div className="guide-box-title">请逐条确认</div>
                    <ol>
                      {lesson.checks.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="glass rounded-2xl p-6">
                  <div className="text-lg font-bold text-[var(--text)]">常见卡点</div>
                  <div className="mt-4 space-y-3">
                    {lesson.mistakes.map((item) => (
                      <div key={item.title} className="guide-error-box">
                        <div className="guide-box-title">{item.title}</div>
                        <div>{item.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">完成这一步之后</div>
                <div className="guide-summary-box">
                  <div className="guide-box-title">你应该收获什么</div>
                  <ul className="space-y-2 list-disc pl-5">
                    {lesson.afterFinish.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={checked ? "btn-ghost" : "btn-primary"}
                    disabled={upSteps.isPending}
                    onClick={() => toggleCurrentStep(!checked)}
                  >
                    {checked ? "取消本步完成" : "标记本步完成"}
                  </button>

                  {meta.nextStep ? (
                    <Link to={stepHref(id, currentIndex + 1)} className="btn-ghost">
                      继续下一步
                    </Link>
                  ) : (
                    <Link to={`/projects/${id}`} className="btn-ghost">
                      回到项目详情
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4 space-y-4">
              <div className="glass rounded-2xl p-5">
                <div className="text-sm text-[var(--text2)]">当前步骤状态</div>
                <div className="mt-3 text-3xl font-black text-[var(--text)]">
                  {currentIndex + 1} / {meta.stepCount}
                </div>
                <div className="mt-2 text-sm leading-6 text-[var(--text2)]">
                  {checked ? "这一步已经完成。你可以进入下一步，或者回头继续打磨实现细节。" : "学完这页后，记得把本步标记完成，进度才会同步回项目详情页。"}
                </div>

                <button
                  type="button"
                  className="btn-primary mt-4 w-full"
                  disabled={upSteps.isPending}
                  onClick={() => toggleCurrentStep(!checked)}
                >
                  {checked ? "取消完成状态" : "完成本步"}
                </button>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="text-sm text-[var(--text2)]">步骤导航</div>
                <div className="mt-3 space-y-2">
                  {q.data.steps.map((item, index) => {
                    const active = index === currentIndex;
                    const done = completed.includes(index);
                    return (
                      <Link
                        key={`${item.title}-${index}`}
                        to={stepHref(id, index)}
                        className={[
                          "block rounded-xl border px-3 py-3 transition",
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-lt)]"
                            : "border-[var(--border)] bg-[var(--bg2)] hover:bg-white/[0.05]",
                        ].join(" ")}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-sm font-semibold text-[var(--text)]">
                            {index + 1}. {item.title}
                          </div>
                          {done ? <span className="text-xs font-semibold text-emerald-300">已完成</span> : null}
                        </div>
                        <div className="mt-1 text-xs leading-5 text-[var(--text2)] line-clamp-2">{item.detail}</div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="text-sm text-[var(--text2)]">项目背景</div>
                <div className="mt-3 text-lg font-bold text-[var(--text)]">{q.data.title}</div>
                <div className="mt-2 text-sm leading-6 text-[var(--text2)]">{q.data.description}</div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {q.data.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg2)] px-3 py-1 text-xs text-[var(--text2)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-3">
                    <div className="text-[var(--muted)]">难度</div>
                    <div className="mt-1 font-semibold text-[var(--text)]">{meta.difficultyLabel}</div>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-3">
                    <div className="text-[var(--muted)]">预计周期</div>
                    <div className="mt-1 font-semibold text-[var(--text)]">{q.data.estimatedDays} 天</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {q.data && !meta ? (
          <div className="glass rounded-2xl p-6">
            <div className="text-lg font-bold text-[var(--text)]">没有找到这个步骤</div>
            <p className="mt-2 text-sm text-[var(--text2)]">请返回项目详情页，从步骤列表重新进入。</p>
            <Link to={`/projects/${id}`} className="btn-primary mt-4 inline-flex">
              返回项目详情
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

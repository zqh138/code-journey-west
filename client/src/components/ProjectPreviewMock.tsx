/** 用 CSS 动画模拟 GIF 式「效果预览」，非真实媒体文件 */

export default function ProjectPreviewMock({ variant }: { variant: string }) {
  const v = variant || "default";
  return (
    <div className="flex flex-col items-stretch">
      <div className="text-xs uppercase tracking-[0.16em] text-brand-200/80 mb-2">效果预览（CSS 动效）</div>
      <div className={`sf-proj-mock sf-proj-mock--${v}`} aria-hidden>
        <div className="sf-proj-mock__shine" />
        <div className="sf-proj-mock__content">
          <div className="sf-proj-mock__bar sf-proj-mock__bar--a" />
          <div className="sf-proj-mock__bar sf-proj-mock__bar--b" />
          <div className="sf-proj-mock__bar sf-proj-mock__bar--c" />
          <div className="sf-proj-mock__dot" />
        </div>
      </div>
    </div>
  );
}

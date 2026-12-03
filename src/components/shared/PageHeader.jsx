import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, subtitle, actions, meta, className }) {
  return (
    <header className={cn("flex flex-col gap-5 border-b border-border pb-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="serif mt-2 text-[30px] leading-[1.1] text-foreground sm:text-[34px]">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{subtitle}</p> : null}
        {meta ? <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted-foreground">{meta}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 md:justify-end">{actions}</div> : null}
    </header>
  );
}

export default PageHeader;
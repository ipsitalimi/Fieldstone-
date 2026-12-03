import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      {Icon ? (
        <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground">
          <Icon className="h-4 w-4" />
        </span>
      ) : null}
      <p className="serif text-[19px] text-foreground">{title}</p>
      {description ? <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
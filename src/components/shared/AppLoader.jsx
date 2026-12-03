export function AppLoader({ label = "Preparing your portfolio" }) {
  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[hsl(var(--ivory))]">
      <div className="serif pl-[0.3em] text-[24px] tracking-[0.3em] text-[hsl(var(--forest))]">FIELDSTONE</div>
      <div className="mt-2.5 text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
      <div className="mt-7 h-[2px] w-24 overflow-hidden bg-[hsl(var(--stone))]">
        <div className="h-full w-1/3 bg-[hsl(var(--forest))] animate-[fs-load_1.15s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}

export default AppLoader;
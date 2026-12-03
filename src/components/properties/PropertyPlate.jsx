import { cn } from "@/lib/utils";

/**
 * A restrained architectural elevation drawn with hairline rules.
 * Deterministic per property so the directory reads as a set of plates.
 */
export function PropertyPlate({ seed = 0, className }) {
  const bay = 20 + (seed % 4) * 6;
  const floor = 15 + (seed % 3) * 4;
  const left = 12 + (seed % 3) * 3;
  const right = 12 + ((seed + 1) % 3) * 3;
  const top = 22 + (seed % 4) * 7;
  const annexHeight = 26 + (seed % 3) * 9;

  return (
    <div className={cn("relative w-full overflow-hidden bg-[#EFEDE6]", className)} aria-hidden="true">
      <div className="absolute inset-x-0 top-0" style={{ height: "18%", background: "#F4F2EA" }} />

      <div
        className="absolute"
        style={{
          left: `${left}%`,
          right: `${right}%`,
          top: `${top}%`,
          bottom: "17%",
          background: "#F7F6F0",
          border: "1px solid #B3BDAE",
          backgroundImage: `repeating-linear-gradient(to right, #CBD4C5 0 1px, transparent 1px ${bay}px), repeating-linear-gradient(to bottom, #DDE3D7 0 1px, transparent 1px ${floor}px)`,
        }}
      />

      <div
        className="absolute"
        style={{
          left: `${Math.max(3, left - 8)}%`,
          width: "8%",
          bottom: "17%",
          height: `${annexHeight}%`,
          background: "#E8EBE1",
          border: "1px solid #BFC9B9",
          backgroundImage: "repeating-linear-gradient(to bottom, #D3DACD 0 1px, transparent 1px 13px)",
        }}
      />

      <div className="absolute inset-x-0 bottom-0" style={{ height: "17%", background: "#E9E5DA" }} />
      <div className="absolute inset-x-0" style={{ bottom: "17%", height: 1, background: "#CFC9BC" }} />

      <div
        className="absolute rounded-full border border-[#B7C1B1] bg-[#DCE2D6]"
        style={{ right: "6%", bottom: "15%", width: 20, height: 20 }}
      />
      <div className="absolute" style={{ right: "calc(6% + 9px)", bottom: "15%", width: 1, height: 12, background: "#B7C1B1" }} />

      <div
        className="absolute"
        style={{ left: `${left - 3}%`, right: `${right - 3}%`, top: `calc(${top}% - 7px)`, height: 1, background: "#B3BDAE" }}
      />
    </div>
  );
}

export default PropertyPlate;
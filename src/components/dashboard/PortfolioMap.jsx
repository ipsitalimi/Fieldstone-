import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useData } from "@/lib/store";
import { occupancyOf, monthlyRentOf } from "@/lib/calculations";
import { formatMoney } from "@/lib/currency";
import { percent } from "@/lib/format";
import { cn } from "@/lib/utils";

const BOUNDS = { lng0: 44, lng1: 96, lat0: 40, lat1: 4 };
const W = 760;
const H = 372;

const project = (lng, lat) => [
  ((lng - BOUNDS.lng0) / (BOUNDS.lng1 - BOUNDS.lng0)) * W,
  ((BOUNDS.lat0 - lat) / (BOUNDS.lat0 - BOUNDS.lat1)) * H,
];

const INDIA = [
  [68.2, 23.8],
  [69.6, 22.4],
  [70.6, 20.8],
  [72.7, 19.0],
  [73.5, 16.0],
  [74.8, 13.0],
  [75.8, 11.0],
  [77.5, 8.1],
  [79.0, 9.8],
  [80.2, 13.0],
  [80.3, 15.8],
  [82.2, 16.5],
  [84.5, 18.5],
  [86.5, 20.2],
  [87.5, 21.5],
  [88.9, 22.3],
  [89.5, 25.5],
  [88.0, 26.5],
  [85.0, 26.9],
  [81.0, 29.5],
  [78.5, 31.5],
  [75.5, 32.5],
  [74.0, 31.0],
  [73.5, 28.5],
  [71.0, 27.0],
  [69.0, 25.5],
];

const ARABIA = [
  [44, 29.5],
  [48, 30],
  [52, 27],
  [56, 25.5],
  [59.5, 22.5],
  [57, 17],
  [52.5, 15.5],
  [47, 13],
  [43.5, 12.5],
  [42, 17],
  [43, 23],
];

const toPath = (points) =>
  points
    .map(([lng, lat], index) => {
      const [x, y] = project(lng, lat);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ") + " Z";

export function PortfolioMap({ className }) {
  const { data, currency } = useData();
  const navigate = useNavigate();
  const [active, setActive] = useState(null);

  const cities = useMemo(() => {
    const map = new Map();
    data.properties.forEach((property) => {
      const units = data.units.filter((u) => u.propertyId === property.id);
      const current = map.get(property.city) || {
        city: property.city,
        region: property.region,
        lat: property.lat ?? 20,
        lng: property.lng ?? 75,
        count: 0,
        units: [],
      };
      current.count += 1;
      current.units = current.units.concat(units);
      map.set(property.city, current);
    });
    return Array.from(map.values()).map((city) => {
      const occ = occupancyOf(city.units);
      return { ...city, unitCount: occ.total, occupancy: occ.rate, income: monthlyRentOf(city.units, currency) };
    });
  }, [data, currency]);

  const activeCity = cities.find((city) => city.city === active);
  const totals = occupancyOf(data.units);

  return (
    <section className={cn("rounded-sm border border-border bg-card", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
        <div>
          <h2 className="serif text-[19px] leading-none">Portfolio geography</h2>
          <p className="mt-1.5 text-[11.5px] text-muted-foreground">
            {data.properties.length} properties across {cities.length} cities
          </p>
        </div>
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Marker size = units</p>
      </div>

      <div className="relative px-2 pb-1 pt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Portfolio property locations">
          {[50, 60, 70, 80, 90].map((lng) => {
            const [x] = project(lng, 0);
            return <line key={`v${lng}`} x1={x} y1={0} x2={x} y2={H} stroke="#E7E2D7" strokeWidth="0.7" />;
          })}
          {[10, 20, 30].map((lat) => {
            const [, y] = project(0, lat);
            return <line key={`h${lat}`} x1={0} y1={y} x2={W} y2={y} stroke="#E7E2D7" strokeWidth="0.7" />;
          })}

          <path d={toPath(INDIA)} fill="#DCE2D6" stroke="#BFC9B9" strokeWidth="0.9" strokeLinejoin="round" />
          <path d={toPath(ARABIA)} fill="#E4E7DE" stroke="#C9CFC2" strokeWidth="0.9" strokeLinejoin="round" />
          <ellipse cx={project(80.7, 7.6)[0]} cy={project(80.7, 7.6)[1]} rx="7" ry="10" fill="#DCE2D6" stroke="#BFC9B9" strokeWidth="0.8" />

          {cities.map((city) => {
            const [x, y] = project(city.lng, city.lat);
            const radius = 4 + Math.sqrt(city.unitCount) * 1.05;
            const isActive = active === city.city;
            return (
              <g
                key={city.city}
                className="cursor-pointer"
                onMouseEnter={() => setActive(city.city)}
                onMouseLeave={() => setActive(null)}
                onClick={() => navigate({ to: "/properties", search: { city: city.city } })}
              >
                <circle cx={x} cy={y} r={radius + 5} fill="#263B32" opacity={isActive ? 0.16 : 0.07} />
                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  fill={isActive ? "#263B32" : "#35483A"}
                  stroke="#F5F3EE"
                  strokeWidth="1.3"
                />
                <text
                  x={x + radius + 6}
                  y={y + 3}
                  fontSize="9.5"
                  fill={isActive ? "#263B32" : "#63645C"}
                  fontWeight={isActive ? 600 : 400}
                >
                  {city.city}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-[11px]">
        {activeCity ? (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="font-medium text-foreground">{activeCity.city}</span>
            <span className="text-muted-foreground">
              {activeCity.count} {activeCity.count === 1 ? "property" : "properties"} · {activeCity.unitCount} units
            </span>
            <span className="text-muted-foreground">Occupancy {percent(activeCity.occupancy)}</span>
            <span className="tnum text-muted-foreground">{formatMoney(activeCity.income, currency)} / month</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-muted-foreground">
            <span className="tnum">{totals.total} units</span>
            <span className="tnum">Occupancy {percent(totals.rate)}</span>
            <span className="tnum">{formatMoney(monthlyRentOf(data.units, currency), currency)} contracted monthly</span>
          </div>
        )}
        <span className="hidden text-[10px] text-muted-foreground sm:inline">Hover a city for detail · click to filter properties</span>
      </div>
    </section>
  );
}

export default PortfolioMap;
import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/shared/EmptyState";

function valueOf(row, column) {
  if (column.sortValue) return column.sortValue(row);
  return row[column.key];
}

export function DataTable({
  columns,
  rows,
  onRowClick,
  pageSize = 8,
  emptyTitle = "Nothing to show",
  emptyDescription,
  emptyAction,
  dense = false,
  className,
}) {
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [rows.length]);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const list = [...rows];
    list.sort((a, b) => {
      const av = valueOf(a, columns.find((c) => c.key === sort.key) || {});
      const bv = valueOf(b, columns.find((c) => c.key === sort.key) || {});
      if (typeof av === "number" && typeof bv === "number") return sort.dir === "asc" ? av - bv : bv - av;
      const as = String(av ?? "");
      const bs = String(bv ?? "");
      return sort.dir === "asc" ? as.localeCompare(bs) : bs.localeCompare(as);
    });
    return list;
  }, [rows, sort, columns]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);

  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} className={className} />;
  }

  return (
    <div className={cn("w-full", className)}>
      <div className="hidden w-full overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "table-head whitespace-nowrap px-3 py-2.5 first:pl-4 last:pr-4",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                    column.sortable !== false && "cursor-pointer select-none hover:text-foreground"
                  )}
                  style={column.width ? { width: column.width } : undefined}
                  onClick={() => {
                    if (column.sortable === false) return;
                    setSort((prev) =>
                      prev && prev.key === column.key ? { key: column.key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key: column.key, dir: "asc" }
                    );
                  }}
                >
                  <span className={cn("inline-flex items-center gap-1", column.align === "right" && "flex-row-reverse")}>
                    {column.header}
                    {column.sortable !== false && sort?.key === column.key ? (
                      <ArrowUpDown className="h-2.5 w-2.5 text-foreground" />
                    ) : null}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "row-hover border-b border-border/70 last:border-b-0",
                  onRowClick && "cursor-pointer hover:bg-[hsl(var(--softgrey)/0.45)]"
                )}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-3 align-middle text-[12.5px] text-foreground first:pl-4 last:pr-4",
                      dense ? "py-2.5" : "py-3.5",
                      column.align === "right" && "text-right tnum",
                      column.align === "center" && "text-center"
                    )}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="md:hidden">
        {visible.map((row) => {
          const [lead, ...rest] = columns;
          const details = rest.filter((column) => column.header);
          return (
            <li
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "border-b border-border/70 px-4 py-3.5 last:border-b-0",
                onRowClick && "cursor-pointer active:bg-[hsl(var(--softgrey)/0.5)]"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">{lead.render ? lead.render(row) : row[lead.key]}</div>
                {onRowClick ? <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" /> : null}
              </div>
              {details.length ? (
                <dl className="mt-3 space-y-1.5">
                  {details.map((column) => (
                    <div key={column.key} className="flex items-baseline justify-between gap-4">
                      <dt className="table-head shrink-0">{column.header}</dt>
                      <dd className="text-right text-[12px] text-foreground">{column.render ? column.render(row) : row[column.key]}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </li>
          );
        })}
      </ul>

      {sorted.length > pageSize ? (
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-[11.5px] text-muted-foreground">
          <span className="tnum">
            Showing {safePage * pageSize + 1}–{Math.min(sorted.length, (safePage + 1) * pageSize)} of {sorted.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(Math.max(0, safePage - 1))}
              disabled={safePage === 0}
              className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <span className="tnum px-2">
              {safePage + 1} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
              disabled={safePage >= pageCount - 1}
              className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default DataTable;
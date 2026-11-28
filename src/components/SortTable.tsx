"use client";
import { useMemo, useState, type ReactNode } from "react";

export type Col<R> = { key: keyof R & string; label: string; num?: boolean; render?: (r: R) => ReactNode; sortable?: boolean; className?: string };
export default function SortTable<R extends Record<string, unknown>>({ rows, cols, initial, onRow, card }: {
  rows: R[]; cols: Col<R>[]; initial: { key: keyof R & string; dir: "asc" | "desc" }; onRow?: (r: R) => string; card?: (r: R) => ReactNode;
}) {
  const [sort, setSort] = useState(initial);
  const data = useMemo(() => {
    const s = rows.slice();
    s.sort((a, b) => {
      let va = a[sort.key] as unknown, vb = b[sort.key] as unknown;
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      const na = va === null || va === undefined, nb = vb === null || vb === undefined;
      if (na && nb) return 0; if (na) return 1; if (nb) return -1;
      return (va as number) < (vb as number) ? (sort.dir === "asc" ? -1 : 1) : (va as number) > (vb as number) ? (sort.dir === "asc" ? 1 : -1) : 0;
    });
    return s;
  }, [rows, sort]);
  const click = (k: keyof R & string) => setSort(s => (s.key === k ? { key: k, dir: s.dir === "asc" ? "desc" : "asc" } : { key: k, dir: "desc" }));
  return (
    <>
      <div className={`table-shell${card ? " cards-on-mobile" : ""}`}>
        <table className="data">
          <thead><tr>{cols.map(c => (
            <th key={c.key} className={c.num ? "num" : ""} data-key={c.sortable === false ? undefined : c.key} tabIndex={c.sortable === false ? undefined : 0}
              aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
              onClick={() => c.sortable !== false && click(c.key)} onKeyDown={e => (e.key === "Enter" || e.key === " ") && c.sortable !== false && (e.preventDefault(), click(c.key))}>
              {c.label}{sort.key === c.key && <span className="arrow">{sort.dir === "asc" ? "↑" : "↓"}</span>}
            </th>
          ))}</tr></thead>
          <tbody>
            {data.length ? data.map((r, i) => (
              <tr key={i} onClick={() => onRow && (location.href = onRow(r))}>{cols.map(c => <td key={c.key} className={`${c.num ? "num" : ""} ${c.className || ""}`}>{c.render ? c.render(r) : String(r[c.key] ?? "—")}</td>)}</tr>
            )) : <tr><td colSpan={cols.length} style={{ padding: 28, textAlign: "center", color: "var(--muted)" }}>Aucun résultat.</td></tr>}
          </tbody>
        </table>
      </div>
      {card && <div className="mobile-cards">{data.map((r, i) => <div key={i}>{card(r)}</div>)}</div>}
    </>
  );
}

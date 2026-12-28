import type { ReactNode } from "react";

interface AdminTableProps {
  label: string;
  columns: string[];
  empty: string;
  children: ReactNode[];
}

export function AdminTable({ label, columns, empty, children }: AdminTableProps) {
  if (children.length === 0) return <p className="press-mark mt-4 px-5 py-8 text-center">{empty}</p>;
  return (
    <div className="card mt-4 overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className={column === "Total" || column === "Soma" || column === "Preço" ? "number" : undefined}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

import type { ReactNode } from "react";

interface AdminTableProps {
  label: string;
  columns: string[];
  empty: string;
  children: ReactNode[];
}

export function AdminTable({ label, columns, empty, children }: AdminTableProps) {
  if (children.length === 0) return <p className="mt-4">{empty}</p>;
  return (
    <div className="mt-4 overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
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

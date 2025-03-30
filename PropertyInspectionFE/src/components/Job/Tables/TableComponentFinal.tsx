import React from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import { useDarkModeStore } from "../../../store/darkModeStore";

interface TableComponentFinalProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
}

const TableComponentFinal = <T,>({
  data,
  columns,
}: TableComponentFinalProps<T>) => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // Define a common header style
  const headerStyle: React.CSSProperties = {
    padding: "10px",
    border: "1px solid #ccc",
    backgroundColor: isDarkMode ? "#09122C" : "#f7f7f7",
    color: isDarkMode ? "#fff" : "#000",
    textAlign: "center",
    fontWeight: "bold",
  };

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          border: "1px solid #ccc",
        }}
      >
        <thead>
          {/* First header row with main headings */}
          <tr style={{ borderBottom: "2px solid #ccc" }}>
            <th colSpan={5} style={headerStyle}>
              Initial Check
            </th>
            <th colSpan={5} style={headerStyle}>
              Final Check
            </th>
            <th rowSpan={2} style={headerStyle}>
              Final Remarks
            </th>
          </tr>
          {/* Second header row with sub-headings for Initial and Final Checks */}
          <tr style={{ borderBottom: "2px solid #ccc" }}>
            {/* Initial Check Sub-Headings */}
            <th style={headerStyle}>Item Name</th>
            <th style={headerStyle}>Condition</th>
            <th style={headerStyle}>Description</th>
            <th style={headerStyle}>Remark</th>
            <th style={headerStyle}>Photo</th>
            {/* Final Check Sub-Headings */}
            <th style={headerStyle}>Item Name</th>
            <th style={headerStyle}>Condition</th>
            <th style={headerStyle}>Description</th>
            <th style={headerStyle}>Remark</th>
            <th style={headerStyle}>Photo</th>
          </tr>
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} style={{ borderBottom: "1px solid #eee" }}>
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  style={{
                    padding: "10px",
                    border: "1px solid #ccc",
                    textAlign: "center",
                  }}
                >
                  {flexRender(
                    cell.column.columnDef.cell,
                    cell.getContext()
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TableComponentFinal;

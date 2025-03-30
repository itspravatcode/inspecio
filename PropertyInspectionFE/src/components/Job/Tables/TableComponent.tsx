import {
  useReactTable,
  flexRender,
  getCoreRowModel,
  ColumnDef,
} from "@tanstack/react-table";
import FlexContainer from "../../helpercomponents/commonhelper/FlexContainer";

export interface TableComponentProps<T extends object> {
  data: T[];
  columns: ColumnDef<T, any>[];
}

export function TableComponent<T extends object>({
  data,
  columns,
}: TableComponentProps<T>) {
  const table = useReactTable<T>({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <FlexContainer
      width="100%"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      style={{
        padding: "20px",
      }}
    >
      <table
        border={1}
        cellPadding="8"
        style={{ borderCollapse: "collapse", width: "70%" }}
      >
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} style={{ height: "4rem" }}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} style={{ height: "4rem", textAlign: "center" }}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </FlexContainer>
  );
}

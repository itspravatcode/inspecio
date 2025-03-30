// ReportColumns.tsx
import { createColumnHelper } from "@tanstack/react-table";
import { CombinedInspectionItem } from "./reportHelpers";

const columnHelper = createColumnHelper<CombinedInspectionItem>();

export const columns = [
  {
    header: "Initial Check",
    columns: [
      columnHelper.accessor("initialItemName", {
        header: "Item Name",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("initialCondition", {
        header: "Condition",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("initialDescription", {
        header: "Description",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("initialRemark", {
        header: "Remark",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("initialPhoto", {
        header: "Photo",
        cell: (info) => {
          const photoUrl = info.getValue() as string;
          return photoUrl ? (
            <img
              src={photoUrl}
              alt="Initial Inspection"
              style={{ width: "100px", height: "auto" }}
            />
          ) : (
            <p>No image available</p>
          );
        },
      }),
    ],
  },
  {
    header: "Final Check",
    columns: [
      columnHelper.accessor("finalItemName", {
        header: "Item Name",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("finalCondition", {
        header: "Condition",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("finalDescription", {
        header: "Description",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("finalRemark", {
        header: "Remark",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("finalPhoto", {
        header: "Photo",
        cell: (info) => {
          const photoUrl = info.getValue() as string;
          return photoUrl ? (
            <img
              src={photoUrl}
              alt="Final Inspection"
              style={{ width: "100px", height: "auto" }}
            />
          ) : (
            <p>No image available</p>
          );
        },
      }),
    ],
  },
  // Standalone column for Final Remarks
  columnHelper.accessor("finalRemarks", {
    id: "finalRemarks",
    header: "Final Remarks",
    cell: (info) => info.getValue(),
  }),
];

import { createColumnHelper } from "@tanstack/react-table";
import { InspectionItem } from "../../../types/inspection";
import { TableComponent } from "../Tables/TableComponent";
import { useParams } from "react-router";
import { useInspection } from "../../../contexts/InspectionContext";
import Loader from "../../helpercomponents/loadingHelper/Loader";

const ViewInitialCheck = () => {
  const { jobID } = useParams();
  const jobIdNum = Number(jobID);
  const { inspections, inspectionItems } = useInspection();

  if (!inspections) {
    return <Loader />;
  }

  const filteredInspection = inspections.filter(
    (inspection) => inspection.jobId === jobIdNum
  );
  const inspection = filteredInspection[0];

  if (!inspection) {
    return <p>No inspection found for this job.</p>;
  }

  const filteredInspectionItem: InspectionItem[] =
    inspectionItems?.filter(
      (inspectionItem) =>
        inspectionItem.inspectionId === inspection.id &&
        inspectionItem.checkType === "initialCheck"
    ) ?? [];

  if (!filteredInspectionItem) {
    return <p>No initial check items found for this job.</p>;
  }

  const columnHelper = createColumnHelper<InspectionItem>();
  const columns = [
    columnHelper.accessor("itemName", {
      header: "Item Name",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("condition", {
      header: "Condition",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("description", {
      header: "Description",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("remark", {
      header: "Remark",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("photo", {
      header: "Photo",
      cell: (info) => {
        const photoUrl = info.getValue() as string;
        return photoUrl ? (
          <img
            src={photoUrl}
            alt="Inspection Photo"
            style={{ width: "100px", height: "auto" }}
          />
        ) : (
          <p>No image available</p>
        );
      },
    }),
  ];
  return (
    <div>
      <TableComponent<InspectionItem>
        data={filteredInspectionItem}
        columns={columns}
      />
    </div>
  );
};

export default ViewInitialCheck;

import { useNavigate, useParams } from "react-router";
import { useJobs } from "../../contexts/JobsContext";
import { useInspectors } from "../../contexts/InspectorContext";
import { useInspection } from "../../contexts/InspectionContext";
import { InspectionItem } from "../../types/inspection";
import { TableComponent } from "./Tables/TableComponent";
import { createColumnHelper } from "@tanstack/react-table";
import { Job } from "../../types/Job";
import { Button, Alert } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import Loader from "../helpercomponents/loadingHelper/Loader";
import LoaderOverlay from "../helpercomponents/loadingHelper/LoaderOverlay";
import CustomFloatButtonGroup from "../helpercomponents/buttonHelper/CustomFloatButtonGroup ";

const JobInitialCheck = () => {
  const { jobID, inspectorID } = useParams();
  const jobIdNum = Number(jobID);
  const inspectorNum = Number(inspectorID);
  const { jobs, completedCheckMutation } = useJobs();
  const { inspectors } = useInspectors();
  const { inspections, inspectionItems } = useInspection();
  const navigate = useNavigate();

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

  const filteredJob = jobs?.filter((job: Job) => job.id === jobIdNum) ?? [];
  const job = filteredJob[0];
  if (!job) {
    return <Loader />;
  }

  const filteredInspector =
    inspectors?.filter((inspector) => inspector.id === inspectorNum) ?? [];
  const inspector = filteredInspector[0];
  if (!inspector) {
    return <Loader />;
  }

  const check = "initialCheck";

  const handleSave = () => {
    const ID = job.id;
    const todayDate = new Date().toISOString().split("T")[0];
    const checkType = "initialInspection"; // matches your API's expected checkType

    // Trigger the mutation to update the job
    completedCheckMutation.mutate(
      { id: ID, checkType, date: todayDate },
      {
        onSuccess: (updatedJob) => {
          console.log("Job updated successfully:", updatedJob);
          // Additional actions (e.g., navigation or notifications) can be added here.
        },
        onError: (error) => {
          console.error("Error updating job:", error);
        },
      }
    );
  };

  // Use the mutation's loading state to determine loader visibility.
  const showLoader = completedCheckMutation.isPending;

  // Define columns using a type-safe column helper for InspectionItem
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
      {showLoader && <LoaderOverlay />}
      <Button
        icon={<ArrowLeftOutlined />}
        style={{ marginTop: "1%", marginLeft: "1%" }}
        onClick={() => navigate(-1)}
      />

      {job.initialInspectionDate !== null && (
        <Alert
          message="Check Completed"
          description="The initial inspection has been completed."
          type="success"
          showIcon
          style={{ margin: "16px 1%" }}
        />
      )}
      <TableComponent<InspectionItem>
        data={filteredInspectionItem}
        columns={columns}
      />
      <CustomFloatButtonGroup
        onAdd={() => {
          if (job.initialInspectionDate !== null) return;
          navigate(
            `/inspector/${inspector.id}/jobs/${job.id}/inspection/${inspection.id}/${check}/add-item`
          );
        }}
        onSave={handleSave}
        disabledAdd={job.initialInspectionDate !== null}
        disabledSave={job.initialInspectionDate !== null}
      />
    </div>
  );
};

export default JobInitialCheck;

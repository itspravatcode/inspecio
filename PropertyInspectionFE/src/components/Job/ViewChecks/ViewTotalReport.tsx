import { useParams } from "react-router";
import { useInspection } from "../../../contexts/InspectionContext";
import { useInspectors } from "../../../contexts/InspectorContext";
import { useClients } from "../../../contexts/ClientContext";
import { useJobs } from "../../../contexts/JobsContext";
import Loader from "../../helpercomponents/loadingHelper/Loader";
import TableComponentFinal from "../Tables/TableComponentFinal";
import DownloadPDFButton from "../Pdf/DownloadPDFButton";
import { getCombinedData } from "./viewTotalReportHelpers/reportHelpers";
import { columns } from "./viewTotalReportHelpers/ReportColumns";
import { Job } from "../../../types/Job";
import { Inspector } from "../../../types/inspector";
import { Client } from "../../../types/client";

const ViewTotalReport = () => {
  const { jobID } = useParams();
  const jobIdNum = Number(jobID);
  const { clients } = useClients();
  const { inspectors } = useInspectors();
  const { jobs } = useJobs();
  const { inspections, inspectionItems, payments } = useInspection();

  // Get the job details
  const filteredJob: Job[] =
    jobs?.filter((job: Job) => job.id === jobIdNum) ?? [];
  const job = filteredJob[0];
  if (!job) {
    return <Loader />;
  }

  // Format places to be checked
  const rawPlaces = job?.placesToBeChecked;
  const places =
    typeof rawPlaces === "string"
      ? rawPlaces
      : Array.isArray(rawPlaces)
      ? rawPlaces.join(", ")
      : "";

  // Get inspector and client details
  const inspectorID = job.inspectorId;
  const clientID = job.clientId;

  const filteredInspector: Inspector[] =
    inspectors?.filter((i: Inspector) => i.id === inspectorID) ?? [];
  const inspector = filteredInspector[0];

  if (!inspector) {
    return <Loader />;
  }

  const filteredClients: Client[] =
    clients?.filter((c: Client) => c.id === clientID) ?? [];
  const client = filteredClients[0];

  if (!client) {
    return <Loader />;
  }

  // Get payment details
  const filteredPayments = payments?.filter((p) => p.jobId === job.id) ?? [];
  const payment = filteredPayments[0];

  // Get inspection details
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

  // Filter initial and final inspection items
  const filteredFinalInspectionItem = inspectionItems?.filter(
    (inspectionItem) =>
      inspectionItem.inspectionId === inspection.id &&
      inspectionItem.checkType === "finalCheck"
  ) ?? [];

  if (!filteredFinalInspectionItem) {
    return <p>No final check items found for this job.</p>;
  }

  const filteredInitialInspectionItem = inspectionItems?.filter(
    (inspectionItem) =>
      inspectionItem.inspectionId === inspection.id &&
      inspectionItem.checkType === "initialCheck"
  ) ?? [];

  if (!filteredInitialInspectionItem) {
    return <p>No initial check items found for this job.</p>;
  }

  // Combine the data using our helper
  const combinedData = getCombinedData(
    filteredInitialInspectionItem,
    filteredFinalInspectionItem
  );

  // Destructure data for the PDF download button
  const inspectorName = inspector.name;
  const inspectorEmail = inspector.email;
  const typeOfCheck = job.typeOfCheck;
  const placesToBeChecked = places;
  const acceptedDate = job.acceptedDate;
  const initialInspectionDate = job.initialInspectionDate;
  const finalInspectionDate = job.finalInspectionDate;
  const paymentAmount = payment.amount;
  const paymentDate = payment.date;
  const paymentMethod = payment.paymentMethod;

  return (
    <div>
      <TableComponentFinal data={combinedData} columns={columns} />

      <br />
      <br />
      <DownloadPDFButton
        tableData={combinedData}
        inspectorName={inspectorName}
        inspectorEmail={inspectorEmail}
        typeOfCheck={typeOfCheck}
        placesToBeChecked={placesToBeChecked}
        acceptedDate={acceptedDate}
        initialInspectionDate={initialInspectionDate}
        finalInspectionDate={finalInspectionDate}
        paymentAmount={paymentAmount}
        paymentDate={paymentDate}
        paymentMethod={paymentMethod}
      />
    </div>
  );
};

export default ViewTotalReport;

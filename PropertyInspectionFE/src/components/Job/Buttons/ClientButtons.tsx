import { EyeFilled } from "@ant-design/icons";
import { Space, Button } from "antd";
import { useNavigate, useParams } from "react-router";
import { Job } from "../../../types/Job";
import { useJobs } from "../../../contexts/JobsContext";
import Loader from "../../helpercomponents/loadingHelper/Loader";
import { faCircleNotch } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Client } from "../../../types/client";
import { useClients } from "../../../contexts/ClientContext";

const ClientButtons = () => {
  const { jobs } = useJobs();
  const { jobID } = useParams();
  const jobIdNum = Number(jobID);
  const navigate = useNavigate();
  const { clients} = useClients();

  const { clientID } = useParams();
  const ID = Number(clientID);
  // Filter for the specific client by ID.
  const filteredClients: Client[] =
    clients?.filter((c: Client) => c.id === ID) ?? [];
  const filteredJob: Job[] =
    jobs?.filter((job: Job) => job.id === jobIdNum) ?? [];
  const client = filteredClients[0];
  if (!client) return <Loader />;

  let showInitialCheckButton = true;
  let showFinalCheckButton = true;
  let showFinalReportButton = true;

  const job = filteredJob[0];
  if (!job) {
    return (
      <p>
        <FontAwesomeIcon icon={faCircleNotch} spin />
      </p>
    );
  }
  console.log(job)

  if (job.initialInspectionDate == null) {
    showInitialCheckButton = false;
  }
  if (job.finalInspectionDate == null) {
    showFinalCheckButton = false;
  }
  if (job.finalInspectionDate == null) {
    showFinalReportButton = false;
  }

  if (
    !showInitialCheckButton &&
    !showFinalCheckButton &&
    !showFinalReportButton
  ) {
    return <div>No Reports Yet</div>;
  }

  return (
    <Space>
      {showInitialCheckButton && (
        <Button
          type="primary"
          onClick={() =>
            navigate(`/client/${client.id}/jobs/${job.id}/initial-check`)
          }
          icon={<EyeFilled />}
        >
          Initial Check
        </Button>
      )}
      {showFinalCheckButton && (
        <Button
          type="primary"
          onClick={() => navigate(`/client/${client.id}/jobs/${job.id}/final-check`)}
          icon={<EyeFilled />}
        >
          Final Check
        </Button>
      )}
      {showFinalReportButton && (
        <Button
          type="primary"
          onClick={() => navigate(`/client/${client.id}/jobs/${job.id}/report`)}
          icon={<EyeFilled />}
        >
          View Final Report
        </Button>
      )}
    </Space>
  );
};

export default ClientButtons;

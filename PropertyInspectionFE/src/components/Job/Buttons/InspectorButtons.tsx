import { EditOutlined, EyeFilled } from "@ant-design/icons";
import { Button, Space } from "antd";
import { useNavigate, useParams } from "react-router";
import { useJobs } from "../../../contexts/JobsContext";
import { Job } from "../../../types/Job";
import { Inspector } from "../../../types/inspector";
import { useInspectors } from "../../../contexts/InspectorContext";
import { faCircleNotch } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const InspectorButtons = () => {
  const navigate = useNavigate();
  const { jobs } = useJobs();
  const { inspectors } = useInspectors();
  const { jobID, inspectorID } = useParams();
  const ID = Number(inspectorID);
  const jobIdNum = Number(jobID);

  const filteredJob: Job[] =
    jobs?.filter((job: Job) => job.id === jobIdNum) ?? [];
  const job = filteredJob[0];

  // Early return if job is not yet available
  if (!job) {
    return (
      <p>
        <FontAwesomeIcon icon={faCircleNotch} spin />
      </p>
    );
  }

  const filteredInspector: Inspector[] =
    inspectors?.filter((i: Inspector) => i.id === ID) ?? [];
  const inspector = filteredInspector[0];

  let showInitialCheckButton = true;
  let haveInspectorID = true;

  // Check if initialInspectionDate is null
  if (job.initialInspectionDate == null) {
    showInitialCheckButton = false;
  }
  // Check if inspectorId is null
  if (job.inspectorId == null) {
    haveInspectorID = false;
  }

  if (!haveInspectorID) {
    return <p>This job has not been accepted by an inspector yet.</p>;
  }

  return (
    <>
      {haveInspectorID && (
        <Space>
          <Button
            type="primary"
            onClick={() =>
              navigate(
                `/inspector/${inspector.id}/jobs/${job.id}/initial-check`
              )
            }
            icon={<EditOutlined />}
          >
            Initial Check
          </Button>

          {showInitialCheckButton && (
            <Button
              type="primary"
              onClick={() =>
                navigate(
                  `/inspector/${inspector.id}/jobs/${job.id}/final-check`
                )
              }
              icon={<EditOutlined />}
            >
              Final Check
            </Button>
          )}
          {showInitialCheckButton && (
            <Button
              type="primary"
              onClick={() => navigate(`/inspector/${inspector.id}/jobs/${job.id}/report`)}
              icon={<EyeFilled />}
            >
              View Report
            </Button>
          )}
        </Space>
      )}
    </>
  );
};

export default InspectorButtons;

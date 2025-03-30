import { useParams, useNavigate, Link } from "react-router";
import { useClients } from "../../contexts/ClientContext";
import { useJobs } from "../../contexts/JobsContext";
import { Client } from "../../types/client";
import { Card, Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import FlexContainer from "../helpercomponents/commonhelper/FlexContainer";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Job } from "../../types/Job";
import Loader from "../helpercomponents/loadingHelper/Loader";

const CreatedJobs = () => {
  const { clientID } = useParams();
  const navigate = useNavigate();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  const { clients, isLoading } = useClients();
  const { jobs } = useJobs(); // assuming jobRequests includes a clientId field
  const ID = Number(clientID);

  // Filter for the specific client by ID.
  const filteredClients: Client[] =
    clients?.filter((c: Client) => c.id === ID) ?? [];

  if (isLoading) return <div> <Loader/></div>;
  if (filteredClients.length === 0) return <div>Client not found.</div>;

  const client = filteredClients[0];

  // Filter jobs for the client by matching the client id.
  const filteredJobs =
    jobs?.filter((job:Job) => job.clientId === client.id) ?? [];


  // Filter incomplete jobs (status not 'completed').
  const mainPageJob = filteredJobs.filter((job:Job) => job.status !== "completed");


  return (
    <div style={{ position: "relative" }}>
      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="space-around"
        alignItems="center"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#fff",
          padding: "20px",
          flexWrap: "wrap",
        }}
      >
        {mainPageJob.length > 0 ? (
          mainPageJob.map((job:Job) => (
            <Card key={job.id} style={{ width: "100%" }}>
              <div style={{ marginTop: "5px" }}>
                <strong>Status:</strong> {job.status}
              </div>
              <div style={{ marginTop: "5px" }}>
                <strong>Address:</strong> {job.jobLocation.address}
              </div>
              <div style={{ marginTop: "5px" }}>
                <strong>GPS:</strong>{" "}
                <a
                  href={`${job.jobLocation.gps}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {job.jobLocation.gps}
                </a>
              </div>
              <div style={{ marginTop: "5px" }}>
                <strong>Posted on:</strong> {job.postedDate}
              </div>
              <div style={{ marginTop: "5px" }}>
                <Link to={`/client/${client.id}/job/${job.id}`}>details</Link>
              </div>
            </Card>
          ))
        ) : (
          <div>No incomplete jobs found.</div>
        )}
      </FlexContainer>

      {/* Floating Button */}
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 1000,
        }}
      >
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate(`/client/${client.id}/create-job`)}
        />
      </div>
    </div>
  );
};

export default CreatedJobs;

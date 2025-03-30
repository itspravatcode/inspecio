import { useParams } from "react-router";
import { useJobs } from "../../contexts/JobsContext";
import { Job, JobImage } from "../../types/Job";
import { Card, Row, Col, Typography, Image } from "antd";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Client } from "../../types/client";
import { useClients } from "../../contexts/ClientContext";
import { useInspectors } from "../../contexts/InspectorContext";
import { Inspector } from "../../types/inspector";
import { useLogin } from "../../contexts/LoginContext";
import InspectorButtons from "./Buttons/InspectorButtons";
import ClientButtons from "./Buttons/ClientButtons";
import { faCircleNotch } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const { Text, Link } = Typography;

const JobDetails = () => {
  const { jobID } = useParams();
  const { jobs, jobImages } = useJobs();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const { clients } = useClients();
  const { inspectors } = useInspectors();
  const { user } = useLogin();

  const jobIdNum = Number(jobID);

  const filteredJob: Job[] =
    jobs?.filter((job: Job) => job.id === jobIdNum) ?? [];

  const filterJobImages: JobImage[] =
    jobImages?.filter((image: JobImage) => image.jobId === jobIdNum) ?? [];
    console.log("filtered job images are",filterJobImages)

  const clientID = filteredJob[0]?.clientId;
  const filteredClient: Client[] =
    clients?.filter((c: Client) => c.id === clientID) ?? [];

  const inspectorID = filteredJob[0]?.inspectorId;
  const filteredInspector: Inspector[] =
    inspectors?.filter((i: Inspector) => i.id === inspectorID) ?? [];

  let entity = "";
  let headText = "";
  if (user?.role == "client") {
    entity = "client";
    headText = "View";
  } else {
    entity = "inspector";
    headText = "Perform";
  }

  return (
    <div
      style={{
        background: isDarkMode ? "#1f1f1f" : "#fff",
        padding: "20px",
        minHeight: "100vh",
      }}
    >
      <Row gutter={[16, 16]}>
        {/* Client Details */}
        <Col xs={24} md={8}>
          <Card title="Client Details">
            {filteredClient.length > 0 ? (
              filteredClient.map((client) => (
                <div key={client.id}>
                  <Text strong>Client Name: </Text>
                  {client.name}
                  <br />
                  <Text strong>Client Address: </Text>
                  {client.address}
                  <br />
                  <Text strong>Client Phone: </Text>
                  {client.phone}
                  <br />
                  <Text strong>Client Email: </Text>
                  {client.email}
                </div>
              ))
            ) : (
              <Text>
                <FontAwesomeIcon icon={faCircleNotch} spin />
              </Text>
            )}
          </Card>
        </Col>

        {/* Job Details */}
        <Col xs={24} md={8}>
          <Card title="Job Details">
            {filteredJob.length > 0 ? (
              filteredJob.map((job) => (
                <div key={job.id}>
                  <Text strong>Status: </Text>
                  {job.status}
                  <br />
                  <Text strong>Type of Check: </Text>
                  {job.typeOfCheck}
                  <br />
                  <Text strong>Places to be Checked: </Text>
                  {Array.isArray(job.placesToBeChecked)
                    ? job.placesToBeChecked.join(", ")
                    : job.placesToBeChecked}
                  <br />
                  <Text strong>Address: </Text>
                  {job.jobLocation.address}
                  <br />
                  <Text strong>GPS: </Text>
                  <Link href={`${job.jobLocation.gps}`} target="_blank">
                    {job.jobLocation.gps}
                  </Link>
                  <br />
                  <Text strong>Posted on: </Text>
                  {job.postedDate}
                </div>
              ))
            ) : (
              <Text>
                <FontAwesomeIcon icon={faCircleNotch} spin />
              </Text>
            )}
          </Card>
        </Col>

        {/* Inspector Details */}
        <Col xs={24} md={8}>
          <Card title="Inspector Details">
            {filteredInspector.length > 0 ? (
              filteredInspector.map((inspector) => (
                <div key={inspector.id}>
                  <Text strong>Inspector Name: </Text>
                  {inspector.name}
                  <br />
                  <Text strong>Inspector Address: </Text>
                  {inspector.address}
                  <br />
                  <Text strong>Inspector Email: </Text>
                  {inspector.email}
                  <br />
                  <Text strong>Inspector Phone: </Text>
                  {inspector.phone}
                </div>
              ))
            ) : (
              <Text>
                {filteredJob[0]?.inspectorId === null ? (
                  <div>Job hasn't been accepted by Inspector</div>
                ) : (
                  <FontAwesomeIcon icon={faCircleNotch} spin />
                )}
              </Text>
            )}
          </Card>
        </Col>
      </Row>

      {/* Job Images Album */}
      <Row gutter={[16, 16]} style={{ marginTop: "20px" }}>
        <Col xs={24}>
          <Card title="Job Images">
            {filterJobImages.length > 0 ? (
              <Image.PreviewGroup>
                <Row gutter={[16, 16]}>
                  {filterJobImages.map((image, index) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={index}>
                      <Image
                        src={image.imageUrl}
                        alt="Job Image"
                        style={{
                          width: "100%",
                          height: "auto",
                          objectFit: "cover",
                        }}
                      />
                    </Col>
                  ))}
                </Row>
              </Image.PreviewGroup>
            ) : (
              <Text> {filteredJob[0]?.inspectorId === null ? (
                <div>No Image Available</div>
              ) : (
                <FontAwesomeIcon icon={faCircleNotch} spin />
              )}</Text>
            )}
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: "20px" }}>
        <Col xs={24}>
          <Card title={headText}>
            {entity === "inspector" ? <InspectorButtons /> : <ClientButtons />}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default JobDetails;

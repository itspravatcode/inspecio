import { useParams, useNavigate } from "react-router";
import { useInspectors } from "../../contexts/InspectorContext";
import { useJobs } from "../../contexts/JobsContext";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Button, Card, Image, Row, Col, Space, Typography } from "antd";
import { EditOutlined, HomeOutlined, TableOutlined } from "@ant-design/icons";
import { Inspector } from "../../types/inspector";
import { Job } from "../../types/Job";
import Loader from "../helpercomponents/loadingHelper/Loader";

const { Title, Text } = Typography;

const InspectorProfile = () => {
  const { inspectorID } = useParams();
  const navigate = useNavigate();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const { inspectors, isLoading } = useInspectors();
  const { jobs } = useJobs();
  const ID = Number(inspectorID);

  // Filter for the specific inspector by ID.
  const filteredInspector: Inspector[] =
    inspectors?.filter((i: Inspector) => i.id === ID) ?? [];

  if (isLoading) return <div> <Loader/></div>;
  if (filteredInspector.length === 0) return <div><Loader/></div>;

  const inspector = filteredInspector[0];

  // Filter jobs assigned to the inspector by matching the inspector id.
  // Assuming each job now includes an inspectorId field.
  const filteredJobs =
    jobs?.filter((job: Job) => job.inspectorId === inspector.id) ?? [];

  const containerStyle = {
    background: isDarkMode ? "#1f1f1f" : "#fff",
    padding: "20px",
    color: isDarkMode ? "#fff" : "#000",
    borderRadius: "8px",
    marginBottom: "20px",
  };

  return (
    <div style={{ padding: "20px" }}>
      <Space style={{ marginBottom: "20px" }}>
        <Button
          type="primary"
          onClick={() => navigate(`/inspector/${inspector.id}/edit`)}
          icon={<EditOutlined />}
        >
          Edit Profile
        </Button>
        <Button
          type="default"
          onClick={() => navigate(`/inspector/${inspector.id}/inspector-jobs`)}
          icon={<TableOutlined />}
        >
          Jobs
        </Button>
        <Button onClick={() => navigate(`/`)} icon={<HomeOutlined />}>
          Home
        </Button>
      </Space>

      <Card style={containerStyle} bordered={false}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Image
              width="100%"
              style={{ borderRadius: "50%" }}
              src={inspector.photo}
              alt={inspector.name}
            />
          </Col>
          <Col xs={24} sm={16} md={18}>
            <Title level={3} style={{ color: isDarkMode ? "#fff" : "#000" }}>
              {inspector.name}
            </Title>
            <Text strong>Email: </Text>
            <Text>{inspector.email}</Text>
            <br />
            <Text strong>Phone: </Text>
            <Text>{inspector.phone}</Text>
            <br />
            <Text strong>Address: </Text>
            <Text>{inspector.address}</Text>
            <br />
            <Text strong>Employee No.: </Text>
            <Text>{inspector.employeeNo}</Text>
            <br />
            <Text strong>Joining Date: </Text>
            <Text>{inspector.joiningDate}</Text>
            <br />
            <Text strong>Completed Jobs: </Text>
            <Text>{inspector.completedJobs}</Text>
          </Col>
        </Row>
      </Card>

      <Card
        style={containerStyle}
        title={<Title level={4}>Assigned Jobs</Title>}
        bordered={false}
      >
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job: Job) => (
            <Card key={job.id} type="inner" style={{ marginBottom: "16px" }}>
              <Row gutter={[16, 8]}>
                <Col span={12}>
                  <Text strong>Type of Check:</Text>{" "}
                  <Text>{job.typeOfCheck}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Status:</Text> <Text>{job.status}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Accepted Date:</Text>{" "}
                  <Text>{job.acceptedDate || "N/A"}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Initial Inspection:</Text>{" "}
                  <Text>{job.initialInspectionDate || "N/A"}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Final Inspection:</Text>{" "}
                  <Text>{job.finalInspectionDate || "N/A"}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Job Location:</Text>{" "}
                  <Text>{job.jobLocation.address}</Text>
                </Col>
              </Row>
            </Card>
          ))
        ) : (
          <Text>No jobs assigned to this inspector.</Text>
        )}
      </Card>
    </div>
  );
};

export default InspectorProfile;

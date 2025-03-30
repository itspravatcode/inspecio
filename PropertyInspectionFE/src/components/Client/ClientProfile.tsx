import { useParams, useNavigate } from "react-router";
import { useClients } from "../../contexts/ClientContext";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Button, Card, Image, Row, Col, Space, Typography } from "antd";
import { Client } from "../../types/client";
import { EditOutlined, HomeOutlined, TableOutlined } from "@ant-design/icons";
import { useJobs } from "../../contexts/JobsContext";
import { Job } from "../../types/Job";
import Loader from "../helpercomponents/loadingHelper/Loader";

const { Title, Text } = Typography;

const ClientProfile = () => {
  const { clientID } = useParams();
  const navigate = useNavigate();
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const { clients, isLoading } = useClients();
  const { jobs } = useJobs();
  const ID = Number(clientID);

  // Filter for the specific client by ID.
  const filteredClients: Client[] = clients?.filter((c: Client) => c.id === ID) ?? [];

  if (isLoading) return <div> <Loader/></div>;
  if (filteredClients.length === 0) return <div>Client not found.</div>;

  const client = filteredClients[0];
  // Filter jobs for the client by matching the client id.
  const filteredJobs = jobs?.filter((job: Job) => job.clientId === client.id) ?? [];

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
          onClick={() => navigate(`/client/${client.id}/edit-client`)}
          icon={<EditOutlined />}
        >
          Edit
        </Button>
        <Button 
          type="default" 
          onClick={() => navigate(`/client/${client.id}/client-jobs`)}
          icon={<TableOutlined />}
        >
          My Jobs
        </Button>
        <Button 
          onClick={() => navigate(`/`)}
          icon={<HomeOutlined />}
        >
          Home
        </Button>
      </Space>

      <Card style={containerStyle} bordered={false}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Image 
              width="100%" 
              style={{ borderRadius: "50%" }} 
              src={client.photo} 
              alt={client.name} 
            />
          </Col>
          <Col xs={24} sm={16} md={18}>
            <Title level={3} style={{ color: isDarkMode ? "#fff" : "#000" }}>
              {client.name}
            </Title>
            <Text strong>Email: </Text>
            <Text>{client.email}</Text>
            <br />
            <Text strong>Phone: </Text>
            <Text>{client.phone}</Text>
            <br />
            <Text strong>Address: </Text>
            <Text>{client.address}</Text>
          </Col>
        </Row>
      </Card>

      <Card style={containerStyle} title={<Title level={4}>Job Requests</Title>} bordered={false}>
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job: Job) => (
            <Card key={job.id} type="inner" style={{ marginBottom: "16px" }}>
              <Row gutter={[16, 8]}>
                <Col span={12}>
                  <Text strong>Type of Check:</Text> <Text>{job.typeOfCheck}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Status:</Text> <Text>{job.status}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Accepted Date:</Text> <Text>{job.acceptedDate || "N/A"}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Initial Inspection:</Text> <Text>{job.initialInspectionDate || "N/A"}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Final Inspection:</Text> <Text>{job.finalInspectionDate || "N/A"}</Text>
                </Col>
                <Col span={12}>
                  <Text strong>Job Location:</Text> <Text>{job.jobLocation.address}</Text>
                </Col>
              </Row>
            </Card>
          ))
        ) : (
          <Text>No job requests found for this client.</Text>
        )}
      </Card>
    </div>
  );
};

export default ClientProfile;


import { AboutHelperComponent } from "../helpercomponents/commonhelper/AfterCrouselComponent"; 
import FlexContainer from "../helpercomponents/commonhelper/FlexContainer";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Card } from "antd";
import {
  HomeOutlined,
  CalendarOutlined,
  SearchOutlined,
  FileTextOutlined,
  CheckOutlined,
} from "@ant-design/icons";

const Workings = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  // Inline style for the connector line between cards
  const connectorStyle = {
    flexGrow: 1,
    height: "2px",
    background: "#ccc",
    alignSelf: "center",
    margin: "0 10px",
  };

  return (
    <div>
      <AboutHelperComponent />
      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="space-around"
        alignItems="center"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#ffff",
          padding: "20px",
          flexWrap: "wrap",
        }}
      >
        <Card
          title="Pre-Rental Inspection"
          variant="borderless"
          style={{ width: 300 }}
          hoverable
        >
          <p>
            <HomeOutlined style={{ marginRight: 8 }} />
            Before a tenant moves in, a professional inspector visits the property
            to document its current condition. This includes taking detailed notes
            and photos of key areas (e.g., floors, ceilings, fixtures).
          </p>
        </Card>

        <div style={connectorStyle} />

        <Card
          title="Rental Period"
          variant="borderless"
          style={{ width: 300 }}
          hoverable
        >
          <p>
            <CalendarOutlined style={{ marginRight: 8 }} />
            The property is occupied by a tenant. The initial report serves as a
            baseline for assessing the property’s condition during the rental phase.
          </p>
        </Card>

        <div style={connectorStyle} />

        <Card
          title="Post-Rental Inspection"
          variant="borderless"
          style={{ width: 300 }}
          hoverable
        >
          <p>
            <SearchOutlined style={{ marginRight: 8 }} />
            Once the tenant vacates, the inspector returns to perform a follow-up
            inspection. This step mirrors the pre-rental process to ensure consistency
            in evaluation.
          </p>
        </Card>

        <div style={connectorStyle} />

        <Card
          title="Comparative Report Generation"
          variant="borderless"
          style={{ width: 300 }}
          hoverable
        >
          <p>
            <FileTextOutlined style={{ marginRight: 8 }} />
            Our system automatically generates a detailed report comparing the pre-
            and post-rental inspections. This report highlights any changes or
            damages incurred during the rental period, helping identify issues that
            may require attention.
          </p>
        </Card>

        <div style={connectorStyle} />

        <Card
          title="Review & Next Steps"
          variant="borderless"
          style={{ width: 300 }}
          hoverable
        >
          <p>
            <CheckOutlined style={{ marginRight: 8 }} />
            Clients can review the final comparative report to understand any
            discrepancies and take appropriate action. This transparency ensures that
            all parties are well-informed about the property’s condition.
          </p>
        </Card>
      </FlexContainer>
    </div>
  );
};

export default Workings;

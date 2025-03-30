import { Timeline } from "antd";
import FlexContainer from "../commonhelper/FlexContainer";
import { useDarkModeStore } from "../../../store/darkModeStore";
import {
  UserOutlined,
  FileAddOutlined,
  AuditOutlined,
  EyeOutlined,
  FileTextOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  LineChartOutlined,
  UnorderedListOutlined,
  CheckOutlined,
  ScheduleOutlined,
  FormOutlined,
  SearchOutlined,
  BarChartOutlined,
  CarryOutOutlined,
} from "@ant-design/icons";

const clientTimelineItems = [
  { title: "Sign Up / Log In", icon: <UserOutlined style={{ fontSize: "20px" }} /> },
  { title: "Post an Inspection Request", icon: <FileAddOutlined style={{ fontSize: "20px" }} /> },
  { title: "Request Review", icon: <AuditOutlined style={{ fontSize: "20px" }} /> },
  { title: "Initial Inspection", icon: <EyeOutlined style={{ fontSize: "20px" }} /> },
  { title: "Receive Initial Report", icon: <FileTextOutlined style={{ fontSize: "20px" }} /> },
  { title: "Rental Period", icon: <CalendarOutlined style={{ fontSize: "20px" }} /> },
  { title: "Final Inspection", icon: <CheckCircleOutlined style={{ fontSize: "20px" }} /> },
  { title: "Comparison & Final Report", icon: <LineChartOutlined style={{ fontSize: "20px" }} /> },
];

const inspectorTimelineItems = [
  { title: "Sign Up / Log In", icon: <UserOutlined style={{ fontSize: "20px" }} /> },
  { title: "Browse Inspection Requests", icon: <UnorderedListOutlined style={{ fontSize: "20px" }} /> },
  { title: "Accept a Request", icon: <CheckOutlined style={{ fontSize: "20px" }} /> },
  { title: "Schedule the Initial Inspection", icon: <ScheduleOutlined style={{ fontSize: "20px" }} /> },
  { title: "Submit the Initial Report", icon: <FormOutlined style={{ fontSize: "20px" }} /> },
  { title: "Conduct the Final Inspection", icon: <SearchOutlined style={{ fontSize: "20px" }} /> },
  { title: "Generate the Final Report", icon: <BarChartOutlined style={{ fontSize: "20px" }} /> },
  { title: "Report Delivery", icon: <CarryOutOutlined style={{ fontSize: "20px" }} /> },
];

const UserJourney = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const textColor = isDarkMode ? "#fff" : "#000";

  // Map your timeline items to the new format
  const clientTimeline = clientTimelineItems.map((item) => ({
    children: <span style={{ color: textColor }}>{item.title}</span>,
    dot: item.icon,
  }));

  const inspectorTimeline = inspectorTimelineItems.map((item) => ({
    children: <span style={{ color: textColor }}>{item.title}</span>,
    dot: item.icon,
  }));

  return (
    <div className={isDarkMode ? "dark-mode" : "light-mode"}>
      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="space-around"
        alignItems="flex-start"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#fff",
          padding: "20px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ color: textColor }}>Client Journey</h2>
          <Timeline items={clientTimeline} />
        </div>
        <div>
          <h2 style={{ color: textColor }}>Inspector Journey</h2>
          <Timeline items={inspectorTimeline} />
        </div>
      </FlexContainer>
    </div>
  );
};

export default UserJourney;

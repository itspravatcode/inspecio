import FlexContainer from "../helpercomponents/commonhelper/FlexContainer";
import { useDarkModeStore } from "../../store/darkModeStore";
import { Card } from "antd";
import { Card1, Card2 } from "../helpercomponents/abouthelper/AboutCards";
import AboutFAQ from "../helpercomponents/abouthelper/AboutFAQ";


const About = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
 
  const textColor = isDarkMode ? "#fff" : "#000";
  return (
    <div>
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
        <h1>About EstateMate</h1>
      </FlexContainer>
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
        <Card style={{ marginTop: 16 }}>
          <p>
            EstateMate is committed to revolutionizing property inspections by
            providing a streamlined, transparent platform for both property
            owners and inspectors. Our mission is to simplify the inspection
            process—ensuring properties are thoroughly evaluated before a tenant
            moves in and after they vacate—so that any damages or issues can be
            easily identified and addressed. By connecting property owners with
            skilled inspectors, we help maintain property integrity while
            enhancing trust and accountability in every rental cycle.
          </p>
        </Card>
      </FlexContainer>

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
       <Card1 textColor={textColor} />
      </FlexContainer>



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
       <Card2 textColor={textColor} />
      </FlexContainer>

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
       <AboutFAQ/>
      </FlexContainer>
    </div>
  );
};

export default About;

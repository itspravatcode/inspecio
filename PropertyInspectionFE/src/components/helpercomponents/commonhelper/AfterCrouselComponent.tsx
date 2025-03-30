import InfoContainer from "./InfoContainer"; 

import image2 from "../../../assets/images/Image2.png";
import image3 from "../../../assets/images/Image3.png";

import { Image } from "antd";
import FlexContainer from "./FlexContainer";
import { useDarkModeStore } from "../../../store/darkModeStore"; 

const AfterCrouselComponent = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  return (
    <div>
      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="flex-start"
        alignItems="center"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#fff",
          padding: "20px",
        }}
      >
        <InfoContainer>
          <Image width={400} height={400} src={image3} preview={false}/>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              fontSize: "1rem",
            }}
          >
           EstateMate streamlines the entire inspection process by connecting property owners with professional inspectors. Whether you’re preparing a property for a new tenant or ensuring everything remains in perfect condition after a tenancy, our platform makes it easy. Choose from tailored inspection packages—Basic, Standard, or Premium—to suit your needs, and enjoy the clarity of detailed, side-by-side reports that highlight any changes or damages. Explore our services above and discover how EstateMate brings transparency and peace of mind to every inspection.
          </div>
        </InfoContainer>
      </FlexContainer>
    </div>
  );
};

export default AfterCrouselComponent;

export const AboutHelperComponent = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  return (
    <div>
      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="space-around"
        alignItems="right"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#fff",
          padding: "20px",
        }}
      >
        <InfoContainer>
        {" "}
          <div  style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              height: "100%",
              fontSize: "1.4rem",
            }}>
           Our inspection process is designed to be clear, efficient, and thorough—from the initial pre-rental check to the final post-rental evaluation. Here’s how it works:
          </div>
       
            
            <Image width={400} height={400} src={image2} preview={false}/>
            {" "}
    
        </InfoContainer>
      </FlexContainer>
    </div>
  );
};

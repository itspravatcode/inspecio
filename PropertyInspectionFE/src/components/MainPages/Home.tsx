
import CarouselCom from "../helpercomponents/homehelper/CarouselCom";
import FlexContainer from "../helpercomponents/commonhelper/FlexContainer";
import PricingCards from "../helpercomponents/homehelper/PricingCards";
import { useDarkModeStore } from "../../store/darkModeStore";
import AfterCrouselComponent from "../helpercomponents/commonhelper/AfterCrouselComponent";
import UserJourney from "../helpercomponents/homehelper/UserJourney";



const Home = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  return (
    <div>
      <CarouselCom />
    <AfterCrouselComponent/>

    <UserJourney/>

      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="space-around"
        alignItems="center"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#f0f2f5",
          padding: "20px",
        }}
      >
       <PricingCards/>
      </FlexContainer>
    </div>
  );
};

export default Home;

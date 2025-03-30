import { PlusCircleOutlined, BorderOutlined } from "@ant-design/icons";
import { MenuProps, Menu} from "antd";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { useDarkModeStore } from "../../store/darkModeStore";
import FlexContainer from "../helpercomponents/commonhelper/FlexContainer";
import { useClients } from "../../contexts/ClientContext";
import { Client } from "../../types/client";

type MenuItem = Required<MenuProps>["items"][number];
const ClientNav = () => {
  const [current, setCurrent] = useState("home");
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  const onClick: MenuProps["onClick"] = (e) => {
    setCurrent(e.key);
  };

  const { clientID } = useParams();
 


  const { clients} = useClients();

  const ID = Number(clientID);

  const filteredClients = clients?.find((c: Client) => c.id === ID);

  const menuItems: MenuItem[] = [
    {
      label: (
        <Link
          to={`/client/${filteredClients?.id}/client-jobs`}
          className="link"
        >
          Created Jobs
        </Link>
      ),
      key: "create-job",
      icon: <PlusCircleOutlined />,
    },
    {
      label: (
        <Link
          to={`/client/${filteredClients?.id}/completed-jobs`}
          className="link"
        >
          completed Jobs
        </Link>
      ),
      key: "working",
      icon: <BorderOutlined />,
    },
    
  ];

  return (
    <div>
      <Menu
        theme={isDarkMode ? "dark" : "light"}
        onClick={onClick}
        selectedKeys={[current]}
        mode="horizontal"
        items={menuItems}
      />
      <FlexContainer
        width="100%"
        height="40%"
        flexDirection="row"
        justifyContent="right"
        alignItems="center"
        gap="16px"
        style={{
          background: isDarkMode ? "#1f1f1f" : "#fff",
          padding: "20px",
          flexWrap: "wrap",
        }}
      >
        <Link to={"/"}>Home</Link>
        <Link to={`/client/${filteredClients?.id}`}>Profile </Link>
      </FlexContainer>
    </div>
  );
};

export default ClientNav;

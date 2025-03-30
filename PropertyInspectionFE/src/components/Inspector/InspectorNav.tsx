import { PlusCircleOutlined, BorderOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { Menu, MenuProps } from 'antd';
import { useState } from 'react'
import { useParams,Link } from 'react-router';
import { useDarkModeStore } from '../../store/darkModeStore';
import { useInspectors } from '../../contexts/InspectorContext';
import { Inspector } from '../../types/inspector';
import FlexContainer from '../helpercomponents/commonhelper/FlexContainer';

type MenuItem = Required<MenuProps>["items"][number];
const InspectorNav = () => {
  const [current, setCurrent] = useState("home");
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  const onClick: MenuProps["onClick"] = (e) => {
    setCurrent(e.key);
  };

  const { inspectorID } = useParams();


  const { inspectors} = useInspectors();

  const ID = Number(inspectorID);

  const filteredInspectors = inspectors?.find((i: Inspector) => i.id === ID);

  const menuItems: MenuItem[] = [
    {
      label: (
        <Link
          to={`/inspector/${filteredInspectors?.id}/inspector-jobs`}
          className="link"
        >
          Accepted Jobs
        </Link>
      ),
      key: "inspector-job",
      icon: <PlusCircleOutlined />,
    },
    {
      label: (
        <Link
          to={`/inspector/${filteredInspectors?.id}/completed-jobs`}
          className="link"
        >
          completed Jobs
        </Link>
      ),
      key: "inspector-completed-jobs",
      icon: <BorderOutlined />,
    },
    {
      label: (
        <Link
          to={`/inspector/${filteredInspectors?.id}/live-jobs`}
          className="link"
        >
          live jobs
        </Link>
      ),
      key: "live-jobs",
      icon: <ExclamationCircleOutlined />,
    },
    // {
    //   label: <Button onClick={navigate(`/`)}></Button>,
    //   key: "about",
    //   icon: <QuestionCircleOutlined />,
    // },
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
      <Link to={`/inspector/${filteredInspectors?.id}`}>Profile </Link>
    </FlexContainer>
  </div>
  )
}

export default InspectorNav

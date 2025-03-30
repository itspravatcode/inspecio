import React, { useState } from "react";
import {
  HomeOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { useDarkModeStore } from "../store/darkModeStore";
import { Link } from "react-router";
import { useLogin } from "../contexts/LoginContext";

type MenuItem = Required<MenuProps>["items"][number];

const Navbar: React.FC = () => {
  const [current, setCurrent] = useState("home");
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const { isLoggedIn, logout, user } = useLogin();

  const onClick: MenuProps["onClick"] = (e) => {
    setCurrent(e.key);
  };

let entity = "";
if(user?.role == "client"){
  entity = "client";
}else {entity = "inspector"}

  const menuItems: MenuItem[] = [
    {
      label: (
        <Link to="/" className="link">
          Home
        </Link>
      ),
      key: "home",
      icon: <HomeOutlined />,
    },
    {
      label: (
        <Link to="/workings" className="link">
          Workings
        </Link>
      ),
      key: "working",
      icon: <ToolOutlined />,
    },
    {
      label: (
        <Link to="/about" className="link">
          About
        </Link>
      ),
      key: "about",
      icon: <QuestionCircleOutlined />,
    },
    {
      label: "Get Started",
      key: "SubMenu",
      icon: <SettingOutlined />,
      style: { marginLeft: "auto" },
      children: [
        {
          type: "group",
          children: [
            {
              label: isLoggedIn ? (
                <Link style={{ cursor: "pointer" }} to={`/${entity}/${user?.id}`}>Welcome {user?.name}</Link>
              ) : (
                <Link to="/login" className="link">
                  Guest
                </Link>
              ),
              key: "setting:2",
            },
            {
              label: isLoggedIn ? (
                <span onClick={logout} style={{ cursor: "pointer" }}>
                  Logout
                </span>
              ) : (
                <Link to="/login" className="link">
                  Login
                </Link>
              ),
              key: "setting:1",
            },
          ],
        },
      ],
    },
  ];

  return (
    <>
      <Menu
        theme={isDarkMode ? "dark" : "light"}
        onClick={onClick}
        selectedKeys={[current]}
        mode="horizontal"
        items={menuItems}
      />
    </>
  );
};

export default Navbar;

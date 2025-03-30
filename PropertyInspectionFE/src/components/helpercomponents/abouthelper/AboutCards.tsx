import { Card } from "antd";
import React, { useState } from "react";
interface CardProps {
  textColor: string;
}
const AboutCards = () => {
  return <div></div>;
};

export default AboutCards;
const tabList = [
  {
    key: "Transparency",
    tab: "Transparency",
  },
  {
    key: "Efficiency",
    tab: "Efficiency",
  },
  {
    key: "ProactiveManagement",
    tab: "Proactive Management",
  },
];

const contentList: Record<string, React.ReactNode> = {
  Transparency: (
    <p>
      Receive clear, detailed pre- and post-rental reports that document the
      property's condition.
    </p>
  ),
  Efficiency: (
    <p>Automate the inspection process to save time and reduce paperwork.</p>
  ),
  ProactiveManagement: (
    <p>
      {" "}
      Use comparative reports to quickly spot and address potential damages.
    </p>
  ),
};

export const Card1: React.FC<CardProps> = ({ textColor }) => {
  const [activeTabKey1, setActiveTabKey1] = useState<string>("tab1");
  const onTab1Change = (key: string) => {
    setActiveTabKey1(key);
  };
  return (
    <Card
      style={{ width: "100%", color: textColor }}
      title={
        <p
          style={{
            color: textColor,
          }}
        >
          Benefits for Property Owners:
        </p>
      }
      tabList={tabList}
      activeTabKey={activeTabKey1}
      onTabChange={onTab1Change}
    >
      {contentList[activeTabKey1]}
    </Card>
  );
};

const tabList2 = [
  {
    key: "key1",
    tab: "Simplified Workflow",
  },
  {
    key: "key2",
    tab: "Professional Credibility",
  },
  {
    key: "key3",
    tab: "Increased Efficiency",
  },
];

const contentList2: Record<string, React.ReactNode> = {
  key1: <p>Manage all inspection requests through an intuitive dashboard.</p>,
  key2: (
    <p>
      Deliver comprehensive, professionally prepared reports that highlight your
      expertise.
    </p>
  ),
  key3: (
    <p>
      Enjoy a seamless process from scheduling inspections to generating final
      reports.
    </p>
  ),
};

export const Card2: React.FC<CardProps> = ({ textColor }) => {
  const [activeTabKey1, setActiveTabKey1] = useState<string>("tab1");
  const onTab1Change = (key: string) => {
    setActiveTabKey1(key);
  };
  return (
    <Card
      style={{ width: "100%", color: textColor }}
      title={
        <p
          style={{
            color: textColor,
          }}
        >
          Benefits for Inspectors:
        </p>
      }
      tabList={tabList2}
      activeTabKey={activeTabKey1}
      onTabChange={onTab1Change}
    >
      {contentList2[activeTabKey1]}
    </Card>
  );
};

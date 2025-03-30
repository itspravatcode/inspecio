import { Collapse } from "antd";

const content = [
  {
    id: 1,
    title: "How does the inspection process work?",
    disc: (
      <p>
        The process starts with a pre-rental inspection, where an inspector
        documents the property's condition using photos and checklists. After
        the rental period, a post-rental inspection is conducted. A comparative
        report is then generated to highlight any changes or damages incurred
        during the tenancy.
      </p>
    ),
  },
  {
    id: 2,
    title: "What makes the Premium package different?",
    disc: (
      <p>
        The process starts with a pre-rental inspection, where an inspector
        documents the property's condition using photos and checklists. After
        the rental period, a post-rental inspection is conducted. A comparative
        report is then generated to highlight any changes or damages incurred
        during the tenancy.
      </p>
    ),
  },
  {
    id: 3,
    title: "How is damage assessed?",
    disc: (
      <p>
        The process starts with a pre-rental inspection, where an inspector
        documents the property's condition using photos and checklists. After
        the rental period, a post-rental inspection is conducted. A comparative
        report is then generated to highlight any changes or damages incurred
        during the tenancy.
      </p>
    ),
  },
];

const AboutFAQ = () => {
  return (
    <div style={{ width: "100%" }}>
      {content.map((content) => (
        <Collapse
          key={content.id}
          size="large"
          items={[
            { key: content.id, label: content.title, children: content.disc },
          ]}
        />
      ))}
    </div>
  );
};

export default AboutFAQ;

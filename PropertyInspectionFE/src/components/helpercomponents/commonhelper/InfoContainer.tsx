import React, { ReactNode } from 'react';
import { Row, Col } from 'antd';

interface InfoContainerProps {
  children: ReactNode;
}

const InfoContainer: React.FC<InfoContainerProps> = ({ children }) => {
  const count = React.Children.count(children);
  const colSpan = count ? Math.floor(24 / count) : 24;

  return (
    <Row gutter={[16, 16]}>
      {React.Children.map(children, (child, index) => (
        <Col key={index} xs={24} sm={24} md={colSpan} lg={colSpan}>
          {child}
        </Col>
      ))}
    </Row>
  );
};

export default InfoContainer;

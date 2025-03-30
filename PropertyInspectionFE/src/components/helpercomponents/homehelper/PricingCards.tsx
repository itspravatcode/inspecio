import { Card, Row, Col } from 'antd';
import { useDarkModeStore } from '../../../store/darkModeStore';

const PricingCards = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);

  const typeOfChecks = [
    {
      id: 1,
      name: "Basic Inspection",
      description:
        "Our Basic package covers the essential elements of your property.",
      price: 500,
    },
    {
      id: 2,
      name: "Standard Inspection",
      description: "A comprehensive review of critical infrastructures.",
      price: 2500,
    },
    {
      id: 3,
      name: "Premium Inspection",
      description: "Tailored inspection with customizable options.",
      price: 6000,
    },
  ];

console.log(typeOfChecks)
  return (
    <Row gutter={[16, 16]} justify="center">
      {typeOfChecks?.map((plan) => (
        <Col key={plan.id} xs={24} sm={12} md={8}>
          <Card title={plan.name}>
            <h2 style={{ color: isDarkMode ? '#fff' : '#000' }}>${plan.price}</h2>
            <p style={{ color: isDarkMode ? '#fff' : '#000' }}>{plan.description}</p>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default PricingCards;

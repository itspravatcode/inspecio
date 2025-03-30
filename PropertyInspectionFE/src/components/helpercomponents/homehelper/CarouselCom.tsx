import React from 'react';
import { Carousel } from 'antd';
import 'antd/dist/reset.css';


const slides = [
  {
    text: "EstateMate",
    background: "#80CBC4",
    color: "#000000",
  },
  {
    text: "Your Trusted Partner in Property Management.",
    background: "#80CBC4",
    color: "#000000",
  },
  {
    text: "Experience Customized Inspections – From Basic to Premium.",
    background: "#80CBC4",
    color: "#000000",
  },
  {
    text: "Every Detail Matters: Floors, Pipelines, Attics & More.",
    background: "#80CBC4",
    color: "#000000",
  }
];
const slideStyle = {
  height: '160px',
  lineHeight: '160px',
  textAlign: 'center',
  fontSize: '24px',

  fontWeight: 'bold',

  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
};


const CarouselCom: React.FC = () => {
  return (
    <Carousel autoplay>
    {slides.map((slide, index) => (
      <div key={index}>
        <h3 style={{ ...slideStyle, background: slide.background, color: slide.color }}>
          {slide.text}
        </h3>
      </div>
    ))}
  </Carousel>
  );
};

export default CarouselCom;

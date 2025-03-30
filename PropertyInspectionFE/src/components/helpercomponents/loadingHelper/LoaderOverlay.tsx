import React from 'react'
import Loader from './Loader';

const LoaderOverlay = () => {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(255, 255, 255, 0.8)", // semi-transparent background
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999, // high z-index to cover all other elements
          pointerEvents: "all", // intercept all pointer events
        }}
      >
        <Loader />
      </div>
    );
  };
  

export default LoaderOverlay

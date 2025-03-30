import React from 'react';

interface FlexContainerProps {
  width?: string | number;
  height?: string | number;
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justifyContent?: React.CSSProperties['justifyContent'];
  alignItems?: React.CSSProperties['alignItems'];
  gap?: string | number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const FlexContainer: React.FC<FlexContainerProps> = ({
  width,
  height,
  flexDirection = 'row',
  justifyContent = 'flex-start',
  alignItems = 'stretch',
  gap,
  style,
  children,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        width,
        height,
        flexDirection,
        justifyContent,
        alignItems,
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export default FlexContainer;

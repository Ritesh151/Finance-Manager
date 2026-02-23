import React from 'react';

const TestComponent = ({ name, color }) => {
  return (
    <div style={{
      border: `4px solid ${color}`,
      padding: '20px',
      margin: '20px',
      backgroundColor: color,
      color: 'white',
      textAlign: 'center',
      fontSize: '24px',
      fontWeight: 'bold'
    }}>
      <h1>TEST COMPONENT</h1>
      <p>This is the {name} component</p>
      <p>If you see this, routing is working!</p>
    </div>
  );
};

export default TestComponent;

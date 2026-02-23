import React, { useState, useEffect } from 'react';
import { getUserPreferences, saveUserPreferences } from '../utils/storage';

const AggregationToggle = ({ data, onAggregationChange }) => {
  const [aggregation, setAggregation] = useState('monthly');

  useEffect(() => {
    const prefs = getUserPreferences();
    setAggregation(prefs.aggregation || 'monthly');
  }, []);

  const handleAggregationChange = (newAggregation) => {
    setAggregation(newAggregation);
    onAggregationChange(newAggregation);
    saveUserPreferences({ aggregation: newAggregation });
  };

  const options = [
    { value: 'monthly', label: 'Monthly', icon: '📅' },
    { value: 'quarterly', label: 'Quarterly', icon: '📊' },
    { value: 'yearly', label: 'Yearly', icon: '📈' }
  ];

  return (
    <div className="aggregation-toggle">
      <div className="toggle-header">
        <h4>Aggregation</h4>
      </div>
      
      <div className="toggle-options">
        {options.map(option => (
          <button
            key={option.value}
            onClick={() => handleAggregationChange(option.value)}
            className={`toggle-option ${aggregation === option.value ? 'active' : ''}`}
          >
            <span className="option-icon">{option.icon}</span>
            <span className="option-label">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AggregationToggle;

import React from 'react';

const LoadingSkeleton = ({ type = 'card' }) => {
  if (type === 'card') {
    return (
      <div className="skeleton-card">
        <div className="skeleton-header">
          <div className="skeleton-title"></div>
          <div className="skeleton-icon"></div>
        </div>
        <div className="skeleton-content">
          <div className="skeleton-line"></div>
          <div className="skeleton-line short"></div>
          <div className="skeleton-line"></div>
        </div>
      </div>
    );
  }

  if (type === 'kpi') {
    return (
      <div className="skeleton-kpi">
        <div className="skeleton-header">
          <div className="skeleton-title"></div>
          <div className="skeleton-icon"></div>
        </div>
        <div className="skeleton-value"></div>
        <div className="skeleton-label"></div>
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="skeleton-chart">
        <div className="skeleton-chart-header">
          <div className="skeleton-title"></div>
        </div>
        <div className="skeleton-chart-content">
          <div className="skeleton-chart-bars">
            <div className="skeleton-bar"></div>
            <div className="skeleton-bar"></div>
            <div className="skeleton-bar"></div>
            <div className="skeleton-bar"></div>
            <div className="skeleton-bar"></div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="skeleton-table">
        <div className="skeleton-table-header">
          <div className="skeleton-th"></div>
          <div className="skeleton-th"></div>
          <div className="skeleton-th"></div>
          <div className="skeleton-th"></div>
        </div>
        <div className="skeleton-table-body">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-td"></div>
              <div className="skeleton-td"></div>
              <div className="skeleton-td"></div>
              <div className="skeleton-td"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'text') {
    return (
      <div className="skeleton-text">
        <div className="skeleton-line"></div>
        <div className="skeleton-line short"></div>
        <div className="skeleton-line"></div>
        <div className="skeleton-line"></div>
      </div>
    );
  }

  return <div className="skeleton-placeholder"></div>;
};

export default LoadingSkeleton;

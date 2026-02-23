import React from 'react';
import { useTheme } from '../context/ThemeContext';
import LoadingSkeleton from './LoadingSkeleton';

const PageLayout = ({ 
  title, 
  children, 
  loading = false, 
  error = null, 
  breadcrumbs = [],
  actions = null,
  data = null 
}) => {
  const { theme, toggleTheme } = useTheme();

  if (loading) {
    return (
      <div className="page-layout loading">
        <div className="page-header">
          <div className="page-title">
            <LoadingSkeleton type="text" />
          </div>
          <div className="page-actions">
            <LoadingSkeleton type="text" />
          </div>
        </div>
        <div className="page-content">
          <LoadingSkeleton type="card" />
          <LoadingSkeleton type="chart" />
          <LoadingSkeleton type="card" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-layout error">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-button">
            🔄 Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <div className="page-header">
        <div className="page-title-section">
          {breadcrumbs.length > 0 && (
            <nav className="breadcrumbs">
              {breadcrumbs.map((crumb, index) => (
                <span key={index}>
                  {index > 0 && <span className="breadcrumb-separator">›</span>}
                  {crumb.link ? (
                    <a href={crumb.link} className="breadcrumb-link">{crumb.label}</a>
                  ) : (
                    <span className="breadcrumb-current">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <h1 className="page-title">{title}</h1>
        </div>
        
        <div className="page-actions">
          <div className="theme-toggle">
            <button 
              onClick={toggleTheme}
              className="theme-button"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
          
          {actions && (
            <div className="custom-actions">
              {actions}
            </div>
          )}
          
          {data && (
            <div>
              <span className="data-status">
                ✓ {data.length} records loaded
              </span>
            </div>
          )}
        </div>
      </div>
      
      <div className="page-content">
        {children}
      </div>
    </div>
  );
};

export default PageLayout;

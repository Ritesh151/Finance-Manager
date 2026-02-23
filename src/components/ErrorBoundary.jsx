import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
      errorInfo: error.stack
    };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo
    });
    
    // Log error to monitoring service
    console.error('Error caught by ErrorBoundary:', error, errorInfo);
    
    // You can also send error reports to your monitoring service here
    this.logErrorToService(error, errorInfo);
  }

  logErrorToService = (error, errorInfo) => {
    // This would integrate with services like Sentry, LogRocket, etc.
    // For now, we'll just log to console
    console.error('Error Report:', {
      message: error.toString(),
      stack: errorInfo,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });
  };

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h2>Something went wrong</h2>
            <p>We encountered an unexpected error. Please try refreshing the page.</p>
            
            <div className="error-details">
              <h3>Error Details:</h3>
              <pre>{this.state.error && this.state.error.toString()}</pre>
              {process.env.NODE_ENV === 'development' && (
                <details>
                  <summary>Error Stack Trace</summary>
                  <pre>{this.state.errorInfo}</pre>
                </details>
              )}
            </div>
            
            <div className="error-actions">
              <button onClick={this.handleRetry} className="retry-button">
                🔄 Try Again
              </button>
              <button onClick={() => window.location.reload()} className="reload-button">
                🔄 Reload Page
              </button>
            </div>
            
            <div className="error-support">
              <p>If the problem persists, please contact support with the error details above.</p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

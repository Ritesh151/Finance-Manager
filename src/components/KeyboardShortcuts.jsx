import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const KeyboardShortcuts = ({ children }) => {
  const navigate = useNavigate();
  const [showShortcuts, setShowShortcuts] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Check if Ctrl/Cmd is pressed
      const isCtrl = event.ctrlKey || event.metaKey;
      
      // Prevent default for our shortcuts
      if (isCtrl) {
        switch (event.key) {
          case 'd':
            event.preventDefault();
            navigate('/');
            break;
          case 'r':
            event.preventDefault();
            navigate('/reports');
            break;
          case 'a':
            event.preventDefault();
            navigate('/analytics');
            break;
          case 'i':
            event.preventDefault();
            navigate('/smart-indicators');
            break;
          case 'e':
            event.preventDefault();
            // Trigger export
            document.querySelector('.export-button')?.click();
            break;
          case 'h':
            event.preventDefault();
            setShowShortcuts(true);
            break;
          case '/':
            event.preventDefault();
            // Focus search
            document.querySelector('[data-search-input]')?.focus();
            break;
        }
      }
      
      // Escape key to close modals
      if (event.key === 'Escape') {
        setShowShortcuts(false);
        // Close any open modals
        document.querySelector('.modal')?.classList.add('hidden');
      }
      
      // Number keys for quick navigation
      if (!isCtrl && event.altKey) {
        switch (event.key) {
          case '1':
            event.preventDefault();
            navigate('/');
            break;
          case '2':
            event.preventDefault();
            navigate('/reports');
            break;
          case '3':
            event.preventDefault();
            navigate('/analytics');
            break;
          case '4':
            event.preventDefault();
            navigate('/smart-indicators');
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [navigate]);

  const shortcuts = [
    { key: 'Ctrl + D', description: 'Go to Dashboard' },
    { key: 'Ctrl + R', description: 'Go to Reports' },
    { key: 'Ctrl + A', description: 'Go to Analytics' },
    { key: 'Ctrl + I', description: 'Go to Smart Indicators' },
    { key: 'Ctrl + E', description: 'Export Data' },
    { key: 'Ctrl + H', description: 'Show Help' },
    { key: 'Ctrl + /', description: 'Focus Search' },
    { key: 'Alt + 1-4', description: 'Quick Navigation' },
    { key: 'Escape', description: 'Close Modals' }
  ];

  return (
    <>
      <div className="keyboard-shortcuts">
        <button 
          onClick={() => setShowShortcuts(true)}
          className="shortcuts-toggle"
          title="Keyboard Shortcuts (Ctrl+H)"
        >
          ⌨️
        </button>
      </div>
      
      {showShortcuts && (
        <div className="shortcuts-modal" onClick={() => setShowShortcuts(false)}>
          <div className="shortcuts-content" onClick={(e) => e.stopPropagation()}>
            <div className="shortcuts-header">
              <h3>Keyboard Shortcuts</h3>
              <button onClick={() => setShowShortcuts(false)} className="close-button">
                ✕
              </button>
            </div>
            
            <div className="shortcuts-list">
              {shortcuts.map((shortcut, index) => (
                <div key={index} className="shortcut-item">
                  <div className="shortcut-key">{shortcut.key}</div>
                  <div className="shortcut-description">{shortcut.description}</div>
                </div>
              ))}
            </div>
            
            <div className="shortcuts-footer">
              <p>Press <kbd>Escape</kbd> to close this window</p>
            </div>
          </div>
        </div>
      )}
      
      {children}
    </>
  );
};

export default KeyboardShortcuts;

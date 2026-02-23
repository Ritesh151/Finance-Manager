import React, { useState, useEffect, useRef } from 'react';

const PerformanceMonitor = ({ children }) => {
  const [metrics, setMetrics] = useState({
    renderTime: 0,
    componentCount: 0,
    memoryUsage: 0,
    fps: 0
  });

  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const fpsArray = useRef([]);

  useEffect(() => {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'measure') {
          setMetrics(prev => ({
            ...prev,
            renderTime: prev.renderTime + entry.duration,
            memoryUsage: entry.transferSize
          }));
        }
      }
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let animationFrameId;
    const measureFPS = () => {
      frameCount.current++;
      const now = performance.now();
      const delta = now - lastTime.current;
      const fps = 1000 / delta;
      
      fpsArray.current.push(fps);
      if (fpsArray.current.length > 60) {
        fpsArray.current.shift();
      }
      
      const avgFPS = fpsArray.current.reduce((a, b) => a + b, 0) / fpsArray.current.length;
      
      setMetrics(prev => ({
        ...prev,
        fps: Math.round(avgFPS),
        componentCount: prev.componentCount + 1
      }));
      
      lastTime.current = now;
      animationFrameId = requestAnimationFrame(measureFPS);
    };

    animationFrameId = requestAnimationFrame(measureFPS);
    
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <div className="performance-monitor">
      <div className="performance-header">
        <h3>Performance Monitor</h3>
        <div className="performance-metrics">
          <span>FPS: {metrics.fps}</span>
          <span>Render Time: {metrics.renderTime.toFixed(2)}ms</span>
          <span>Components: {metrics.componentCount}</span>
          <span>Memory: {(metrics.memoryUsage / 1024 / 1024).toFixed(1)}MB</span>
        </div>
      </div>
      {children}
    </div>
  );
};

export default PerformanceMonitor;

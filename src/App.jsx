import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import ProductionFileUploadNew from './components/ProductionFileUploadNew'
import Dashboard from './components/Dashboard'
import Reports from './components/Reports'
import Analytics from './components/Analytics'
import SmartIndicators from './components/SmartIndicators'
import ErrorBoundary from './components/ErrorBoundary'
import LoadingSkeleton from './components/LoadingSkeleton'
import { ThemeProvider } from './context/ThemeContext'
import { DataProvider, useData } from './context/DataContext'
import ProfitMarginWarning from './components/indicators/ProfitMarginWarning'
import FinancialHealthScore from './components/indicators/FinancialHealthScore'
import MonthlyGrowthIndicator from './components/indicators/MonthlyGrowthIndicator'
import { 
  HighExpenseAlert, 
  SalaryCostAlert, 
  ExpenseSpikeDetection, 
  BestRevenueMonth, 
  WorstExpenseMonth, 
  FinancialSummary 
} from './components/indicators/OtherIndicators'
import './index.css'

// App Content Component that uses data context
function AppContent() {
  const location = useLocation();
  const { data, isLoading, hasData, fileInfo } = useData();

  return (
    <div className="app">
      <Navigation />
      
      <main className="main-content">
        <Routes>
          <Route path="/" element={
            <>
              <header className="header">
                <h1>Sales Analytics Dashboard</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <Dashboard data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/reports" element={
            <>
              <header className="header">
                <h1>Sales Reports</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <Reports data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/analytics" element={
            <>
              <header className="header">
                <h1>Advanced Analytics</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <Analytics data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators" element={
            <>
              <header className="header">
                <h1>Smart Business Indicators</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                <SmartIndicators data={data} />
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/profit-margin-warning" element={
            <>
              <header className="header">
                <h1>Profit Margin Warning</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <ProfitMarginWarning data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/financial-health" element={
            <>
              <header className="header">
                <h1>Financial Health Score</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <FinancialHealthScore data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/monthly-growth" element={
            <>
              <header className="header">
                <h1>Monthly Growth Indicator</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <MonthlyGrowthIndicator data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/high-expense-alert" element={
            <>
              <header className="header">
                <h1>High Expense Alert</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <HighExpenseAlert data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/salary-cost-alert" element={
            <>
              <header className="header">
                <h1>Salary Cost Alert</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <SalaryCostAlert data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/expense-spike" element={
            <>
              <header className="header">
                <h1>Expense Spike Detection</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <ExpenseSpikeDetection data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/best-revenue-month" element={
            <>
              <header className="header">
                <h1>Best Revenue Month</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <BestRevenueMonth data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/worst-expense-month" element={
            <>
              <header className="header">
                <h1>Worst Expense Month</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <WorstExpenseMonth data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="/smart-indicators/financial-summary" element={
            <>
              <header className="header">
                <h1>Financial Summary</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <FinancialSummary data={data} />
                )}
              </div>
            </>
          } />
          
          <Route path="*" element={
            <>
              <header className="header">
                <h1>Sales Analytics Dashboard</h1>
                <div className="header-actions">
                  <span className="data-status">
                    {hasData ? `✓ ${data.length} records loaded` : 'No data loaded'}
                  </span>
                </div>
              </header>
              <div className="content">
                {isLoading ? (
                  <div className="loading-container">
                    <LoadingSkeleton type="card" />
                    <LoadingSkeleton type="kpi" />
                    <LoadingSkeleton type="chart" />
                  </div>
                ) : !hasData ? (
                  <ProductionFileUploadNew />
                ) : (
                  <Dashboard data={data} />
                )}
              </div>
            </>
          } />
        </Routes>
      </main>
    </div>
  );
}

// Navigation Component
function Navigation() {
  const location = useLocation();
  
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Sales Dashboard</h2>
      </div>
      <nav className="sidebar-nav">
        <ul>
          <li className={location.pathname === '/' ? 'active' : ''}>
            <Link to="/">Dashboard</Link>
          </li>
          <li className={location.pathname === '/reports' ? 'active' : ''}>
            <Link to="/reports">Reports</Link>
          </li>
          <li className={location.pathname === '/analytics' ? 'active' : ''}>
            <Link to="/analytics">Analytics</Link>
          </li>
          <li className={location.pathname === '/smart-indicators' || location.pathname.startsWith('/smart-indicators/') ? 'active' : ''}>
            <Link to="/smart-indicators">Smart Indicators</Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

// Main App Component
function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <Router>
          <ErrorBoundary>
            <AppContent />
          </ErrorBoundary>
        </Router>
      </DataProvider>
    </ThemeProvider>
  );
}

export default App

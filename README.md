# 🚀 Sales Analytics Dashboard - Industry Level

A production-ready, enterprise-grade React sales dashboard with advanced analytics, smart business indicators, and comprehensive data visualization.

## ✨ Features

### 📊 Core Dashboard Features
- **Real-time Data Upload**: CSV/Excel file upload with drag & drop
- **Advanced KPIs**: Total Sales, Profit, Margin, Records with trend indicators
- **Interactive Charts**: Line, Bar, Pie, Area charts with Recharts
- **Smart Filters**: Date range, aggregation (monthly/quarterly/yearly)
- **File History**: Upload history with localStorage persistence

### 🧠 Smart Business Indicators
- **Profit Margin Warning**: Alert when margins fall below 10%
- **Financial Health Score**: Comprehensive 5-factor health assessment
- **Monthly Growth Indicator**: Growth trend analysis with predictions
- **High Expense Alert**: Monitor expenses >70% of revenue
- **Expense Spike Detection**: Identify unusual expense patterns
- **Best/Worst Month Analysis**: Performance highlights
- **Financial Summary**: Auto-generated executive reports

### 🎯 Industry-Level Features
- **Error Boundaries**: Comprehensive error handling and recovery
- **Loading States**: Professional skeleton screens with animations
- **Performance Monitoring**: Real-time FPS and render time tracking
- **Theme Switching**: Dark/light mode with persistent preferences
- **Data Export**: CSV, Excel, PDF export capabilities
- **Keyboard Shortcuts**: Power user navigation (Ctrl+D, Ctrl+R, etc.)
- **Responsive Design**: Mobile-first, tablet, desktop optimized
- **Accessibility**: ARIA labels, keyboard navigation, focus management

### 💰 Currency Support
- **Indian Rupees (INR)**: Primary currency with proper formatting
- **Smart Number Formatting**: Cr, L, K suffixes for large numbers
- **Professional Display**: Industry-standard financial formatting

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **Vite**: Fast development server and build tool
- **Recharts**: Interactive data visualization
- **React Router**: Client-side routing
- **PapaParse**: CSV file parsing
- **XLSX**: Excel file processing

### Development
- **ESLint**: Code quality and consistency
- **CSS Variables**: Theme system with CSS custom properties
- **LocalStorage**: Client-side data persistence
- **Performance Optimized**: Memoization and efficient rendering

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd sales-dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

### Usage
1. **Upload Data**: Drag and drop CSV/Excel files or click to browse
2. **View Dashboard**: Real-time KPIs and charts update automatically
3. **Navigate**: Use sidebar menu or keyboard shortcuts
4. **Export Data**: Download reports in CSV, Excel, or PDF format
5. **Analyze**: Explore Smart Indicators for business insights

## 📱 Navigation

### Keyboard Shortcuts
- `Ctrl + D`: Dashboard
- `Ctrl + R`: Reports
- `Ctrl + A`: Analytics
- `Ctrl + I`: Smart Indicators
- `Ctrl + E`: Export Data
- `Ctrl + H`: Show Help
- `Ctrl + /`: Focus Search
- `Alt + 1-4`: Quick Navigation
- `Escape`: Close Modals

### Menu Structure
- **Dashboard** (`/`): Main KPIs and charts
- **Reports** (`/reports`): Detailed reports and tables
- **Analytics** (`/analytics`): Advanced analytics
- **Smart Indicators** (`/smart-indicators`): Business intelligence

## 📊 Data Format

### Required Columns
Your CSV/Excel files should contain these columns:
- `Date`: Transaction date (DD/MM/YYYY, MM-DD-YYYY, etc.)
- `Sales`: Sales amount (numeric)
- `Profit`: Profit amount (numeric)
- `Category`: Category (text)

### Sample Data
```csv
Date,Sales,Profit,Category
2023-01-15,50000,12000,Electronics
2023-01-16,75000,18000,Clothing
2023-01-17,45000,8000,Food
```

## 🎨 Customization

### Theme System
- **Light Mode**: Clean, professional interface
- **Dark Mode**: Easy on the eyes for extended use
- **Automatic**: System preference detection
- **Persistent**: User choice saved in localStorage

### Styling
- **CSS Variables**: Easy theme customization
- **Responsive**: Mobile-first design
- **Professional**: Enterprise-grade UI/UX
- **Accessible**: WCAG compliant

## 🔧 Configuration

### Environment Variables
```bash
# Development
VITE_API_URL=http://localhost:3000

# Production
VITE_API_URL=https://your-api.com
```

### Build Configuration
```javascript
// vite.config.js
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['recharts']
        }
      }
    }
  }
});
```

## 📈 Performance

### Optimizations
- **Code Splitting**: Lazy loading of components
- **Memoization**: Efficient re-render prevention
- **Skeleton Loading**: Smooth loading states
- **Image Optimization**: Optimized assets
- **Bundle Analysis**: Optimized build size

### Monitoring
- **FPS Tracking**: Real-time performance metrics
- **Render Time**: Component performance analysis
- **Memory Usage**: Resource consumption monitoring
- **Error Tracking**: Comprehensive error logging

## 🧪 Testing

### Unit Tests
```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### E2E Tests
```bash
# Run E2E tests
npm run test:e2e
```

## 📦 Build & Deploy

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

### Deployment
The build outputs to `dist/` and can be deployed to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting

## 🔒 Security

### Client-Side Security
- **Input Validation**: Comprehensive data validation
- **XSS Protection**: Safe data rendering
- **CSRF Protection**: Secure form handling
- **Data Sanitization**: Clean data processing

### Best Practices
- **No Secrets**: No sensitive data in frontend
- **Secure Storage**: Encrypted localStorage when needed
- **HTTPS Required**: Secure communication
- **Content Security**: Proper CSP headers

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

### Code Standards
- **ESLint**: Consistent code formatting
- **Prettier**: Automatic code formatting
- **Husky**: Pre-commit hooks
- **TypeScript**: Type safety (optional)

## 📄 Documentation

### API Reference
- **Components**: Reusable component library
- **Utilities**: Helper functions and tools
- **Hooks**: Custom React hooks
- **Context**: State management context

### Architecture
- **Component Structure**: Organized component hierarchy
- **State Management**: Efficient state patterns
- **Routing**: Client-side navigation
- **Data Flow**: Unidirectional data flow

## 🐛 Troubleshooting

### Common Issues
- **Build Errors**: Check dependencies and configuration
- **Import Errors**: Verify file paths and exports
- **Performance**: Check bundle size and lazy loading
- **Routing**: Ensure correct path configuration

### Debug Tools
- **React DevTools**: Component inspection
- **Performance Tab**: Performance profiling
- **Network Tab**: API request debugging
- **Console**: Error logging and debugging

## 📞 Support

### Getting Help
- **Documentation**: Comprehensive guides and tutorials
- **Issues**: Report bugs and feature requests
- **Community**: Join our developer community
- **Email**: Support team contact

### Resources
- **React Documentation**: [react.dev](https://react.dev)
- **Vite Guide**: [vitejs.dev](https://vitejs.dev)
- **Recharts Docs**: [recharts.org](https://recharts.org)
- **MDN Web Docs**: [developer.mozilla.org](https://developer.mozilla.org)

---

## 🏆 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for modern sales analytics and business intelligence.**

# Backtesting Frontend Page

## Overview

A comprehensive React frontend page has been created for the backtesting functionality, providing an intuitive interface to run historical strategy simulations.

## Location

`/frontend/src/pages/Backtest.jsx`

## Features

### 1. Configuration Form

Users can configure backtest parameters:
- **Strategy Selection**: Choose from available strategies (SMA Crossover, RSI, MACD, Ensemble)
- **Symbol Selection**:
  - Add multiple symbols manually
  - Quick-select from watchlist
  - Visual chips showing selected symbols
- **Date Range**:
  - Start date and end date pickers
  - Defaults to 1 year of historical data
- **Initial Capital**: Set starting portfolio value (default $10,000)
- **Strategy Parameters**: Future support for custom strategy parameters

### 2. Interactive Symbol Management

- Add symbols manually via input
- Toggle symbols from your watchlist with one click
- Visual indication of selected vs available symbols
- Remove symbols with X button on chip

### 3. Real-Time Backtest Execution

- Run backtest button with loading state
- Progress indicator during execution
- Error handling with clear messages
- Success/failure notifications

### 4. Comprehensive Results Display

#### Performance Metrics
- **Total Return**: Dollar amount and percentage
- **Final Value**: Ending portfolio value
- **Sharpe Ratio**: Risk-adjusted return metric
- **Max Drawdown**: Largest peak-to-trough decline

#### Interactive Chart
- Line chart showing portfolio value over time
- Hoverable tooltips with exact values
- Clean, professional visualization using Recharts
- Responsive design for all screen sizes

#### Detailed Risk Metrics
- Annualized Return
- Sharpe Ratio (with description)
- Sortino Ratio (downside risk)
- Max Drawdown ($ and %)
- Color-coded positive/negative values

#### Trade Statistics
- Total Trades executed
- Win Rate percentage
- Profit Factor
- Average Win/Loss
- Best/Worst Trade
- Visual color coding (green for wins, red for losses)

#### Trade History Table
- Complete trade log with:
  - Date
  - Symbol
  - Side (BUY/SELL with colored badges)
  - Quantity
  - Price
  - Value
  - Status (EXECUTED/REJECTED)
- Shows first 50 trades with indication of total
- Rejected trades include rejection reason on hover

## Navigation

The Backtest page is accessible via:
- **URL**: `/backtest`
- **Sidebar**: "Backtest" menu item with Flask icon
- **Position**: Between "Strategy" and "Watchlist" in navigation

## API Integration

Uses the new `backtestApi` service with endpoints:
- `POST /api/backtest/run` - Run backtest simulation
- `GET /api/backtest/strategies` - List available strategies
- `GET /api/backtest/strategies/:name` - Get strategy details
- `GET /api/backtest/health` - Health check

## User Experience

### Visual Feedback
- ✅ Success banner when backtest completes
- ❌ Error banner with clear error messages
- ⏳ Loading spinner during execution
- 📊 Interactive charts and tables

### Responsive Design
- Mobile-friendly layout
- Adapts to different screen sizes
- Grid layout collapses on small screens
- Touch-friendly controls

### Professional Styling
- Consistent with existing dashboard theme
- Uses Tailwind CSS utility classes
- Primary blue color scheme
- Clean, modern interface

## Code Quality

### Component Structure
```jsx
Backtest.jsx
├── Configuration Section
│   ├── Strategy Selector
│   ├── Capital Input
│   ├── Date Range
│   └── Symbol Management
├── Error Display
└── Results Section
    ├── Success Banner
    ├── Performance Cards (4 metrics)
    ├── Portfolio Chart
    ├── Detailed Metrics (2 columns)
    └── Trade History Table
```

### Helper Functions
- `formatCurrency()` - Consistent currency formatting
- `formatDate()` - Human-readable dates
- `formatPercent()` - Percentage with + sign
- `MetricRow` - Reusable metric display component

## Screenshots (Conceptual)

### Configuration View
```
┌─────────────────────────────────────────┐
│ Backtest Strategy                       │
│ Test your trading strategies on...      │
├─────────────────────────────────────────┤
│ Strategy: [SMA Crossover ▼]             │
│ Capital:  [$10,000      ]                │
│ Start:    [2024-01-01   ]                │
│ End:      [2025-01-01   ]                │
│                                          │
│ Symbols: [AAPL x] [MSFT x] [+ Add]      │
│                                          │
│ [▶ Run Backtest]                        │
└─────────────────────────────────────────┘
```

### Results View
```
┌─────────────────────────────────────────┐
│ ✓ Backtest Complete                     │
├─────────────────────────────────────────┤
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐   │
│ │$1,250│ │$11.2k│ │ 1.45 │ │-8.2% │   │
│ │Return│ │Final │ │Sharpe│ │MaxDD │   │
│ └──────┘ └──────┘ └──────┘ └──────┘   │
│                                          │
│ ┌─ Portfolio Value ────────────────┐   │
│ │     ╱‾‾‾╲                        │   │
│ │   ╱      ╲      ╱‾‾╲            │   │
│ │ ╱          ╲  ╱      ╲          │   │
│ └───────────────────────────────────┘   │
│                                          │
│ Trade History:                           │
│ Date      Symbol  Side  Price  Status   │
│ Jan 05    AAPL    BUY   $150   ✓        │
│ Jan 12    MSFT    BUY   $320   ✓        │
│ ...                                      │
└─────────────────────────────────────────┘
```

## Usage Instructions

1. **Navigate to Backtest Page**
   - Click "Backtest" in sidebar
   - Or navigate to `/backtest`

2. **Configure Backtest**
   - Select a strategy from dropdown
   - Set initial capital (e.g., $10,000)
   - Choose date range (start and end)
   - Add symbols (manually or from watchlist)

3. **Run Backtest**
   - Click "Run Backtest" button
   - Wait 30-60 seconds for completion
   - Results will appear automatically

4. **Analyze Results**
   - Review performance metrics at top
   - Examine portfolio value chart
   - Check detailed risk metrics
   - Review trade history table

5. **Iterate**
   - Modify configuration
   - Run again to compare results
   - Test different strategies/symbols

## Tips for Users

- **Start Small**: Begin with 1-2 symbols and 3-6 months
- **Compare Strategies**: Run multiple backtests to find best strategy
- **Check Drawdown**: Ensure max drawdown is acceptable for your risk tolerance
- **Validate Trades**: Review trade history to understand strategy behavior
- **Use Watchlist**: Pre-configure symbols in watchlist for quick selection

## Technical Details

### Dependencies
- React (hooks: useState, useEffect)
- React Router (navigation)
- Recharts (charting library)
- Lucide React (icons)
- Axios (API calls)
- Tailwind CSS (styling)

### State Management
```javascript
const [strategies, setStrategies] = useState([]);
const [watchlistSymbols, setWatchlistSymbols] = useState([]);
const [loading, setLoading] = useState(false);
const [results, setResults] = useState(null);
const [error, setError] = useState(null);
const [config, setConfig] = useState({ ... });
```

### API Calls
- `fetchStrategies()` - Load available strategies on mount
- `fetchWatchlist()` - Load user's watchlist symbols
- `handleRunBacktest()` - Execute backtest with current config

## Future Enhancements

Potential improvements:
- [ ] Save backtest results for later comparison
- [ ] Export results to CSV/PDF
- [ ] Side-by-side comparison of multiple backtests
- [ ] Parameter optimization interface
- [ ] Walk-forward analysis visualization
- [ ] Benchmark comparison chart (vs SPY)
- [ ] Advanced filtering of trade history
- [ ] Downloadable equity curve
- [ ] Monthly/yearly performance breakdown

## Integration Points

### With Backend
- Calls `/api/backtest/run` endpoint
- Receives comprehensive results JSON
- Handles loading states and errors

### With Existing Frontend
- Uses shared Card and StatCard components
- Follows existing page layout patterns
- Integrates with watchlist functionality
- Consistent with app theme and styling

---

**Status**: ✅ Complete and Ready to Use

The backtesting frontend is fully functional and integrated into the trading bot application. Users can now visually configure and run backtests with an intuitive interface.

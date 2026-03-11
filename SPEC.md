# Talking Rabbitt – Conversational Data Analytics

## Project Overview
- **Project Name**: Talking Rabbitt
- **Type**: Full-stack web application (MVP)
- **Core Functionality**: Upload CSV business data and ask natural language questions to get instant insights and visualizations
- **Target Users**: Business analysts, managers, non-technical users wanting quick data insights

## Tech Stack
- **Frontend**: React 18 with Vite
- **Backend**: Python Flask
- **Data Analysis**: Pandas
- **Visualization**: Chart.js with react-chartjs-2
- **Styling**: Custom CSS with modern design

## UI/UX Specification

### Layout Structure
```
┌─────────────────────────────────────────────┐
│                 HEADER                      │
│  Logo + Title + Tagline                     │
├─────────────────────────────────────────────┤
│              UPLOAD SECTION                 │
│  Drag & Drop Zone + File Input              │
├─────────────────────────────────────────────┤
│             DATA PREVIEW TABLE              │
│  First 5 rows of uploaded CSV               │
├─────────────────────────────────────────────┤
│           QUERY INPUT SECTION               │
│  Text Input + Submit Button                 │
├─────────────────────────────────────────────┤
│             OUTPUT SECTION                  │
│  ┌──────────────┐  ┌──────────────────┐    │
│  │ Text Insight │  │   Chart Display  │    │
│  └──────────────┘  └──────────────────┘    │
└─────────────────────────────────────────────┘
```

### Visual Design

#### Color Palette
- **Primary**: `#2563EB` (Royal Blue)
- **Primary Dark**: `#1D4ED8` (Deep Blue)
- **Primary Light**: `#3B82F6` (Bright Blue)
- **Accent**: `#F59E0B` (Amber)
- **Background**: `#F8FAFC` (Off-white)
- **Card Background**: `#FFFFFF` (White)
- **Text Primary**: `#1E293B` (Slate 800)
- **Text Secondary**: `#64748B` (Slate 500)
- **Border**: `#E2E8F0` (Slate 200)
- **Success**: `#10B981` (Emerald)
- **Error**: `#EF4444` (Red)

#### Typography
- **Font Family**: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif
- **Heading 1**: 36px, font-weight 700
- **Heading 2**: 24px, font-weight 600
- **Body**: 16px, font-weight 400
- **Small**: 14px, font-weight 400

#### Spacing System
- **Container Max Width**: 1200px
- **Section Padding**: 40px
- **Card Padding**: 24px
- **Element Gap**: 16px

#### Visual Effects
- **Card Shadow**: `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)`
- **Hover Shadow**: `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)`
- **Border Radius**: 12px (cards), 8px (buttons/inputs)
- **Transitions**: 0.3s ease for all interactive elements

### Components

#### 1. Header
- App icon (rabbit emoji or custom icon)
- Title: "Talking Rabbitt"
- Subtitle: "Conversational Data Analytics"
- Background: White with subtle shadow

#### 2. Upload Section
- Dashed border drop zone
- File input (hidden, triggered by click)
- Upload icon
- Supported formats text: "CSV files only"
- States: default, hover, file-selected

#### 3. Data Preview Table
- Scrollable container
- Column headers (bold, slate-700)
- Alternating row colors
- Max 5 rows displayed
- "No data uploaded" placeholder

#### 4. Query Input Box
- Large text input
- Placeholder: "Ask a question about your data..."
- Examples below: "Which region had highest revenue?"
- Submit button with arrow icon
- Loading state with spinner

#### 5. Insight Output Card
- Icon + "Insight" label
- Natural language response
- Styled as a 6. Chart speech bubble

#### Container
- Responsive chart area
- Bar chart (default for categories)
- Line chart (for trends)
- Chart title based on query

## Functionality Specification

### Core Features

#### 1. CSV Upload
- Accept .csv files only
- Parse with pandas
- Store in memory (session-based)
- Display first 5 rows as preview
- Handle parsing errors gracefully

#### 2. Natural Language Processing
Keywords to detect:
- **"highest"** / **"most"** → find max value
- **"lowest"** / **"least"** → find min value
- **"total"** / **"sum"** → calculate sum
- **"average"** / **"mean"** → calculate mean
- **"count"** / **"how many"** → count records
- **"region"** → group by Region column
- **"quarter"** → group by Quarter column
- **"product"** → group by Product column
- **"trend"** → show line chart over time/date
- **"by"** → aggregation indicator

#### 3. Data Analysis Engine
```python
# Keyword mapping
keywords = {
    'region': ['region', 'region'],
    'quarter': ['quarter', 'q1', 'q2', 'q3', 'q4'],
    'product': ['product', 'product name'],
    'revenue': ['revenue', 'sales', 'income'],
    'date': ['date', 'time', 'period']
}
```

#### 4. Chart Generation
- Auto-detect chart type based on question
- Bar chart: for categorical comparisons
- Line chart: for trends over time
- Pie chart: for distribution (optional)

### API Endpoints

#### POST /api/upload
- Input: CSV file
- Response: { columns: [], data: [], rowCount: number }

#### POST /api/query
- Input: { question: string, data: DataFrame }
- Response: { 
    insight: string, 
    chartType: 'bar' | 'line' | 'pie',
    chartData: { labels: [], datasets: [] }
  }

### Edge Cases
- Empty file upload → Show error message
- Invalid CSV format → Show parsing error
- No matching keywords → "I couldn't understand that question. Try asking about revenue by region or quarter."
- Empty question → Disable submit button
- Large files → Limit to 10MB

## Sample Data Format
```csv
Region,Revenue,Quarter,Product,Date
North,50000,Q1,Widget,2024-01-15
South,75000,Q1,Gadget,2024-01-20
East,45000,Q2,Widget,2024-04-10
West,60000,Q2,Gadget,2024-04-25
North,55000,Q3,Widget,2024-07-05
South,80000,Q3,Gadget,2024-07-18
East,52000,Q4,Widget,2024-10-12
West,70000,Q4,Gadget,2024-10-28
```

## Acceptance Criteria

### Visual Checkpoints
- [ ] Header displays with blue accent
- [ ] Upload section has dashed border
- [ ] Table shows data with alternating rows
- [ ] Query input is prominently placed
- [ ] Charts render with proper colors
- [ ] Responsive on mobile devices

### Functional Checkpoints
- [ ] CSV file uploads successfully
- [ ] First 5 rows display in preview
- [ ] "Which region had highest revenue?" returns correct region
- [ ] "What is total revenue?" returns sum
- [ ] "Show revenue by region" generates bar chart
- [ ] "Show revenue by quarter" generates bar chart
- [ ] Natural language insight displays clearly
- [ ] Chart updates based on question
- [ ] Error messages display for invalid input
- [ ] App works with provided sample data


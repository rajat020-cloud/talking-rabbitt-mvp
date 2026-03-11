# Talking Rabbitt - Conversational Data Analytics

A simple full-stack web application that allows users to upload CSV business data and ask questions in natural language to get instant insights and visualizations.

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+

### Backend Setup
```
cd backend
pip install -r requirements.txt
python app.py
```

The backend will run on http://localhost:5000

### Frontend Setup

Open a new terminal:
```
cd frontend
npm install
npm run dev
```

The frontend will run on http://localhost:3000

## How to Use

1. Upload Data: Click on the upload zone or drag and drop a CSV file
2. Preview Data: View the first 5 rows of your uploaded data
3. Ask Questions: Type natural language questions like:
   - "Which region had the highest revenue?"
   - "What is the total revenue?"
   - "Show revenue by region"
   - "Which quarter generated the most revenue?"
4. Get Insights: View the AI-generated insight and visualization

## Project Structure

```
talking-rabbitt/
├── backend/
│   ├── app.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── data/
│   └── sample_data.csv
└── README.md
```

## Tech Stack

- Frontend: React 18 + Vite
- Backend: Python Flask
- Data Analysis: Pandas
- Visualization: Chart.js


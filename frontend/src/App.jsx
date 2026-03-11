import React, { useState, useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Line, Pie } from 'react-chartjs-2'


ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

const API_URL = 'http://localhost:5000/api'


const UploadIcon = () => (
  <svg className="upload-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
)

const TableIcon = () => (
  <svg className="table-icon" width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
)

const QuestionIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const LightbulbIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
)

const ChartIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)

const SendIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
)

const ErrorIcon = () => (
  <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

function App() {
  const [file, setFile] = useState(null)
  const [dataPreview, setDataPreview] = useState([])
  const [columns, setColumns] = useState([])
  const [rowCount, setRowCount] = useState(0)
  const [question, setQuestion] = useState('')
  const [insight, setInsight] = useState('')
  const [chartData, setChartData] = useState(null)
  const [chartType, setChartType] = useState('bar')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [uploaded, setUploaded] = useState(false)
  const [hasQuery, setHasQuery] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0]
    if (!selectedFile) return

    if (!selectedFile.name.endsWith('.csv')) {
      setError('Please upload a CSV file')
      return
    }

    setFile(selectedFile)
    setError('')

    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        setDataPreview(data.data)
        setColumns(data.columns)
        setRowCount(data.rowCount)
        setUploaded(true)
        setHasQuery(false)
        setInsight('')
        setChartData(null)
      } else {
        setError(data.error || 'Failed to upload file')
      }
    } catch (err) {
      setError('Failed to connect to server. Make sure the backend is running.')
    }
  }

  const handleQuery = async () => {
    if (!question.trim() || !uploaded) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: question }),
      })

      const data = await response.json()

      if (response.ok) {
        setInsight(data.insight)
        setChartData(data.chartData)
        setChartType(data.chartType)
        setHasQuery(true)
      } else {
        setError(data.error || 'Failed to get insights')
      }
    } catch (err) {
      setError('Failed to connect to server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading && uploaded) {
      handleQuery()
    }
  }

  const handleExampleClick = (example) => {
    setQuestion(example)
  }

  const renderChart = () => {
    if (!chartData) return null

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            font: {
              family: "'Inter', sans-serif",
              size: 12,
            },
            color: '#64748B',
          },
        },
        title: {
          display: true,
          text: 'Data Visualization',
          font: {
            family: "'Inter', sans-serif",
            size: 16,
            weight: 600,
          },
          color: '#1E293B',
          padding: 20,
        },
      },
      scales: chartType !== 'pie' ? {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              family: "'Inter', sans-serif",
            },
            color: '#64748B',
          },
        },
        y: {
          grid: {
            color: '#E2E8F0',
          },
          ticks: {
            font: {
              family: "'Inter', sans-serif",
            },
            color: '#64748B',
            callback: function(value) {
              return '$' + value.toLocaleString()
            },
          },
        },
      } : undefined,
    }

    switch (chartType) {
      case 'line':
        return <Line data={chartData} options={options} />
      case 'pie':
        return <Pie data={chartData} options={options} />
      default:
        return <Bar data={chartData} options={options} />
    }
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo">🐰</div>
            <div className="header-text">
              <h1>Talking Rabbitt</h1>
              <p>Conversational Data Analytics</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        <div className="container">
          {/* Upload Section */}
          <section className="section fade-in">
            <h2 className="section-title">
              <UploadIcon /> Upload Your Data
            </h2>
            <div className="card">
              <div 
                className="upload-zone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const files = e.dataTransfer.files
                  if (files.length > 0) {
                    const dataTransfer = new DataTransfer()
                    dataTransfer.items.add(files[0])
                    fileInputRef.current.files = dataTransfer.files
                    const event = new Event('change', { bubbles: true })
                    fileInputRef.current.dispatchEvent(event)
                  }
                }}
              >
                <UploadIcon />
                <h3>Drop your CSV file here or click to browse</h3>
                <p>Supports CSV files with business data (Region, Revenue, Quarter, etc.)</p>
                {file && <span className="file-name">✓ {file.name}</span>}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden-input"
              />
            </div>
          </section>

          {/* Data Preview */}
          {uploaded && (
            <section className="section fade-in stagger-1">
              <h2 className="section-title">
                <TableIcon /> Data Preview
                <span className="status-badge info" style={{ marginLeft: 'auto' }}>
                  {rowCount} rows
                </span>
              </h2>
              <div className="card">
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        {columns.map((col) => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataPreview.map((row, idx) => (
                        <tr key={idx}>
                          {columns.map((col) => (
                            <td key={col}>{row[col] !== null ? row[col] : '-'}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Query Section */}
          <section className="section fade-in stagger-2">
            <h2 className="section-title">
              <QuestionIcon /> Ask a Question
            </h2>
            <div className="card">
              <div className="query-input-wrapper">
                <input
                  type="text"
                  className="query-input"
                  placeholder="Ask a question about your data..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={!uploaded || loading}
                />
                <button
                  className={`query-button ${loading ? 'loading' : ''}`}
                  onClick={handleQuery}
                  disabled={!uploaded || !question.trim() || loading}
                >
                  <SendIcon />
                  {loading ? 'Analyzing...' : 'Ask'}
                </button>
              </div>
              
              {uploaded && (
                <div className="query-examples">
                  <span style={{ color: '#64748B', fontSize: '13px', marginRight: '8px' }}>
                    Try:
                  </span>
                  <button 
                    className="query-example"
                    onClick={() => handleExampleClick('Which region had the highest revenue?')}
                  >
                    Which region had the highest revenue?
                  </button>
                  <button 
                    className="query-example"
                    onClick={() => handleExampleClick('What is the total revenue?')}
                  >
                    What is the total revenue?
                  </button>
                  <button 
                    className="query-example"
                    onClick={() => handleExampleClick('Show revenue by region')}
                  >
                    Show revenue by region
                  </button>
                  <button 
                    className="query-example"
                    onClick={() => handleExampleClick('Which quarter generated the most revenue?')}
                  >
                    Which quarter generated the most revenue?
                  </button>
                </div>
              )}

              {!uploaded && (
                <p style={{ color: '#64748B', fontSize: '14px', marginTop: '12px' }}>
                  Upload a CSV file first to start asking questions about your data.
                </p>
              )}
            </div>
          </section>

          {/* Error Message */}
          {error && (
            <section className="section fade-in">
              <div className="error-message">
                <ErrorIcon />
                <span>{error}</span>
              </div>
            </section>
          )}

          {/* Output Section */}
          {hasQuery && (
            <section className="section fade-in stagger-3">
              <div className="output-section">
                {/* Insight Card */}
                <div className="card insight-card">
                  <div className="insight-label">
                    <LightbulbIcon /> Insight
                  </div>
                  <p className="insight-text">{insight}</p>
                </div>

                {/* Chart Card */}
                <div className="card chart-card">
                  <div className="insight-label">
                    <ChartIcon /> Visualization
                  </div>
                  <div className="chart-container">
                    {chartData && renderChart()}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>🐰 Talking Rabbitt - Transform your data into conversations</p>
        </div>
      </footer>
    </div>
  )
}

export default App


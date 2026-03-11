"""
Talking Rabbitt - Conversational Data Analytics
Backend API - Flask + Pandas
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import io
import re
import json

app = Flask(__name__)
CORS(app)


current_data = None
current_columns = None

def detect_keywords(question):
    """Detect keywords in the question to determine analysis type"""
    question_lower = question.lower()
    
    keywords = {
        'region': ['region', 'by region'],
        'quarter': ['quarter', 'by quarter', 'q1', 'q2', 'q3', 'q4'],
        'product': ['product', 'by product', 'by product name'],
        'revenue': ['revenue', 'sales', 'income', 'total'],
        'date': ['date', 'time', 'trend', 'over time', 'by date'],
    }
    
    detected = {}
    for key, patterns in keywords.items():
        for pattern in patterns:
            if pattern in question_lower:
                detected[key] = True
                break
    
    
    detected['highest'] = 'highest' in question_lower or 'most' in question_lower or 'max' in question_lower
    detected['lowest'] = 'lowest' in question_lower or 'least' in question_lower or 'min' in question_lower
    detected['total'] = 'total' in question_lower or 'sum' in question_lower or 'sum of' in question_lower
    detected['average'] = 'average' in question_lower or 'mean' in question_lower
    detected['count'] = 'count' in question_lower or 'how many' in question_lower
    
    return detected

def analyze_data(df, question):
    """Main analysis function"""
    keywords = detect_keywords(question)
    
    
    numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
    
    
    categorical_cols = df.select_dtypes(include=['object', 'string']).columns.tolist()
    
  
    for col in categorical_cols[:]:
        if 'date' in col.lower():
            categorical_cols.remove(col)
    
    result = {
        'insight': '',
        'chartType': 'bar',
        'chartData': {}
    }
    
 
    group_col = None
    if keywords.get('region') and 'Region' in df.columns:
        group_col = 'Region'
    elif keywords.get('quarter') and 'Quarter' in df.columns:
        group_col = 'Quarter'
    elif keywords.get('product') and 'Product' in df.columns:
        group_col = 'Product'
    
  
    value_col = None
    if keywords.get('revenue'):
        for col in ['Revenue', 'revenue', 'Sales', 'sales', 'Income', 'income']:
            if col in df.columns:
                value_col = col
                break
    
    if not value_col and numeric_cols:
        value_col = numeric_cols[0]
    
   
    if keywords.get('total') and value_col:
        total = df[value_col].sum()
        result['insight'] = f"The total {value_col.lower()} is ${total:,.2f}."
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': [f'Total {value_col}'],
            'datasets': [{
                'label': value_col,
                'data': [total],
                'backgroundColor': '#2563EB',
                'borderColor': '#1D4ED8',
                'borderWidth': 1
            }]
        }
        
    elif keywords.get('average') and value_col:
        avg = df[value_col].mean()
        result['insight'] = f"The average {value_col.lower()} is ${avg:,.2f}."
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': [f'Average {value_col}'],
            'datasets': [{
                'label': value_col,
                'data': [avg],
                'backgroundColor': '#2563EB',
                'borderColor': '#1D4ED8',
                'borderWidth': 1
            }]
        }
        
    elif keywords.get('count'):
        count = len(df)
        result['insight'] = f"There are {count} records in the dataset."
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': ['Total Records'],
            'datasets': [{
                'label': 'Count',
                'data': [count],
                'backgroundColor': '#2563EB',
                'borderColor': '#1D4ED8',
                'borderWidth': 1
            }]
        }
        
    elif keywords.get('highest') and group_col and value_col:
        grouped = df.groupby(group_col)[value_col].sum()
        max_idx = grouped.idxmax()
        max_val = grouped.max()
        result['insight'] = f"The {group_col} with the highest {value_col.lower()} is {max_idx} with ${max_val:,.2f}."
        
       
        labels = grouped.index.tolist()
        data = grouped.values.tolist()
        
        colors = ['#2563EB' if x != max_idx else '#F59E0B' for x in labels]
        
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': labels,
            'datasets': [{
                'label': f'{value_col} by {group_col}',
                'data': data,
                'backgroundColor': colors,
                'borderColor': ['#1D4ED8' if x != max_idx else '#D97706' for x in labels],
                'borderWidth': 1
            }]
        }
        
    elif keywords.get('lowest') and group_col and value_col:
        grouped = df.groupby(group_col)[value_col].sum()
        min_idx = grouped.idxmin()
        min_val = grouped.min()
        result['insight'] = f"The {group_col} with the lowest {value_col.lower()} is {min_idx} with ${min_val:,.2f}."
        
        labels = grouped.index.tolist()
        data = grouped.values.tolist()
        
        colors = ['#2563EB' if x != min_idx else '#EF4444' for x in labels]
        
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': labels,
            'datasets': [{
                'label': f'{value_col} by {group_col}',
                'data': data,
                'backgroundColor': colors,
                'borderColor': ['#1D4ED8' if x != min_idx else '#DC2626' for x in labels],
                'borderWidth': 1
            }]
        }
        
    elif group_col and value_col:
       
        grouped = df.groupby(group_col)[value_col].sum().sort_values(ascending=False)
        
        result['insight'] = f"Here is the {value_col.lower()} by {group_col.lower()}:"
        
        labels = grouped.index.tolist()
        data = grouped.values.tolist()
        
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': labels,
            'datasets': [{
                'label': f'{value_col} by {group_col}',
                'data': data,
                'backgroundColor': '#2563EB',
                'borderColor': '#1D4ED8',
                'borderWidth': 1
            }]
        }
        
    elif value_col:
       
        total = df[value_col].sum()
        avg = df[value_col].mean()
        max_val = df[value_col].max()
        min_val = df[value_col].min()
        
        result['insight'] = f"Total: ${total:,.2f}, Average: ${avg:,.2f}, Highest: ${max_val:,.2f}, Lowest: ${min_val:,.2f}."
        
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': ['Total', 'Average', 'Highest', 'Lowest'],
            'datasets': [{
                'label': value_col,
                'data': [total, avg, max_val, min_val],
                'backgroundColor': ['#2563EB', '#3B82F6', '#10B981', '#EF4444'],
                'borderColor': ['#1D4ED8', '#2563EB', '#059669', '#DC2626'],
                'borderWidth': 1
            }]
        }
    
    else:
        result['insight'] = "I couldn't understand that question. Try asking about revenue by region or quarter, or ask about total/average revenue."
        result['chartType'] = 'bar'
        result['chartData'] = {
            'labels': ['Try Again'],
            'datasets': [{
                'label': 'Data',
                'data': [0],
                'backgroundColor': '#2563EB',
                'borderColor': '#1D4ED8',
                'borderWidth': 1
            }]
        }
    
    return result


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle CSV file upload"""
    global current_data, current_columns
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not file.filename.endswith('.csv'):
        return jsonify({'error': 'Only CSV files are supported'}), 400
    
    try:
      
        df = pd.read_csv(file)
        
        current_data = df
        current_columns = df.columns.tolist()
        
      
        preview = df.head(5).to_dict('records')
        
    
        for record in preview:
            for key, value in record.items():
                if pd.isna(value):
                    record[key] = None
                elif isinstance(value, (pd.Timestamp, pd.DateOffset)):
                    record[key] = str(value)
                elif hasattr(value, 'item'):
                    record[key] = value.item()
        
        return jsonify({
            'columns': current_columns,
            'data': preview,
            'rowCount': len(df),
            'message': 'File uploaded successfully'
        })
        
    except Exception as e:
        return jsonify({'error': f'Error parsing CSV: {str(e)}'}), 400


@app.route('/api/query', methods=['POST'])
def query_data():
    """Handle natural language queries"""
    global current_data
    
    if current_data is None:
        return jsonify({'error': 'No data uploaded. Please upload a CSV file first.'}), 400
    
    data = request.get_json()
    question = data.get('question', '').strip()
    
    if not question:
        return jsonify({'error': 'Please enter a question'}), 400
    
    try:
        result = analyze_data(current_data, question)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': f'Error analyzing data: {str(e)}'}), 500


@app.route('/api/status', methods=['GET'])
def status():
    """Check if data is loaded"""
    return jsonify({
        'hasData': current_data is not None,
        'columns': current_columns if current_columns else []
    })


if __name__ == '__main__':
    app.run(debug=True, port=5000)


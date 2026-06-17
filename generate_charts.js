const https = require('https');
const fs = require('fs');
const path = require('path');

const creativeBarChart = {
  type: 'bar',
  data: {
    labels: ['Forged Grades', 'Missing Seals', 'Date Tampering', 'Micro-Formatting Edits'],
    datasets: [
      {
        label: 'Human HR Detection Rate (%)',
        data: [45, 60, 30, 10],
        backgroundColor: 'rgba(231, 76, 60, 0.8)',
        borderColor: '#c0392b',
        borderWidth: 2,
        borderRadius: 5
      },
      {
        label: 'Notarix AI Forensics (LLaMA-3.3)',
        data: [100, 100, 100, 98],
        backgroundColor: 'rgba(52, 152, 219, 0.9)',
        borderColor: '#2980b9',
        borderWidth: 2,
        borderRadius: 5
      }
    ]
  },
  options: {
     plugins: {
       title: { display: true, text: 'Fraud Catch Rate: Human Auditor vs Notarix AI', font: { size: 26, weight: 'bold', family: 'Arial' }, color: '#ecf0f1' },
       legend: { labels: { color: '#ecf0f1', font: { size: 16 } } },
       datalabels: { display: true, anchor: 'end', align: 'top', color: '#ecf0f1', font: { size: 18, weight: 'bold' }, formatter: (val) => val + '%' }
     },
     scales: {
       y: { suggestedMax: 110, ticks: { color: '#ecf0f1', font: { size: 14 } }, grid: { color: 'rgba(255,255,255,0.1)' } },
       x: { ticks: { color: '#ecf0f1', font: { size: 16, weight: 'bold' } }, grid: { display: false } }
     }
  }
};

function downloadChart(config, filename) {
  const url = 'https://quickchart.io/chart?c=' + encodeURIComponent(JSON.stringify(config)) + '&w=1000&h=500&bkg=rgb(44,62,80)';
  const filePath = path.join(__dirname, filename);
  const file = fs.createWriteStream(filePath);
  https.get(url, (response) => {
    response.pipe(file);
    file.on('finish', () => file.close());
  });
}

downloadChart(creativeBarChart, 'Result_AI_vs_Human.png');




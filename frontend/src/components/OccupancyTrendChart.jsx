import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function OccupancyTrendChart({ data = [] }) {
  const chartData = {
    labels: data.map((item) => item.time),
    datasets: [
      {
        label: 'Occupancy',
        data: data.map((item) => item.occupancy),
        fill: true,
        backgroundColor: 'rgba(0, 212, 180, 0.15)',
        borderColor: 'rgba(0, 212, 180, 0.9)',
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `Occupancy: ${context.parsed.y === 1 ? 'Occupied' : 'Free'}`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time',
          color: '#fff',
        },
        ticks: {
          color: '#cbd5e1',
        },
        grid: {
          color: 'rgba(255,255,255,0.05)',
        },
      },
      y: {
        min: 0,
        max: 1,
        ticks: {
          stepSize: 1,
          callback: (value) => (value === 1 ? 'Occupied' : 'Free'),
          color: '#cbd5e1',
        },
        grid: {
          color: 'rgba(255,255,255,0.05)',
        },
      },
    },
  };

  return (
    <div className="occupancy-trend-chart">
      <h2>Occupancy Trend</h2>
      <div className="chart-container" style={{ minHeight: '320px' }}>
        {data.length > 0 ? (
          <Line data={chartData} options={options} />
        ) : (
          <div className="chart-placeholder">No occupancy trend data available.</div>
        )}
      </div>
    </div>
  );
}

export default OccupancyTrendChart;

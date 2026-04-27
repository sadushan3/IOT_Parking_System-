import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, Title);

export function OccupancyPieChart({ available = 0, occupied = 0 }) {
  const total = available + occupied;
  const occupancyPercent = total > 0 ? ((occupied / total) * 100).toFixed(1) : 0;

  const chartData = {
    labels: ['Available', 'Occupied'],
    datasets: [
      {
        data: [available, occupied],
        backgroundColor: ['rgba(34, 211, 122, 0.8)', 'rgba(255, 77, 106, 0.85)'],
        borderColor: ['rgba(34, 211, 122, 1)', 'rgba(255, 77, 106, 1)'],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#cbd5e1',
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: ${context.parsed} (${((context.parsed / total) * 100).toFixed(1)}%)`,
        },
      },
    },
  };

  return (
    <div className="occupancy-pie-chart">
      <h2>Occupancy Distribution</h2>
      <div className="chart-container" style={{ minHeight: '320px' }}>
        {total > 0 ? (
          <Pie data={chartData} options={options} />
        ) : (
          <div className="chart-placeholder">No occupancy distribution data available.</div>
        )}
      </div>
      <div className="chart-stats">
        <p>Total Spaces: {total}</p>
        <p>Occupied: {occupied}</p>
        <p>Available: {available}</p>
        <p className="occupancy-percent">{occupancyPercent}% occupied</p>
      </div>
    </div>
  );
}

export default OccupancyPieChart;

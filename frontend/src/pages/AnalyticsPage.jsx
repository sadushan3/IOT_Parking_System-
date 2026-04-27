import { useState, useEffect } from 'react';
import { OccupancyTrendChart } from '../components/OccupancyTrendChart';
import { OccupancyPieChart } from '../components/OccupancyPieChart';
import { AnomalyTable } from '../components/AnomalyTable';
import { ClusterTable } from '../components/ClusterTable';
import { get } from '../api/api';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, Title, Tooltip, Legend, BarElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export function AnalyticsPage() {
  const [occupancyData, setOccupancyData] = useState([]);
  const [stats, setStats] = useState({
    available: 0,
    occupied: 0,
  });
  const [slotAnomalies, setSlotAnomalies] = useState([]);
  const [alertAnomalies, setAlertAnomalies] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [classificationReport, setClassificationReport] = useState('');
  const [classificationAccuracy, setClassificationAccuracy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analysisData, statsData] = await Promise.all([
          get('/analysis/summary'),
          get('/dashboard/stats'),
        ]);

        const mappedTrend = analysisData.occupancyTrend.map((item) => ({
          time: `${item.date} ${String(item.hour).padStart(2, '0')}:00`,
          occupancy: Number(item.occupancy_rate) || 0,
          distance: null,
        }));

        setOccupancyData(mappedTrend);
        setClusters(analysisData.clusters);
        setSlotAnomalies(analysisData.slotAnomalies);
        setAlertAnomalies(analysisData.alertAnomalies);

        const reportText = analysisData.classification.report || '';
        setClassificationReport(reportText);

        const accuracyMatch = reportText.match(/Accuracy:\s*([0-9.]+)/);
        setClassificationAccuracy(accuracyMatch ? Number(accuracyMatch[1]) : null);

        setStats({
          available: statsData.available,
          occupied: statsData.occupied,
        });
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <div>Loading analytics...</div>;

  const hourlyOccupancyData = {
    labels: ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM', '7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM'],
    datasets: [
      {
        label: 'Monday',
        data: [0.33, 0.33, 0.5, 0.0, 0.0, 0.17, 0.33, 0.5, 0.5, 0.33, 0.67, 0.0, 0.5, 0.17, 0.67, 0.17, 0.5, 0.83, 0.67, 0.67, 0.0, 0.33, 0.17, 0.5],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
      },
      {
        label: 'Tuesday',
        data: [0.17, 0.33, 0.5, 0.0, 0.33, 0.33, 0.33, 0.17, 1.0, 0.67, 0.5, 0.17, 0.5, 0.5, 0.17],
        backgroundColor: 'rgba(153, 102, 255, 0.6)',
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Hourly Occupancy Bar Chart',
      },
    },
  };

  return (
    <div className="analytics-page">
      <h1>Analytics & Reports</h1>

      <div className="charts-grid">
        <div className="chart-container">
          <OccupancyTrendChart data={occupancyData} />
        </div>

        <div className="chart-container">
          <OccupancyPieChart available={stats.available} occupied={stats.occupied} />
        </div>
      </div>

      <div className="charts-grid">
        <div style={{ gridColumn: '1 / -1' }}>
          <AnomalyTable slotAnomalies={slotAnomalies} alertAnomalies={alertAnomalies} />
        </div>
        <div className="chart-container">
          <ClusterTable clusters={clusters} />
        </div>
      </div>

      <div className="chart-container">
        <h2>Occupancy Classifier Summary</h2>
        <div className="chart-placeholder" style={{ minHeight: '200px', padding: '1rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px' }}>
          {classificationAccuracy !== null ? (
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--teal)' }}>
                Classification Accuracy: {(classificationAccuracy * 100).toFixed(1)}%
              </p>
              <pre style={{ whiteSpace: 'pre-wrap', textAlign: 'left', marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {classificationReport}
              </pre>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>No classifier report available.</p>
          )}
        </div>
      </div>

      <div className="chart-container">
        <h2>Hourly Occupancy Bar Chart</h2>
        <div className="chart-placeholder" style={{ minHeight: '300px', padding: '1rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px' }}>
          <Bar data={hourlyOccupancyData} options={barChartOptions} />
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
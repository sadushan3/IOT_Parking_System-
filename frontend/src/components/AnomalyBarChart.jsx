/**
 * AnomalyBarChart component for displaying anomaly detection results
 */
export function AnomalyBarChart({ slotAnomalies = [], alertAnomalies = [] }) {
  return (
    <div className="anomaly-bar-chart">
      <h2>Anomaly Detection</h2>
      <div className="chart-placeholder">
        <p>Total anomalies: {slotAnomalies.length + alertAnomalies.length}</p>

        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <strong>Slot anomalies</strong>
            {slotAnomalies.length > 0 ? (
              <ul>
                {slotAnomalies.slice(0, 5).map((item, idx) => (
                  <li key={idx}>
                    Slot {item.slotNumber} — {item.status} @ {item.timestamp}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#9ca3af' }}>No slot anomalies found.</p>
            )}
          </div>

          <div>
            <strong>Alert anomalies</strong>
            {alertAnomalies.length > 0 ? (
              <ul>
                {alertAnomalies.slice(0, 5).map((item, idx) => (
                  <li key={idx}>
                    {item.type} — {item.message} ({item.value}) @ {item.createdAt}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#9ca3af' }}>No alert anomalies found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnomalyBarChart;

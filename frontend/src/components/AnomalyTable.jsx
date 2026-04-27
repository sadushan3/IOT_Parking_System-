/**
 * Professional anomaly display component with table and color coding
 */
export function AnomalyTable({ slotAnomalies = [], alertAnomalies = [] }) {
  const slotAnomalyRows = slotAnomalies.map((item) => ({
    id: item._id || `slot-${item.slotNumber}`,
    type: 'SLOT',
    severity: 'Medium',
    message: `Slot ${item.slotNumber} - Status: ${item.status}`,
    timestamp: item.timestamp,
    value: item.distance,
    badgeColor: 'badge-warning',
  }));

  const alertAnomalyRows = alertAnomalies.map((item) => ({
    id: item._id || `alert-${item.type}`,
    type: item.type || 'ALERT',
    severity: item.type === 'SMOKE' ? 'High' : 'Medium',
    message: item.message || `Alert detected: ${item.type}`,
    timestamp: item.createdAt,
    value: item.value,
    badgeColor: item.type === 'SMOKE' ? 'badge-error' : 'badge-warning',
  }));

  const severityColor = (severity) => {
    switch (severity) {
      case 'High':
        return 'badge-error';
      case 'Medium':
        return 'badge-warning';
      case 'Low':
        return 'badge-info';
      default:
        return 'badge-normal';
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return String(timestamp).slice(0, 16);
    }
  };

  return (
    <div className="anomaly-table">
      <h2>Slot Anomalies</h2>
      {slotAnomalyRows.length > 0 ? (
        <table className="anomaly-list-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Severity</th>
              <th>Message</th>
              <th>Value</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {slotAnomalyRows.map((anomaly) => (
              <tr key={anomaly.id}>
                <td>{anomaly.type}</td>
                <td>
                  <span className={`status-badge ${anomaly.badgeColor}`}>
                    {anomaly.severity}
                  </span>
                </td>
                <td>{anomaly.message}</td>
                <td>{anomaly.value}</td>
                <td>{formatTime(anomaly.timestamp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No slot anomalies detected.</p>
      )}

      <h2>Alert Anomalies</h2>
      {alertAnomalyRows.length > 0 ? (
        <table className="anomaly-list-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Severity</th>
              <th>Message</th>
              <th>Value</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {alertAnomalyRows.map((anomaly) => (
              <tr key={anomaly.id}>
                <td>{anomaly.type}</td>
                <td>
                  <span className={`status-badge ${anomaly.badgeColor}`}>
                    {anomaly.severity}
                  </span>
                </td>
                <td>{anomaly.message}</td>
                <td>{anomaly.value}</td>
                <td>{formatTime(anomaly.timestamp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No alert anomalies detected.</p>
      )}
    </div>
  );
}

export default AnomalyTable;

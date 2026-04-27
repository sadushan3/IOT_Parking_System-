/**
 * ClusterTable component for displaying clustering analysis results
 */
export function ClusterTable({ clusters = [] }) {
  return (
    <div className="cluster-table">
      <h2>Hourly Occupancy Clusters</h2>
      {clusters.length > 0 ? (
        <table className="cluster-list-table">
          <thead>
            <tr>
              <th>Cluster ID</th>
              <th>Hours Covered</th>
              <th>Avg Occupancy</th>
              <th>Data Points</th>
            </tr>
          </thead>
          <tbody>
            {clusters.map((cluster) => (
              <tr key={cluster.id} className="cluster-row">
                <td>
                  <span className={`cluster-badge cluster-${cluster.id}`}>
                    Cluster {cluster.id}
                  </span>
                </td>
                <td>{cluster.characteristics}</td>
                <td className="occupancy-pct">{(cluster.center * 100).toFixed(1)}%</td>
                <td className="data-point">{cluster.density}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <p>No cluster data available</p>
        </div>
      )}
    </div>
  );
}

export default ClusterTable;

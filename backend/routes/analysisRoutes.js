const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const router = express.Router();
const outputsDir = path.join(__dirname, "..", "..", "outputs");

function parseCsv(content) {
  const lines = content
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);

  if (lines.length === 0) {
    return [];
  }

  const headers = lines[0].split(",").map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((value) => value.trim());
    const record = {};

    headers.forEach((header, index) => {
      const value = values[index] ?? "";
      const numeric = Number(value);
      if (value === "" || value === undefined) {
        record[header] = null;
      } else if (!Number.isNaN(numeric) && value !== "") {
        record[header] = value.includes(".") ? parseFloat(value) : parseInt(value, 10);
      } else {
        record[header] = value;
      }
    });

    return record;
  });
}

async function readCsvFile(filename) {
  const filePath = path.join(outputsDir, filename);
  const content = await fs.readFile(filePath, "utf-8");
  return parseCsv(content);
}

async function readTextFile(filename) {
  const filePath = path.join(outputsDir, filename);
  return await fs.readFile(filePath, "utf-8");
}

function buildClusterSummary(rawClusters) {
  const summary = {};

  rawClusters.forEach((row) => {
    const clusterId = String(row.cluster);
    if (!summary[clusterId]) {
      summary[clusterId] = {
        id: clusterId,
        size: 0,
        occupancyRateSum: 0,
        hours: [],
      };
    }

    summary[clusterId].size += 1;
    summary[clusterId].occupancyRateSum += Number(row.occupancy_rate) || 0;
    summary[clusterId].hours.push(Number(row.hour));
  });

  return Object.values(summary).map((cluster) => ({
    id: cluster.id,
    size: cluster.size,
    center: cluster.occupancyRateSum / cluster.size,
    density: cluster.size,
    characteristics: cluster.hours.length
      ? `Hours ${Math.min(...cluster.hours)}–${Math.max(...cluster.hours)}`
      : "N/A",
  }));
}

router.get("/summary", async (req, res) => {
  try {
    const [occupancyTrend, clusterRaw, slotAnomalies, alertAnomalies, classificationPredictions, classificationReport] = await Promise.all([
      readCsvFile("hourly_occupancy.csv"),
      readCsvFile("hourly_clusters.csv"),
      readCsvFile("slot_anomalies.csv"),
      readCsvFile("alert_anomalies.csv"),
      readCsvFile("occupancy_predictions.csv"),
      readTextFile("occupancy_classification_report.txt"),
    ]);

    const clusters = buildClusterSummary(clusterRaw);

    res.json({
      occupancyTrend,
      clusters,
      slotAnomalies,
      alertAnomalies,
      classification: {
        predictions: classificationPredictions,
        report: classificationReport,
      },
    });
  } catch (error) {
    console.error("Analysis route error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

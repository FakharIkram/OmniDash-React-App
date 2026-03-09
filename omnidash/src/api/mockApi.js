// ---------------------------------------------------------------------------
// Mock API
// Simulates real network responses with random data and artificial latency.
// Replace individual fetch functions with real API calls when ready.
// ---------------------------------------------------------------------------

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Random integer between min and max (inclusive). */
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Random float rounded to 1 decimal place. */
const randFloat = (min, max) =>
  parseFloat((Math.random() * (max - min) + min).toFixed(1));

// ---------------------------------------------------------------------------
// Per-type data generators
// ---------------------------------------------------------------------------

function generateStatData() {
  return {
    value:   randInt(1_000, 99_999).toLocaleString(),
    change:  randFloat(-15, 25),          // % change vs previous period
    label:   'vs last month',
  };
}

function generateChartData() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  return months.map((month) => ({
    name:    month,
    value:   randInt(20, 100),
    value2:  randInt(10, 80),            // secondary series for line chart
  }));
}

function generatePieData() {
  const raw = [randInt(20, 50), randInt(15, 35), randInt(10, 25)];
  const total = raw.reduce((a, b) => a + b, 0);
  const labels = ['Category A', 'Category B', 'Category C'];
  return raw.map((val, i) => ({
    name:    labels[i],
    value:   val,
    percent: Math.round((val / total) * 100),
  }));
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * fetchWidgetData
 *
 * Simulates a network request for a widget's data.
 * Latency is randomised between 400–900ms to feel realistic.
 *
 * @param {string} widgetId
 * @param {string} widgetType  - 'stat' | 'bar' | 'line' | 'pie'
 * @returns {Promise<object>}
 */
export async function fetchWidgetData(widgetId, widgetType) {
  // Simulate network latency
  await delay(randInt(400, 900));

  // Simulate occasional errors (5% of requests) so we can test error states
  if (Math.random() < 0.05) {
    throw new Error(`Failed to fetch data for widget ${widgetId}`);
  }

  switch (widgetType) {
    case 'stat':
      return generateStatData();
    case 'bar':
    case 'line':
      return generateChartData();
    case 'pie':
      return generatePieData();
    default:
      return generateChartData();
  }
}
// ==========================================
// CURRENCY PULSE
// Global Exchange & Economic Intelligence
// ==========================================

// API 1: FRANKFURTER
const FRANKFURTER_API = "https://api.frankfurter.dev/v1";

// API 2: WORLD BANK
const WORLD_BANK_API = "https://api.worldbank.org/v2";

// Chart instances
let exchangeChart = null;
let inflationChart = null;
let gdpChart = null;

// Chart colors
const chartColors = {
  green: "#36d69a",
  gold: "#e8bd68",
  blue: "#68a8e8",
  muted: "#8493a7",
  grid: "rgba(132, 147, 167, 0.13)"
};

// HTML elements
const currencySelect = document.getElementById("currencySelect");
const countrySelect = document.getElementById("countrySelect");
const periodSelect = document.getElementById("periodSelect");
const refreshBtn = document.getElementById("refreshBtn");

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");

// ==========================================
// FETCH JSON DATA
// ==========================================

async function fetchData(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return await response.json();
}

// ==========================================
// DATE HELPERS
// ==========================================

function getDateRange(years) {
  const end = new Date();
  const start = new Date();

  start.setFullYear(start.getFullYear() - Number(years));

  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10)
  };
}

// ==========================================
// CHART CONFIGURATION
// ==========================================

function getChartOptions(yAxisTitle) {
  return {
    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      intersect: false,
      mode: "index"
    },

    plugins: {
      legend: {
        labels: {
          color: "#dce5ef",
          usePointStyle: true,
          padding: 20
        }
      },

      tooltip: {
        backgroundColor: "#172538",
        titleColor: "#ffffff",
        bodyColor: "#dce5ef",
        borderColor: "#35465a",
        borderWidth: 1,
        padding: 12
      }
    },

    scales: {
      x: {
        ticks: {
          color: chartColors.muted,
          maxTicksLimit: 10
        },
        grid: {
          color: chartColors.grid
        },
        title: {
          display: true,
          text: "Date / Year",
          color: chartColors.muted
        }
      },

      y: {
        beginAtZero: false,

        ticks: {
          color: chartColors.muted
        },

        grid: {
          color: chartColors.grid
        },

        title: {
          display: true,
          text: yAxisTitle,
          color: chartColors.muted
        }
      }
    }
  };
}

// ==========================================
// DESTROY OLD CHARTS
// ==========================================

function destroyCharts() {
  if (exchangeChart) {
    exchangeChart.destroy();
    exchangeChart = null;
  }

  if (inflationChart) {
    inflationChart.destroy();
    inflationChart = null;
  }

  if (gdpChart) {
    gdpChart.destroy();
    gdpChart = null;
  }
}

// ==========================================
// CHART 1: CURRENCY EXCHANGE RATES
// FRANKFURTER API
// ==========================================

function drawExchangeChart(data, baseCurrency) {

  const dates = Object.keys(data.rates).sort();

  const currencies = ["PHP", "USD", "EUR", "JPY"].filter(
    currency => currency !== baseCurrency
  );

  const datasets = currencies.map((currency, index) => {

    const colors = [
      chartColors.green,
      chartColors.gold,
      chartColors.blue
    ];

    return {
      label: `${baseCurrency} to ${currency}`,

      data: dates.map(date =>
        data.rates[date][currency] ?? null
      ),

      borderColor: colors[index],
      backgroundColor: colors[index],

      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 5,

      tension: 0.35,
      fill: false,
      spanGaps: true
    };
  });

  const labels = dates.map(date => {
    return date;
  });

  exchangeChart = new Chart(
    document.getElementById("exchangeChart"),
    {
      type: "line",

      data: {
        labels,
        datasets
      },

      options: getChartOptions(
        `Exchange rate per 1 ${baseCurrency}`
      )
    }
  );
}

// ==========================================
// WORLD BANK API REQUEST
// ==========================================

async function getWorldBankData(country, indicator) {

  const url =
    `${WORLD_BANK_API}/country/${country}/indicator/${indicator}` +
    `?format=json&per_page=100`;

  const result = await fetchData(url);

  if (!Array.isArray(result) || !Array.isArray(result[1])) {
    throw new Error("Invalid World Bank response.");
  }

  return result[1]

    .filter(item => item.value !== null)

    .map(item => ({
      year: Number(item.date),
      value: Number(item.value)
    }))

    .sort((a, b) => a.year - b.year);
}

// ==========================================
// CHART 2: INFLATION RATE
// WORLD BANK API
// ==========================================

function drawInflationChart(data) {

  const labels = data.map(item => item.year);

  const values = data.map(item => item.value);

  inflationChart = new Chart(
    document.getElementById("inflationChart"),
    {
      type: "bar",

      data: {
        labels,

        datasets: [{
          label: "Inflation Rate (%)",
          data: values,

          backgroundColor: "rgba(232, 189, 104, 0.75)",
          borderColor: chartColors.gold,

          borderWidth: 1,
          borderRadius: 5
        }]
      },

      options: getChartOptions("Inflation (%)")
    }
  );
}

// ==========================================
// CHART 3: GDP GROWTH
// WORLD BANK API
// ==========================================

function drawGDPChart(data) {

  const labels = data.map(item => item.year);

  const values = data.map(item => item.value);

  gdpChart = new Chart(
    document.getElementById("gdpChart"),
    {
      type: "line",

      data: {
        labels,

        datasets: [{
          label: "GDP Growth (%)",
          data: values,

          borderColor: chartColors.green,
          backgroundColor: "rgba(54, 214, 154, 0.12)",

          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: chartColors.green,

          tension: 0.35,
          fill: true
        }]
      },

      options: getChartOptions("GDP Growth (%)")
    }
  );
}

// ==========================================
// UPDATE SUMMARY CARDS
// ==========================================

function updateSummary(inflation, gdp) {

  const latestInflation = inflation[inflation.length - 1];
  const latestGDP = gdp[gdp.length - 1];

  document.getElementById("baseValue").textContent =
    currencySelect.value;

  document.getElementById("inflationValue").textContent =
    latestInflation
      ? `${latestInflation.value.toFixed(2)}%`
      : "N/A";

  document.getElementById("gdpValue").textContent =
    latestGDP
      ? `${latestGDP.value.toFixed(2)}%`
      : "N/A";

  document.getElementById("inflationYear").textContent =
    latestInflation
      ? `Latest available: ${latestInflation.year}`
      : "No available data";

  document.getElementById("gdpYear").textContent =
    latestGDP
      ? `Latest available: ${latestGDP.year}`
      : "No available data";
}

// ==========================================
// MAIN DASHBOARD FUNCTION
// ==========================================

async function loadDashboard() {

  const baseCurrency = currencySelect.value;
  const country = countrySelect.value;
  const years = periodSelect.value;

  const { start, end } = getDateRange(years);

  loadingMessage.style.display = "block";
  loadingMessage.textContent = "Loading financial data...";

  errorMessage.style.display = "none";
  refreshBtn.disabled = true;

  destroyCharts();

  try {

    // Frankfurter URL
    const targetCurrencies = ["PHP", "USD", "EUR", "JPY"]
      .filter(currency => currency !== baseCurrency)
      .join(",");

    const exchangeURL =
      `${FRANKFURTER_API}/${start}..${end}` +
      `?base=${baseCurrency}&symbols=${targetCurrencies}`;

    // World Bank indicators
    const inflationIndicator = "FP.CPI.TOTL.ZG";
    const gdpIndicator = "NY.GDP.MKTP.KD.ZG";

    // Fetch all API requests together
    const [exchangeData, inflationData, gdpData] =
      await Promise.all([

        fetchData(exchangeURL),

        getWorldBankData(
          country,
          inflationIndicator
        ),

        getWorldBankData(
          country,
          gdpIndicator
        )

      ]);

    // Draw all charts
    drawExchangeChart(exchangeData, baseCurrency);

    drawInflationChart(inflationData);

    drawGDPChart(gdpData);

    // Update summary cards
    updateSummary(inflationData, gdpData);

    loadingMessage.textContent =
      "Data successfully loaded from both public APIs.";

    loadingMessage.style.display = "block";

  } catch (error) {

    console.error("CURRENCY PULSE ERROR:", error);

    errorMessage.textContent =
      "Unable to load dashboard data. Please check your internet connection and try again.";

    errorMessage.style.display = "block";

    loadingMessage.style.display = "none";

  } finally {

    refreshBtn.disabled = false;

  }
}

// ==========================================
// INTERACTIVITY
// ==========================================

currencySelect.addEventListener(
  "change",
  loadDashboard
);

countrySelect.addEventListener(
  "change",
  loadDashboard
);

periodSelect.addEventListener(
  "change",
  loadDashboard
);

refreshBtn.addEventListener(
  "click",
  loadDashboard
);

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

loadDashboard();
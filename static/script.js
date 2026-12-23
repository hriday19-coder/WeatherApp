const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const unitC = document.getElementById("unit-c");
const unitF = document.getElementById("unit-f");
const errorBox = document.getElementById("error-box");
const errorText = document.getElementById("error-text");
const emptyState = document.getElementById("empty-state");
const loadingState = document.getElementById("loading-state");
const weatherResult = document.getElementById("weather-result");

// Simple app state
let currentUnit = "C";
let lastWeather = null;

// Clean custom SVG icons for each OpenWeatherMap condition
const ICONS = {
  sun: `<svg viewBox="0 0 96 96" fill="none">
    <circle cx="48" cy="48" r="19" fill="#FBBF24"/>
    <g stroke="#FBBF24" stroke-width="4" stroke-linecap="round">
      <path d="M48 14v8M48 74v8M14 48h8M74 48h8M24 24l5.7 5.7M66.3 66.3 72 72M72 24l-5.7 5.7M29.7 66.3 24 72"/>
    </g>
  </svg>`,

  moon: `<svg viewBox="0 0 96 96" fill="none">
    <path d="M62 20a28 28 0 1 0 16 49.5A24 24 0 0 1 62 20Z" fill="#E2ECFF"/>
    <circle cx="68" cy="28" r="2.6" fill="#FDE68A"/>
    <circle cx="76" cy="40" r="1.8" fill="#E2ECFF"/>
    <circle cx="56" cy="18" r="1.6" fill="#E2ECFF"/>
  </svg>`,

  partlyCloudDay: `<svg viewBox="0 0 96 96" fill="none">
    <circle cx="37" cy="36" r="16" fill="#FBBF24"/>
    <g stroke="#FBBF24" stroke-width="3.2" stroke-linecap="round">
      <path d="M37 11v5M12 36h5M19.3 18.3l3.5 3.5M54.7 18.3l-3.5 3.5"/>
    </g>
    <path d="M32 68h38a13 13 0 0 0 1.4-25.9A17 17 0 0 0 39 44.5a12 12 0 0 0-7 23.5Z" fill="#FFFFFF" fill-opacity="0.95"/>
  </svg>`,

  partlyCloudNight: `<svg viewBox="0 0 96 96" fill="none">
    <path d="M44 16a18 18 0 1 0 11 31.8A15.5 15.5 0 0 1 44 16Z" fill="#DCE8FF"/>
    <path d="M30 69h39a13 13 0 0 0 1.4-25.9A17 17 0 0 0 38 45.5a12 12 0 0 0-8 23.5Z" fill="#E8F0F8" fill-opacity="0.94"/>
  </svg>`,

  cloud: `<svg viewBox="0 0 96 96" fill="none">
    <path d="M24 62h44a14 14 0 0 0 1.8-27.9A18.5 18.5 0 0 0 34 36.2a13.5 13.5 0 0 0-10 25.8Z" fill="#E2ECF5" fill-opacity="0.88"/>
    <path d="M18 70h42a11.5 11.5 0 0 0 1.2-22.9A15 15 0 0 0 32.5 49a10.5 10.5 0 0 0-14.5 21Z" fill="#FFFFFF" fill-opacity="0.95"/>
  </svg>`,

  rain: `<svg viewBox="0 0 96 96" fill="none">
    <path d="M24 56h44a13 13 0 0 0 1.4-25.9A17.5 17.5 0 0 0 35 32.5a12 12 0 0 0-11 23.5Z" fill="#E8F1FA" fill-opacity="0.95"/>
    <g stroke="#7DD3FC" stroke-width="3.6" stroke-linecap="round">
      <path d="M33 65l-4 12"/>
      <path d="M48 65l-4 12"/>
      <path d="M63 65l-4 12"/>
    </g>
  </svg>`,

  storm: `<svg viewBox="0 0 96 96" fill="none">
    <path d="M24 55h44a13 13 0 0 0 1.4-25.9A17.5 17.5 0 0 0 35 31.5a12 12 0 0 0-11 23.5Z" fill="#CBD5E1"/>
    <path d="M51 54 39 70h10l-4 14 15-19H50l1-11Z" fill="#FACC15"/>
  </svg>`,

  snow: `<svg viewBox="0 0 96 96" fill="none">
    <path d="M24 55h44a13 13 0 0 0 1.4-25.9A17.5 17.5 0 0 0 35 31.5a12 12 0 0 0-11 23.5Z" fill="#FFFFFF" fill-opacity="0.95"/>
    <g fill="#E0F2FE">
      <circle cx="33" cy="67" r="3.4"/>
      <circle cx="48" cy="73" r="3.4"/>
      <circle cx="63" cy="67" r="3.4"/>
      <circle cx="40" cy="80" r="2.4"/>
      <circle cx="56" cy="80" r="2.4"/>
    </g>
  </svg>`,

  mist: `<svg viewBox="0 0 96 96" fill="none">
    <g stroke="#F1F5F9" stroke-width="4.5" stroke-linecap="round">
      <path d="M22 36h52" opacity="0.9"/>
      <path d="M16 50h64" opacity="0.75"/>
      <path d="M26 64h44" opacity="0.6"/>
    </g>
  </svg>`,
};

// Choose theme + icon from OpenWeatherMap condition and day/night icon code
function getVisuals(data) {
  const main = (data.condition || "").toLowerCase();
  const isNight = (data.icon || "").endsWith("n");

  if (main === "thunderstorm") {
    return { theme: "storm", icon: ICONS.storm };
  }
  if (main === "drizzle" || main === "rain") {
    return { theme: "rain", icon: ICONS.rain };
  }
  if (main === "snow") {
    return { theme: "snow", icon: ICONS.snow };
  }
  if (main === "clear") {
    return isNight
      ? { theme: "clear-night", icon: ICONS.moon }
      : { theme: "clear-day", icon: ICONS.sun };
  }
  if (main === "clouds") {
    const iconCode = data.icon || "";
    const partly = iconCode.startsWith("02") || iconCode.startsWith("03");
    if (partly) {
      return {
        theme: isNight ? "clear-night" : "clouds",
        icon: isNight ? ICONS.partlyCloudNight : ICONS.partlyCloudDay,
      };
    }
    return { theme: "clouds", icon: ICONS.cloud };
  }
  // Mist, Smoke, Haze, Dust, Fog, etc.
  return { theme: "mist", icon: ICONS.mist };
}

function formatTemp(celsius) {
  const value = currentUnit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°`;
}

function formatWind(metersPerSec) {
  if (currentUnit === "F") {
    return `${(metersPerSec * 2.237).toFixed(1)} mph`;
  }
  return `${metersPerSec.toFixed(1)} m/s`;
}

function formatVisibility(meters) {
  if (meters == null) return "—";
  if (currentUnit === "F") {
    return `${(meters / 1609.34).toFixed(1)} mi`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatCityClock(unixSeconds, offsetSeconds) {
  const date = new Date((unixSeconds + offsetSeconds) * 1000);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function formatLocalDate(offsetSeconds) {
  const nowUtc = Math.floor(Date.now() / 1000);
  const date = new Date((nowUtc + offsetSeconds) * 1000);
  const day = date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
  return `${day} · ${time}`;
}

function showError(message) {
  errorText.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
  errorText.textContent = "";
}

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  searchBtn.classList.toggle("loading", isLoading);
  if (isLoading) {
    emptyState.hidden = true;
    weatherResult.hidden = true;
    loadingState.hidden = false;
  } else {
    loadingState.hidden = true;
  }
}

function renderWeather(data) {
  lastWeather = data;
  const { theme, icon } = getVisuals(data);

  document.body.dataset.theme = theme;
  document.getElementById("city-name").textContent = `${data.city}, ${data.country}`;
  document.getElementById("local-time").textContent = formatLocalDate(data.timezone || 0);
  document.getElementById("hi-lo").textContent = `H: ${formatTemp(data.temp_max)} · L: ${formatTemp(data.temp_min)}`;

  document.getElementById("weather-icon").innerHTML = icon;
  document.getElementById("temp-value").textContent = formatTemp(data.temp);
  document.getElementById("weather-desc").textContent = data.description;

  document.getElementById("feels-like").textContent = formatTemp(data.feels_like);
  document.getElementById("humidity").textContent = `${data.humidity}%`;
  document.getElementById("wind").textContent = formatWind(data.wind);
  document.getElementById("visibility").textContent = formatVisibility(data.visibility);

  document.getElementById("pressure").textContent = `Pressure ${data.pressure} hPa`;

  const sunEl = document.getElementById("sun-times");
  if (data.sunrise && data.sunset) {
    const rise = formatCityClock(data.sunrise, data.timezone || 0);
    const set = formatCityClock(data.sunset, data.timezone || 0);
    sunEl.textContent = `Sunrise ${rise} · Sunset ${set}`;
  } else {
    sunEl.textContent = "";
  }

  emptyState.hidden = true;
  weatherResult.hidden = false;
}

async function fetchWeather(city) {
  const query = city.trim();
  if (!query) {
    showError("Please enter a city name.");
    return;
  }

  clearError();
  setLoading(true);

  try {
    const res = await fetch(`/weather?city=${encodeURIComponent(query)}`);
    const data = await res.json();

    if (!res.ok) {
      showError(data.detail || "Could not load weather for that city.");
      if (lastWeather) {
        weatherResult.hidden = false;
      } else {
        emptyState.hidden = false;
      }
      return;
    }

    renderWeather(data);
  } catch {
    showError("Could not reach the server. Please try again.");
    if (lastWeather) {
      weatherResult.hidden = false;
    } else {
      emptyState.hidden = false;
    }
  } finally {
    setLoading(false);
  }
}

// Form submission
form.addEventListener("submit", (e) => {
  e.preventDefault();
  fetchWeather(cityInput.value);
});

// Quick city buttons
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const city = chip.dataset.city;
    cityInput.value = city;
    fetchWeather(city);
  });
});

// °C / °F toggle
function setUnit(unit) {
  if (currentUnit === unit) return;
  currentUnit = unit;
  unitC.classList.toggle("active", unit === "C");
  unitF.classList.toggle("active", unit === "F");
  unitC.setAttribute("aria-pressed", String(unit === "C"));
  unitF.setAttribute("aria-pressed", String(unit === "F"));
  if (lastWeather) {
    renderWeather(lastWeather);
  }
}

unitC.addEventListener("click", () => setUnit("C"));
unitF.addEventListener("click", () => setUnit("F"));

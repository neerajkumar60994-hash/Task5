import { fetchWeather, OPENWEATHERMAP_API_KEY, OPENWEATHERMAP_ICON_URL } from "./api.js";
import { escapeHtml, readStorage, setStatus, writeStorage } from "./utils.js";

const storageKey = "api-lab-last-city";

function renderPlaceholder(output, message) {
  if (!output) return;
  output.innerHTML = `<p class="result-placeholder">${escapeHtml(message)}</p>`;
}

function renderWeather(output, data) {
  const icon = data.weather?.[0]?.icon || "01d";
  const condition = data.weather?.[0]?.main || "Weather conditions";
  const description = data.weather?.[0]?.description || "Weather conditions";
  const city = data.name
    ? `${data.name}${data.sys?.country ? `, ${data.sys.country}` : ""}`
    : "Unknown city";
  const temp = Math.round(data.main?.temp ?? 0);
  const humidity = data.main?.humidity ?? "--";
  const wind = data.wind?.speed ?? "--";

  output.innerHTML = `
    <div class="weather-header">
      <div>
        <p class="weather-city">${escapeHtml(city)}</p>
        <p class="weather-description">${escapeHtml(description)}</p>
      </div>
      <img
        class="weather-icon"
        src="${OPENWEATHERMAP_ICON_URL}/${icon}@2x.png"
        alt="${escapeHtml(description)}"
        loading="lazy"
        decoding="async">
    </div>
    <div class="weather-stats">
      <article class="weather-stat">
        <span>Condition</span>
        <strong>${escapeHtml(condition)}</strong>
      </article>
      <article class="weather-stat">
        <span>Temperature</span>
        <strong>${temp}&deg;C</strong>
      </article>
      <article class="weather-stat">
        <span>Humidity</span>
        <strong>${humidity}%</strong>
      </article>
      <article class="weather-stat">
        <span>Wind speed</span>
        <strong>${wind} m/s</strong>
      </article>
    </div>
  `;
}

export function initWeatherApp() {
  const form = document.querySelector("[data-weather-form]");
  const input = document.querySelector("[data-weather-input]");
  const submitButton = document.querySelector("[data-weather-submit]");
  const status = document.querySelector("[data-weather-status]");
  const output = document.querySelector("[data-weather-result]");

  if (!form || !input || !submitButton || !status || !output) return;

  async function searchWeather(city, fromStorage = false) {
    const trimmed = city.trim();
    if (!trimmed) {
      setStatus(status, "Enter a city name first.", true);
      return;
    }

    if (!OPENWEATHERMAP_API_KEY) {
      setStatus(status, "OpenWeatherMap API key is missing.", true);
      renderPlaceholder(output, "Weather search is unavailable until the API key is configured.");
      return;
    }

    submitButton.disabled = true;
    input.disabled = true;
    setStatus(status, `Loading weather for ${trimmed}...`);
    renderPlaceholder(output, "Fetching the latest weather report...");

    try {
      const data = await fetchWeather(trimmed);
      writeStorage(storageKey, trimmed);
      input.value = trimmed;
      renderWeather(output, data);
      setStatus(status, `Showing weather for ${data.name || trimmed}.`);
    } catch (error) {
      setStatus(status, error instanceof Error ? error.message : "Failed to load weather data.", true);
      renderPlaceholder(output, "Unable to load weather data right now.");
    } finally {
      submitButton.disabled = false;
      input.disabled = false;
      if (fromStorage) {
        input.value = trimmed;
      }
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    searchWeather(input.value);
  });

  const storedCity = readStorage(storageKey, "");
  if (storedCity) {
    input.value = storedCity;
    void searchWeather(storedCity, true);
  }
}

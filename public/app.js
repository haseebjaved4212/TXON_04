/**
 * TXON Full Stack Development Internship — Level-01, Task 04
 * Client-Side Weather Search Application (`public/app.js`)
 *
 * Uses modern ES6+ Async/Await and the Fetch API to query the Express
 * proxy endpoint (`/api/weather?city=...`) and render results into the
 * Swiss Minimalist Editorial UI.
 */

document.addEventListener('DOMContentLoaded', () => {
  // -------------------------------------------------------------------------
  // DOM Element References
  // -------------------------------------------------------------------------
  const weatherForm = document.getElementById('weather-form');
  const cityInput = document.getElementById('city-input');
  const searchBtn = document.getElementById('search-btn');
  const quickChips = document.querySelectorAll('.quick-chip');

  const statusPill = document.getElementById('api-status-pill');
  const statusText = document.getElementById('api-status-text');

  const loadingIndicator = document.getElementById('loading-indicator');
  const errorBox = document.getElementById('error-box');
  const errorCode = document.getElementById('error-code');
  const errorMessage = document.getElementById('error-message');

  const weatherDisplay = document.getElementById('weather-display');
  const weatherCity = document.getElementById('weather-city');
  const weatherCountry = document.getElementById('weather-country');
  const weatherUpdated = document.getElementById('weather-updated');
  const weatherTemp = document.getElementById('weather-temp');
  const weatherIcon = document.getElementById('weather-icon');
  const weatherDescription = document.getElementById('weather-description');

  const metricFeelsLike = document.getElementById('metric-feels-like');
  const metricHumidity = document.getElementById('metric-humidity');
  const metricWind = document.getElementById('metric-wind');
  const metricPressure = document.getElementById('metric-pressure');
  const metricVisibility = document.getElementById('metric-visibility');
  const metricRange = document.getElementById('metric-range');

  // -------------------------------------------------------------------------
  // Minimalist Black-and-White Editorial SVG Weather Icons
  // Mapped to OpenWeatherMap condition icon codes (01d - 50n)
  // -------------------------------------------------------------------------
  const WEATHER_ICONS = {
    sun: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="24" cy="24" r="9"/>
        <path d="M24 5v4M24 39v4M5 24h4M39 24h4M10.56 10.56l2.83 2.83M34.61 34.61l2.83 2.83M37.44 10.56l-2.83 2.83M13.39 34.61l-2.83 2.83"/>
      </svg>`,
    moon: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M35.5 29.8A13.5 13.5 0 0 1 18.2 12.5a13.5 13.5 0 1 0 17.3 17.3Z"/>
      </svg>`,
    partlyCloudy: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 17a6 6 0 1 1 8.48 5.47"/>
        <path d="M18 7v2.5M9.5 15.5H7M12 10.5l1.8 1.8M24 10.5l-1.8 1.8"/>
        <path d="M14 36h21a7 7 0 0 0 .9-13.94A9.5 9.5 0 0 0 17.5 20a7.5 7.5 0 0 0-3.5 16Z"/>
      </svg>`,
    cloud: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M13 36h22a8 8 0 0 0 1.05-15.93A10.5 10.5 0 0 0 15.8 18 8.5 8.5 0 0 0 13 36Z"/>
      </svg>`,
    rain: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M13 30h22a7.5 7.5 0 0 0 .9-14.95A10 10 0 0 0 16.4 13 8 8 0 0 0 13 30Z"/>
        <path d="M17 35l-2 6M24 35l-2 6M31 35l-2 6"/>
      </svg>`,
    storm: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M13 29h22a7.5 7.5 0 0 0 .9-14.95A10 10 0 0 0 16.4 12 8 8 0 0 0 13 29Z"/>
        <path d="M25.5 29l-4.5 7h5.5l-3.5 7"/>
      </svg>`,
    snow: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M13 29h22a7.5 7.5 0 0 0 .9-14.95A10 10 0 0 0 16.4 12 8 8 0 0 0 13 29Z"/>
        <path d="M17 35v6M14.4 36.5l5.2 3M19.6 36.5l-5.2 3"/>
        <path d="M30 35v6M27.4 36.5l5.2 3M32.6 36.5l-5.2 3"/>
      </svg>`,
    mist: `
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 18h32M12 24h24M6 30h36M14 36h20"/>
      </svg>`,
  };

  /**
   * Maps an OpenWeatherMap icon string (e.g., "01d", "10n") to an editorial SVG.
   * @param {string} iconCode
   * @returns {string}
   */
  function getEditorialWeatherIcon(iconCode = '') {
    const code = iconCode.slice(0, 2);
    const isNight = iconCode.endsWith('n');

    switch (code) {
      case '01':
        return isNight ? WEATHER_ICONS.moon : WEATHER_ICONS.sun;
      case '02':
        return WEATHER_ICONS.partlyCloudy;
      case '03':
      case '04':
        return WEATHER_ICONS.cloud;
      case '09':
      case '10':
        return WEATHER_ICONS.rain;
      case '11':
        return WEATHER_ICONS.storm;
      case '13':
        return WEATHER_ICONS.snow;
      case '50':
        return WEATHER_ICONS.mist;
      default:
        return WEATHER_ICONS.cloud;
    }
  }

  /**
   * Formats a Unix timestamp + city UTC offset (seconds) into a readable local clock.
   * @param {number} dtSeconds
   * @param {number} timezoneOffsetSeconds
   * @returns {string}
   */
  function formatLocalObservationTime(dtSeconds, timezoneOffsetSeconds = 0) {
    if (!dtSeconds) return 'LIVE';

    const localMs = (dtSeconds + timezoneOffsetSeconds) * 1000;
    const date = new Date(localMs);

    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');

    const offsetHours = timezoneOffsetSeconds / 3600;
    const sign = offsetHours >= 0 ? '+' : '';
    const offsetFormatted = Number.isInteger(offsetHours)
      ? `UTC${sign}${offsetHours}`
      : `UTC${sign}${offsetHours.toFixed(1)}`;

    return `${hours}:${minutes} (${offsetFormatted})`;
  }

  // -------------------------------------------------------------------------
  // UI State Helpers
  // -------------------------------------------------------------------------
  function setLoadingState(isLoading) {
    loadingIndicator.hidden = !isLoading;
    searchBtn.disabled = isLoading;
    searchBtn.textContent = isLoading ? 'SEARCHING...' : 'GET WEATHER →';

    if (isLoading) {
      errorBox.hidden = true;
      weatherDisplay.hidden = true;
    }
  }

  function showError(codeText, messageText) {
    weatherDisplay.hidden = true;
    loadingIndicator.hidden = true;
    errorCode.textContent = codeText;
    errorMessage.textContent = messageText;
    errorBox.hidden = false;
  }

  function renderWeatherData(data) {
    errorBox.hidden = true;
    loadingIndicator.hidden = true;

    weatherCity.textContent = (data.city || 'UNKNOWN').toUpperCase();
    weatherCountry.textContent = data.country ? data.country.toUpperCase() : '--';
    weatherCountry.hidden = !data.country;

    weatherUpdated.textContent = formatLocalObservationTime(data.dt, data.timezone);
    weatherTemp.textContent = `${data.temp}°`;
    weatherDescription.textContent = (data.description || 'Unknown').toUpperCase();
    weatherIcon.innerHTML = getEditorialWeatherIcon(data.icon);

    // Populate 6-cell modular tabular grid
    metricFeelsLike.textContent =
      data.feels_like !== null && data.feels_like !== undefined
        ? `${data.feels_like}°C`
        : '--';

    metricHumidity.textContent =
      data.humidity !== null && data.humidity !== undefined
        ? `${data.humidity}%`
        : '--';

    metricWind.textContent =
      data.wind !== null && data.wind !== undefined
        ? `${data.wind} m/s`
        : '--';

    metricPressure.textContent =
      data.pressure !== null && data.pressure !== undefined
        ? `${data.pressure} hPa`
        : '--';

    metricVisibility.textContent =
      data.visibility !== null && data.visibility !== undefined
        ? `${data.visibility} km`
        : '--';

    metricRange.textContent =
      data.temp_min !== undefined && data.temp_max !== undefined
        ? `${data.temp_min}° / ${data.temp_max}°`
        : '--';

    weatherDisplay.hidden = false;
  }

  // -------------------------------------------------------------------------
  // API Requests
  // -------------------------------------------------------------------------
  async function checkBackendHealth() {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) {
        throw new Error('Health check failed');
      }
      statusPill.classList.remove('is-offline', 'is-warning');
      statusText.textContent = 'API: Connected';
    } catch {
      statusPill.classList.add('is-offline');
      statusText.textContent = 'API: Offline';
    }
  }

  async function fetchWeatherForCity(rawCity) {
    const city = rawCity.trim();

    if (!city) {
      showError('INPUT 400', 'CITY REQUIRED: Please enter a city name before searching.');
      cityInput.focus();
      return;
    }

    setLoadingState(true);

    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      const data = await response.json().catch(() => ({}));

      if (response.status === 404) {
        showError(
          'HTTP 404',
          'CITY NOT FOUND: Please check the spelling and try again.'
        );
        return;
      }

      if (!response.ok) {
        const msg =
          data.error || 'Failed to fetch weather data. Please try again later.';
        showError(`HTTP ${response.status}`, msg.toUpperCase());
        return;
      }

      renderWeatherData(data);
    } catch (error) {
      console.error('Weather fetch failed:', error);
      showError(
        'NETWORK ERROR',
        'CONNECTION FAILED: Unable to reach the Express weather server.'
      );
    } finally {
      setLoadingState(false);
    }
  }

  // -------------------------------------------------------------------------
  // Event Listeners
  // -------------------------------------------------------------------------
  weatherForm.addEventListener('submit', (event) => {
    event.preventDefault();
    fetchWeatherForCity(cityInput.value);
  });

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const city = chip.dataset.city || '';
      cityInput.value = city;
      fetchWeatherForCity(city);
    });
  });

  // Verify backend availability on initial load
  checkBackendHealth();
});

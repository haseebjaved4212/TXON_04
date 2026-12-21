/**
 * TXON Full Stack Development Internship — Level-01, Task 04
 * Public API Weather Search & Express App ("TXON_task-04")
 *
 * Express.js server that serves the Swiss Minimalist frontend from `public/`
 * and provides a secure proxy endpoint (`/api/weather`) to query the
 * OpenWeatherMap Current Weather Data API without exposing the API key.
 */

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Trust reverse proxy headers when deployed behind Render, Vercel, or Nginx
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// Core Middleware
// ---------------------------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(
  express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
    },
  })
);

// Rate limiting on API routes to protect the upstream OpenWeatherMap quota
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many weather requests. Please wait a few minutes and try again.',
  },
});

app.use('/api', apiLimiter);

// ---------------------------------------------------------------------------
// Health & Configuration Status Endpoint
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const isConfigured = Boolean(
    apiKey && apiKey.trim() !== '' && apiKey.trim() !== 'your_api_key_here'
  );

  res.status(200).json({
    status: 'ok',
    service: 'TXON_task-04',
    apiConfigured: isConfigured,
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// Secure Weather Proxy Route: GET /api/weather?city=:cityName
// ---------------------------------------------------------------------------
app.get('/api/weather', async (req, res) => {
  const rawCity = req.query.city;
  const city = typeof rawCity === 'string' ? rawCity.trim() : '';

  if (!city) {
    return res.status(400).json({ error: 'City name is required' });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey.trim() === 'your_api_key_here') {
    console.error('[Weather API] Missing or placeholder OPENWEATHER_API_KEY in .env');
    return res.status(500).json({ error: 'Failed to fetch weather data' });
  }

  try {
    // Request metric units directly from OpenWeatherMap using server-side key
    const requestUrl = `${OPENWEATHER_BASE_URL}?q=${encodeURIComponent(
      city
    )}&units=metric&appid=${apiKey}`;

    const response = await axios.get(requestUrl, {
      timeout: 8000,
    });

    const data = response.data;
    const primaryWeather = Array.isArray(data.weather) && data.weather.length > 0
      ? data.weather[0]
      : {};

    // Transform upstream response into a clean, predictable payload for the UI
    const payload = {
      city: data.name,
      country: data.sys?.country || '',
      temp: Math.round(data.main?.temp),
      tempExact: Number((data.main?.temp ?? 0).toFixed(1)),
      feels_like: Math.round(data.main?.feels_like),
      temp_min: Math.round(data.main?.temp_min),
      temp_max: Math.round(data.main?.temp_max),
      description: primaryWeather.description || 'Unknown',
      condition: primaryWeather.main || 'Unknown',
      icon: primaryWeather.icon || '01d',
      humidity: data.main?.humidity ?? null,
      pressure: data.main?.pressure ?? null,
      wind: typeof data.wind?.speed === 'number'
        ? Number(data.wind.speed.toFixed(1))
        : null,
      wind_deg: data.wind?.deg ?? null,
      visibility: typeof data.visibility === 'number'
        ? Number((data.visibility / 1000).toFixed(1))
        : null,
      clouds: data.clouds?.all ?? null,
      coord: data.coord || null,
      timezone: data.timezone ?? 0,
      dt: data.dt ?? Math.floor(Date.now() / 1000),
    };

    return res.status(200).json(payload);
  } catch (error) {
    // OpenWeatherMap returns 404 when the requested city cannot be resolved
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ error: 'City Not Found' });
    }

    // Log status/message safely without exposing the full URL containing appid
    const statusCode = error.response?.status || 'NETWORK_ERROR';
    console.error(`[Weather API] Upstream request failed (${statusCode}): ${error.message}`);

    return res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

// ---------------------------------------------------------------------------
// SPA / Index Fallback Route
// ---------------------------------------------------------------------------
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start HTTP server only when executed directly (allows Vercel to import `app`)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`TXON_task-04 Weather Server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;

![TXON_task-04 — Weather Info Viewer Banner](./assets/banner.jpg)

# TXON_task-04 — Weather Info Viewer

Full-Stack Weather Search Web Application built for the **TXON Full Stack Development Internship (Level-01, Task 04: Public API Weather Search & Express App)**.

Designed with a **Swiss Minimalist / Editorial** aesthetic (`Space Grotesk` + `DM Sans`, high-contrast `#111111` / `#F8F9FA` / `#0052FF` palette, 1px crisp tabular grid lines, and minimalist SVG line-art weather icons).

## Tech Stack

- **Backend:** Node.js, Express.js, `dotenv`, `cors`, `axios`, `express-rate-limit`
- **Frontend:** Vanilla HTML5, CSS3, Modern JavaScript (`Async/Await`, Fetch API)
- **External API:** OpenWeatherMap Current Weather Data API (`/data/2.5/weather`)

## Project Structure

```text
TXON_task-04/
├── assets/
│   └── banner.jpg      # README showcase banner
├── public/
│   ├── favicon.jpg     # App favicon
│   ├── index.html      # Semantic HTML5 Swiss Editorial structure
│   ├── style.css       # Swiss Minimalist design system & responsive grid
│   └── app.js          # Fetch API client, state handling & SVG icon mapper
├── .env                # Local environment variables (git-ignored)
├── .env.example        # Environment variable template
├── .gitignore          # Standard Node/env ignores
├── package.json        # Dependencies and scripts
├── server.js           # Express server + secure /api/weather proxy route
└── vercel.json         # Vercel serverless deployment configuration
```

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure your OpenWeatherMap API key:**
   Open `.env` and replace `your_api_key_here` with your key from [OpenWeatherMap](https://openweathermap.org/api):
   ```env
   OPENWEATHER_API_KEY=your_actual_openweathermap_api_key
   PORT=3000
   ```

3. **Run the server:**
   ```bash
   npm start
   ```
   For development with auto-reload (Node 18+):
   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` in your browser.

## API Endpoints

- `GET /api/health` — Returns server status and whether `OPENWEATHER_API_KEY` is configured.
- `GET /api/weather?city=:cityName` — Secure server-side proxy to OpenWeatherMap.
  - `200 OK`: Clean JSON (`city`, `country`, `temp`, `feels_like`, `temp_min`, `temp_max`, `description`, `icon`, `humidity`, `pressure`, `wind`, `visibility`, `dt`, `timezone`).
  - `400 Bad Request`: Missing `city` query parameter.
  - `404 Not Found`: `{ "error": "City Not Found" }`.
  - `500 Internal Server Error`: `{ "error": "Failed to fetch weather data" }`.

## Deployment

### Render
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variable:** Add `OPENWEATHER_API_KEY` in the Render dashboard.

### Vercel
- Included `vercel.json` routes all requests to `server.js`.
- Add `OPENWEATHER_API_KEY` in your Vercel project's Environment Variables.

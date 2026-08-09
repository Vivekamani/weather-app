import { useState } from "react";
import "./App.css";

const weatherCodes = {
  0: { text: "Clear sky", icon: "☀️" },
  1: { text: "Mainly clear", icon: "🌤️" },
  2: { text: "Partly cloudy", icon: "⛅" },
  3: { text: "Overcast", icon: "☁️" },
  45: { text: "Foggy", icon: "🌫️" },
  48: { text: "Rime fog", icon: "🌫️" },
  51: { text: "Light drizzle", icon: "🌦️" },
  53: { text: "Drizzle", icon: "🌦️" },
  55: { text: "Heavy drizzle", icon: "🌧️" },
  61: { text: "Light rain", icon: "🌦️" },
  63: { text: "Rain", icon: "🌧️" },
  65: { text: "Heavy rain", icon: "🌧️" },
  71: { text: "Light snow", icon: "🌨️" },
  73: { text: "Snow", icon: "❄️" },
  75: { text: "Heavy snow", icon: "❄️" },
  80: { text: "Rain showers", icon: "🌦️" },
  81: { text: "Rain showers", icon: "🌧️" },
  82: { text: "Heavy showers", icon: "⛈️" },
  95: { text: "Thunderstorm", icon: "⛈️" },
  96: { text: "Thunderstorm with hail", icon: "⛈️" },
  99: { text: "Thunderstorm with heavy hail", icon: "⛈️" },
};

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Find city coordinates
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("Unable to find location.");
      }

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please try another city.");
      }

      const place = geoData.results[0];

      // Get weather
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`
      );

      if (!weatherResponse.ok) {
        throw new Error("Unable to get weather data.");
      }

      const data = await weatherResponse.json();

      setLocation(place);
      setWeather(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setWeather(null);
      setLocation(null);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherInfo = (code) => {
    return weatherCodes[code] || {
      text: "Unknown weather",
      icon: "🌤️",
    };
  };

  const formatDay = (dateString) => {
    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {
      weekday: "short",
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="app">
      <div className="background-glow glow-one"></div>
      <div className="background-glow glow-two"></div>

      <main className="container">
        <header className="header">
          <div className="brand">
            <div className="brand-icon">☁️</div>
            <div>
              <h1>SkyCast</h1>
              <p>Simple weather, anywhere.</p>
            </div>
          </div>
        </header>

        <section className="search-section">
          <form onSubmit={searchWeather} className="search-form">
            <div className="search-box">
              <span>🔍</span>

              <input
                type="text"
                placeholder="Search city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          {error && <div className="error">⚠️ {error}</div>}
        </section>

        {!weather && !loading && !error && (
          <section className="welcome-card">
            <div className="welcome-icon">🌤️</div>
            <h2>Check the weather anywhere</h2>
            <p>
              Search for a city above to see current weather and a 7-day
              forecast.
            </p>
          </section>
        )}

        {loading && (
          <section className="loading-card">
            <div className="loader"></div>
            <p>Getting weather information...</p>
          </section>
        )}

        {weather && location && (
          <>
            <section className="current-weather">
              <div className="location-info">
                <p className="small-label">CURRENT WEATHER</p>

                <h2>
                  {location.name}
                  {location.country_code && (
                    <span> · {location.country_code}</span>
                  )}
                </h2>

                <p className="region">
                  {location.admin1 || location.country || ""}
                </p>
              </div>

              <div className="weather-main">
                <div className="weather-icon">
                  {getWeatherInfo(weather.current.weather_code).icon}
                </div>

                <div className="temperature">
                  {Math.round(weather.current.temperature_2m)}
                  <span>°C</span>
                </div>

                <div className="weather-description">
                  <h3>
                    {getWeatherInfo(weather.current.weather_code).text}
                  </h3>
                  <p>
                    Feels like{" "}
                    {Math.round(weather.current.apparent_temperature)}°C
                  </p>
                </div>
              </div>

              <div className="weather-details">
                <div className="detail">
                  <span className="detail-icon">💧</span>
                  <div>
                    <small>Humidity</small>
                    <strong>
                      {weather.current.relative_humidity_2m}%
                    </strong>
                  </div>
                </div>

                <div className="detail">
                  <span className="detail-icon">💨</span>
                  <div>
                    <small>Wind</small>
                    <strong>
                      {Math.round(weather.current.wind_speed_10m)} km/h
                    </strong>
                  </div>
                </div>

                <div className="detail">
                  <span className="detail-icon">🌧️</span>
                  <div>
                    <small>Precipitation</small>
                    <strong>
                      {weather.current.precipitation} mm
                    </strong>
                  </div>
                </div>

                <div className="detail">
                  <span className="detail-icon">🌞</span>
                  <div>
                    <small>Daylight</small>
                    <strong>
                      {weather.current.is_day ? "Day" : "Night"}
                    </strong>
                  </div>
                </div>
              </div>
            </section>

            <section className="sun-card">
              <div>
                <span>🌅 Sunrise</span>
                <strong>
                  {formatTime(weather.daily.sunrise[0])}
                </strong>
              </div>

              <div className="sun-line"></div>

              <div>
                <span>🌇 Sunset</span>
                <strong>
                  {formatTime(weather.daily.sunset[0])}
                </strong>
              </div>
            </section>

            <section className="forecast-section">
              <div className="section-heading">
                <div>
                  <p className="small-label">FORECAST</p>
                  <h2>7-Day Forecast</h2>
                </div>
              </div>

              <div className="forecast-grid">
                {weather.daily.time.map((date, index) => {
                  const info = getWeatherInfo(
                    weather.daily.weather_code[index]
                  );

                  return (
                    <div className="forecast-card" key={date}>
                      <p className="forecast-day">
                        {index === 0 ? "Today" : formatDay(date)}
                      </p>

                      <div className="forecast-icon">{info.icon}</div>

                      <p className="forecast-condition">
                        {info.text}
                      </p>

                      <div className="forecast-temp">
                        <strong>
                          {Math.round(
                            weather.daily.temperature_2m_max[index]
                          )}
                          °
                        </strong>

                        <span>
                          {Math.round(
                            weather.daily.temperature_2m_min[index]
                          )}
                          °
                        </span>
                      </div>

                      <div className="rain-chance">
                        💧{" "}
                        {weather.daily.precipitation_probability_max[index] ??
                          0}
                        %
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        <footer>
          <p>
            Weather data by{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
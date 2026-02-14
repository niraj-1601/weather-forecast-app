const API_KEY = "e8aa3423e39dc8fc5c26a744e86dcc04";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const result = document.getElementById("result");
const forecastDiv = document.getElementById("forecast");
const alertBox = document.getElementById("alert");

/* ---------- Helpers ---------- */

function showAlert(msg) {
  alertBox.textContent = msg;
}

function clearAlert() {
  alertBox.textContent = "";
}

/* ---------- Current Weather ---------- */

async function getWeather(city) {
  clearAlert();
  result.innerHTML = "";
  forecastDiv.innerHTML = "";

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.cod !== 200) {
      showAlert("Invalid city name");
      return;
    }

    displayWeather(data);
    getForecast(city);

  } catch {
    showAlert("Something went wrong");
  }
}

function displayWeather(data) {
  result.innerHTML = `
    <h2>${data.name}</h2>
    <p>🌡 Temperature: ${data.main.temp} °C</p>
    <p>💧 Humidity: ${data.main.humidity}%</p>
    <p>💨 Wind: ${data.wind.speed} m/s</p>
    <p>☁ Weather: ${data.weather[0].description}</p>
  `;
}

/* ---------- 5-Day Forecast ---------- */

async function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;

  const res = await fetch(url);
  const data = await res.json();

  forecastDiv.innerHTML = "<h3>5-Day Forecast</h3>";

  for (let i = 0; i < data.list.length; i += 8) {
    const day = data.list[i];
    forecastDiv.innerHTML += `
      <div class="day">
        <p>${new Date(day.dt_txt).toDateString()}</p>
        <p>${day.main.temp} °C</p>
        <p>${day.weather[0].main}</p>
      </div>
    `;
  }
}

/* ---------- Events ---------- */

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    showAlert("Please enter a city");
    return;
  }
  getWeather(city);
});

locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showAlert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(async (pos) => {
    clearAlert();
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.cod !== 200) {
      showAlert("Unable to fetch location weather");
      return;
    }

    displayWeather(data);
    getForecast(data.name);
  });
});
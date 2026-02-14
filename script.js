alert("JS loaded");
const API_KEY = "e8aa3423e39dc8fc5c26a744e86dcc04";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherDiv = document.getElementById("weather");
const forecastDiv = document.getElementById("forecast");
const errorDiv = document.getElementById("error");
const recentCities = document.getElementById("recentCities");
const bg = document.getElementById("bg");

let unit = "metric";

/* ---------- Error ---------- */
function showError(msg) {
  errorDiv.textContent = msg;
}

/* ---------- Local Storage ---------- */
function saveCity(city) {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];
  if (!cities.includes(city)) cities.push(city);
  localStorage.setItem("cities", JSON.stringify(cities));
  loadCities();
}

function loadCities() {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];
  if (cities.length === 0) return;

  recentCities.classList.remove("hidden");
  recentCities.innerHTML = "<option>Select recent city</option>";

  cities.forEach(city => {
    const opt = document.createElement("option");
    opt.value = city;
    opt.textContent = city;
    recentCities.appendChild(opt);
  });
}

/* ---------- Background ---------- */
function setBackground(condition) {
  bg.classList.remove("bg-blue-100", "bg-gray-200", "bg-gray-400");

  if (condition === "Rain") bg.classList.add("bg-gray-400");
  else if (condition === "Clouds") bg.classList.add("bg-gray-200");
  else bg.classList.add("bg-blue-100");
}

/* ---------- Weather ---------- */
async function getWeather(city) {
  try {
    errorDiv.textContent = "";

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=${e8aa3423e39dc8fc5c26a744e86dcc04}`
    );

    if (!res.ok) throw new Error("Invalid city name");

    const data = await res.json();
    const temp = data.main.temp;

    weatherDiv.innerHTML = `
      <h2 class="text-xl font-bold">${data.name}</h2>
      <p class="text-lg">${temp}° ${unit === "metric" ? "C" : "F"}</p>
      <p>Humidity: ${data.main.humidity}%</p>
      <p>Wind Speed: ${data.wind.speed} m/s</p>
      <button class="mt-2 bg-gray-200 px-2 py-1 rounded"
        onclick="toggleUnit('${city}')">
        Toggle °C / °F
      </button>
    `;

    if (unit === "metric" && temp > 40) {
      showError("⚠ Extreme Temperature Alert!");
    }

    setBackground(data.weather[0].main);
    saveCity(city);
    getForecast(city);

  } catch (err) {
    showError(err.message);
  }
}

/* ---------- 5-Day Forecast ---------- */
async function getForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=${unit}&appid=${e8aa3423e39dc8fc5c26a744e86dcc04}`
  );
  const data = await res.json();

  forecastDiv.innerHTML = "";

  for (let i = 0; i < data.list.length; i += 8) {
    const item = data.list[i];

    forecastDiv.innerHTML += `
      <div class="forecast-card border p-2 rounded text-center">
        <p class="font-semibold">${item.dt_txt.split(" ")[0]}</p>
        <p>Temp: ${item.main.temp}°</p>
        <p>Wind: ${item.wind.speed}</p>
        <p>Humidity: ${item.main.humidity}%</p>
      </div>
    `;
  }
}

/* ---------- Toggle ---------- */
function toggleUnit(city) {
  unit = unit === "metric" ? "imperial" : "metric";
  getWeather(city);
}

/* ---------- Events ---------- */
searchBtn.addEventListener("click", () => {
  if (cityInput.value.trim() === "") {
    showError("Please enter a city name");
    return;
  }
  getWeather(cityInput.value.trim());
});

locationBtn.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(pos => {
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&units=${unit}&appid=${e8aa3423e39dc8fc5c26a744e86dcc04}`
    )
      .then(res => res.json())
      .then(data => getWeather(data.name));
  });
});

recentCities.addEventListener("change", e => {
  if (e.target.value !== "Select recent city") {
    getWeather(e.target.value);
  }
});

loadCities();
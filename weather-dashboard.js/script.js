const API_KEY = "66b5f7dfb961af1bf665321da90af201";

const map = L.map("map").setView([35.6892, 51.389], 5);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors",
}).addTo(map);

let marker = null;

async function searchWeather() {
  const cityInput = document.getElementById("city-input");
  const city = cityInput.value.trim();
  const errorMsg = document.getElementById("error-msg");

  if (!city) return;

  try {
    const geoRes = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`,
    );
    const geoData = await geoRes.json();

    if (!geoData || geoData.length === 0) throw new Error("City not found!");

    const { lat, lon, name, country } = geoData[0];
    const weatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`,
    );
    const weatherData = await weatherRes.json();

    updateUI(name, country, weatherData);
    updateMap(lat, lon);
    updateCityImage(name);
    errorMsg.innerText = "";
  } catch (err) {
    errorMsg.innerText = err.message;
  }
}

function updateMap(lat, lon) {
  if (marker) map.removeLayer(marker);
  map.setView([lat, lon], 10);
  marker = L.marker([lat, lon]).addTo(map);
}

function updateUI(name, country, data) {
  document.getElementById("city-name").innerText = `${name}, ${country}`;
  document.getElementById("temp").innerText = `${Math.round(data.main.temp)}°C`;
  document.getElementById("condition").innerText = data.weather[0].description;
  document.getElementById("humidity").innerText = `${data.main.humidity}%`;
  // AQI فعلاً به صورت دستی در این مرحله '-' است
  document.getElementById("aqi").innerText = "N/A";
}

async function updateCityImage(cityName) {
  const imgElement = document.getElementById("city-image");
  try {
    const slug = cityName.toLowerCase().replace(/\s+/g, "-");
    const response = await fetch(
      `https://api.teleport.org/api/urban_areas/slug:${slug}/images/`,
    );
    const data = await response.json();
    if (data.photos && data.photos.length > 0) {
      imgElement.src = data.photos[0].image.mobile;
      imgElement.style.display = "block";
    } else {
      imgElement.style.display = "none";
    }
  } catch (e) {
    imgElement.style.display = "none";
  }
}

document.getElementById("search-btn").addEventListener("click", searchWeather);
document.getElementById("city-input").addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchWeather();
});

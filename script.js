const API_KEY = 'a0cb25b83972aae3e1a22b906135e0b7';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const weatherCard = document.getElementById('weather-card');
const cityName = document.getElementById('city-name');
const temp = document.getElementById('temp');
const weatherDesc = document.getElementById('weather-desc');
const weatherIcon = document.getElementById('weather-icon');
const wind = document.getElementById('wind');
const humidity = document.getElementById('humidity');
const feelsLike = document.getElementById('feels-like');
const historyList = document.getElementById('history-list');

let searchHistory = JSON.parse(localStorage.getItem('weatherHistory')) || [];

async function getWeatherByCity(city) {
    try {
        const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=ru`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Город не найден');
        const data = await response.json();
        displayWeather(data);
        addToHistory(city);
    } catch (error) {
        alert('Ошибка: ' + error.message + '. Проверьте название города.');
        console.error(error);
    }
}

async function getWeatherByLocation(lat, lon) {
    try {
        const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ru`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Ошибка получения данных');
        const data = await response.json();
        displayWeather(data);
        addToHistory(data.name);
    } catch (error) {
        alert('Ошибка получения погоды по местоположению');
        console.error(error);
    }
}

function displayWeather(data) {
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    temp.textContent = Math.round(data.main.temp);            // HTML добавляет °C
    weatherDesc.textContent = data.weather[0].description;
    wind.textContent = data.wind.speed.toFixed(1);            // HTML добавляет "м/с"
    humidity.textContent = data.main.humidity;                // HTML добавляет "%"
    feelsLike.textContent = Math.round(data.main.feels_like); // HTML добавляет °C

    setWeatherIcon(data.weather[0].main);
    updateHistoryDisplay();
}


function setWeatherIcon(weatherCondition) {
    const iconMap = {
        'Clear': 'fas fa-sun',
        'Clouds': 'fas fa-cloud',
        'Rain': 'fas fa-cloud-rain',
        'Drizzle': 'fas fa-cloud-rain',
        'Thunderstorm': 'fas fa-bolt',
        'Snow': 'fas fa-snowflake',
        'Mist': 'fas fa-smog',
        'Fog': 'fas fa-smog',
        'Haze': 'fas fa-smog'
    };
    const iconClass = iconMap[weatherCondition] || 'fas fa-question';
    weatherIcon.className = iconClass;
}

function addToHistory(city) {
    searchHistory = searchHistory.filter(item => item.toLowerCase() !== city.toLowerCase());
    searchHistory.unshift(city);
    if (searchHistory.length > 5) searchHistory.pop();
    localStorage.setItem('weatherHistory', JSON.stringify(searchHistory));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    historyList.innerHTML = '';
    searchHistory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        li.style.cursor = 'pointer';
        li.addEventListener('click', () => getWeatherByCity(item));
        historyList.appendChild(li);
    });
}

/* Обработчики */
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) getWeatherByCity(city);
});
cityInput.addEventListener('keypress', e => { if (e.key === 'Enter') searchBtn.click(); });

locationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return alert('Геолокация не поддерживается');
    navigator.geolocation.getCurrentPosition(
        pos => getWeatherByLocation(pos.coords.latitude, pos.coords.longitude),
        () => alert('Нет доступа к геолокации')
    );
});

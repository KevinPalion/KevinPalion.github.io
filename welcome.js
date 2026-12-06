"use strict";

const timeZone = "America/New_York";
const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit",
  hour12: true, timeZoneName: "short"
});
const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone, month: "2-digit", day: "2-digit", year: "numeric"
});
const hourFormat = new Intl.DateTimeFormat("en-US", {
  timeZone, hour: "numeric", hourCycle: "h23"
});

const greeting = document.querySelector("#greeting");
const currentTime = document.querySelector("#current-time");
const currentDate = document.querySelector("#current-date");
const weather = document.querySelector("#weather");
const lastVisit = document.querySelector("#last-visit");
const nameForm = document.querySelector("#name-form");
const nameInput = document.querySelector("#visitor-name");
const nameStatus = document.querySelector("#name-status");

function readSavedValue(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveValue(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

let visitorName = readSavedValue("personalWebsite.visitorName") || "";
nameInput.value = visitorName;

// Read the previous visit before recording this page load.
const previousVisit = readSavedValue("personalWebsite.lastVisit");
saveValue("personalWebsite.lastVisit", new Date().toISOString());
if (previousVisit) {
  const previousDate = new Date(previousVisit);
  if (Number.isFinite(previousDate.getTime())) {
    lastVisit.textContent = `Your last visit was on ${dateFormat.format(previousDate)} at ${timeFormat.format(previousDate)}.`;
    lastVisit.hidden = false;
  }
}

function updateWelcome() {
  const now = new Date();
  const hour = Number(hourFormat.format(now));
  let timeOfDay = "morning";
  if (hour >= 18) {
    timeOfDay = "evening";
  } else if (hour >= 12) {
    timeOfDay = "afternoon";
  }

  const message = `Good ${timeOfDay}, ${visitorName || "visitor"}!`;
  if (greeting.textContent !== message) {
    greeting.textContent = message;
  }
  const timestamp = now.toISOString();
  currentTime.dateTime = timestamp;
  currentTime.textContent = timeFormat.format(now);
  currentDate.dateTime = timestamp;
  currentDate.textContent = dateFormat.format(now);
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const enteredName = nameInput.value.trim();
  if (!enteredName) {
    nameStatus.textContent = "Enter your name first.";
    nameInput.focus();
    return;
  }

  visitorName = enteredName;
  nameInput.value = enteredName;
  const saved = saveValue("personalWebsite.visitorName", visitorName);
  nameStatus.textContent = saved
    ? "Your name was saved."
    : "Your name is set for this visit. Browser storage is unavailable.";
  updateWelcome();
});

const weatherDescriptions = {
  0: "clear sky",
  1: "mainly clear",
  2: "partly cloudy",
  3: "overcast",
  45: "fog",
  48: "freezing fog",
  51: "light drizzle",
  53: "moderate drizzle",
  55: "heavy drizzle",
  56: "light freezing drizzle",
  57: "heavy freezing drizzle",
  61: "light rain",
  63: "moderate rain",
  65: "heavy rain",
  66: "light freezing rain",
  67: "heavy freezing rain",
  71: "light snow",
  73: "moderate snow",
  75: "heavy snow",
  77: "snow grains",
  80: "light rain showers",
  81: "moderate rain showers",
  82: "heavy rain showers",
  85: "light snow showers",
  86: "heavy snow showers",
  95: "thunderstorms",
  96: "thunderstorms with light hail",
  99: "thunderstorms with heavy hail"
};

async function fetchDetroitWeather() {
  const url = "https://api.open-meteo.com/v1/forecast"
    + "?latitude=42.3314&longitude=-83.0458"
    + "&current=weather_code,temperature_2m&temperature_unit=fahrenheit";
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
      throw new Error(`Weather request failed (${response.status})`);
    }
    const { current } = await response.json();
    if (!Number.isInteger(current?.weather_code) || !Number.isFinite(current.temperature_2m)) {
      throw new Error("Weather response is missing current conditions");
    }
    const description = weatherDescriptions[current.weather_code] ?? "unknown conditions";
    weather.textContent = `Right now in Detroit, Michigan · ${description}, ${Math.round(current.temperature_2m)} °F.`;
  } catch {
    weather.textContent = "Current weather in Detroit, Michigan is unavailable.";
  }
}

updateWelcome();
setInterval(updateWelcome, 1000);
fetchDetroitWeather();
setInterval(fetchDetroitWeather, 15 * 60 * 1000);

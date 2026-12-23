import os
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="Weather App")
URL = "https://api.openweathermap.org/data/2.5/weather"
STATIC_DIR = Path(__file__).parent / "static"

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def home():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/weather")
def weather(city: str = Query(min_length=1, max_length=80)):
    city = city.strip()
    if not city:
        raise HTTPException(400, "Please enter a city name.")

    key = os.getenv("WEATHER_API_KEY")
    if not key:
        raise HTTPException(500, "WEATHER_API_KEY is not set on the server.")

    try:
        r = httpx.get(
            URL,
            params={"q": city, "appid": key, "units": "metric"},
            timeout=10,
        )
    except httpx.HTTPError:
        raise HTTPException(502, "Could not reach the weather service.")

    if r.status_code == 401:
        raise HTTPException(502, "API key rejected. A new key may need some time to activate.")
    if r.status_code == 404:
        raise HTTPException(404, "City not found. Check the spelling.")
    if r.status_code != 200:
        raise HTTPException(502, "Weather service error. Try again later.")

    d = r.json()
    return {
        "city": d["name"],
        "country": d["sys"]["country"],
        "temp": d["main"]["temp"],
        "feels_like": d["main"]["feels_like"],
        "temp_min": d["main"]["temp_min"],
        "temp_max": d["main"]["temp_max"],
        "humidity": d["main"]["humidity"],
        "pressure": d["main"]["pressure"],
        "visibility": d.get("visibility"),
        "wind": d["wind"]["speed"],
        "condition": d["weather"][0]["main"],
        "description": d["weather"][0]["description"],
        "icon": d["weather"][0]["icon"],
        "sunrise": d["sys"].get("sunrise"),
        "sunset": d["sys"].get("sunset"),
        "timezone": d.get("timezone", 0),
    }

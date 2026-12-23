import os
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import HTMLResponse

app = FastAPI(title="Weather App")
URL = "https://api.openweathermap.org/data/2.5/weather"

PAGE = """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Weather App</title>
<style>
body{margin:0;min-height:100vh;font-family:Verdana,sans-serif;background:#cfe6f5;color:#10283d}
main{max-width:420px;margin:0 auto;padding:40px 20px}
form{display:flex;gap:8px}
input,button{padding:12px;font:inherit;border:2px solid #10283d;border-radius:6px}
input{flex:1;min-width:0}button{background:#10283d;color:#fff;cursor:pointer}
#temp{font-size:80px;font-weight:bold;margin:24px 0 0}
</style>
<main><h1>Weather App</h1>
<form id="f"><input id="city" aria-label="City name" placeholder="City, e.g. Bareilly" required><button>Search</button></form>
<p id="temp" role="status"></p><p id="info"></p></main>
<script>
const $ = id => document.getElementById(id);
$("f").onsubmit = async e => {
  e.preventDefault();
  $("temp").textContent = ""; $("info").textContent = "Loading...";
  try {
    const r = await fetch("/weather?city=" + encodeURIComponent($("city").value));
    const d = await r.json();
    if (!r.ok) { $("info").textContent = d.detail; return; }
    $("temp").textContent = Math.round(d.temp) + "\u00b0C";
    $("info").textContent = d.city + ", " + d.country + ": " + d.description + ". Feels like " + Math.round(d.feels_like) + "\u00b0C, humidity " + d.humidity + "%, wind " + d.wind + " m/s.";
  } catch { $("info").textContent = "Could not reach the server. Try again."; }
};
</script></html>"""

@app.get("/", response_class=HTMLResponse)
def home():
    return PAGE

@app.get("/weather")
def weather(city: str = Query(min_length=1, max_length=80)):
    key = os.getenv("WEATHER_API_KEY")
    if not key:
        raise HTTPException(500, "WEATHER_API_KEY is not set on the server.")
    try:
        r = httpx.get(URL, params={"q": city, "appid": key, "units": "metric"}, timeout=10)
    except httpx.HTTPError:
        raise HTTPException(502, "Could not reach the weather service.")
    if r.status_code == 401:
        raise HTTPException(502, "API key rejected. A new key may need some time to activate.")
    if r.status_code == 404:
        raise HTTPException(404, "City not found. Check the spelling.")
    if r.status_code != 200:
        raise HTTPException(502, "Weather service error. Try again later.")
    d = r.json()
    return {"city": d["name"], "country": d["sys"]["country"], "temp": d["main"]["temp"],
            "feels_like": d["main"]["feels_like"], "humidity": d["main"]["humidity"],
            "wind": d["wind"]["speed"], "description": d["weather"][0]["description"]}

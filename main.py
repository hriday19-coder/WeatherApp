import os
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import HTMLResponse

app = FastAPI(title="Weather App")
URL = "https://api.openweathermap.org/data/2.5/weather"

PAGE = """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Weather App</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#1a1a1a;--mute:#6b6b6b;--line:#d9d9d9}
@media(prefers-color-scheme:dark){:root{--bg:#161616;--fg:#eee;--mute:#999;--line:#3a3a3a}}
body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--fg)}
main{max-width:360px;margin:0 auto;padding:18vh 24px}
h1{font-size:15px;font-weight:500;color:var(--mute);margin:0 0 24px}
form{display:flex;gap:12px;border-bottom:1px solid var(--line)}
input,button{font:inherit;background:none;border:0;padding:10px 0;color:var(--fg)}
input{flex:1;min-width:0}button{cursor:pointer;color:var(--mute)}
form:focus-within{border-color:var(--fg)}button:focus-visible{outline:2px solid var(--fg)}
#temp{font-size:88px;font-weight:200;margin:40px 0 0}
#info{color:var(--mute);line-height:1.6;margin:8px 0}
</style>
<main><h1>Weather App</h1>
<form id="f"><input id="city" aria-label="City name" placeholder="City" required><button>Search</button></form>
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

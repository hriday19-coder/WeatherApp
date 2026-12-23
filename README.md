# Weather App

Search a city and see its current weather. Built with a simple HTML, CSS, and JavaScript frontend, a FastAPI backend, Docker, and the OpenWeatherMap API.
The API key is read from the `WEATHER_API_KEY` environment variable, so it is never stored in the code.

## Project Structure
- `main.py` — FastAPI server (`/weather` API endpoint and static page serving)
- `static/index.html` — Page structure
- `static/style.css` — Styling, responsive layout, and weather-based themes
- `static/script.js` — Search logic, unit toggle (`°C`/`°F`), and weather icons

## Run Locally
    pip install -r requirements.txt
    WEATHER_API_KEY=your_key uvicorn main:app --reload

Open http://localhost:8000

## Run with Docker
    docker build -t weather-app .
    docker run -p 8000:8000 -e WEATHER_API_KEY=your_key weather-app

Open http://localhost:8000

## Deploy on Render
Create a Web Service from this repository, choose Docker and the Free instance,
then add the environment variables `WEATHER_API_KEY` (your key) and `PORT` (8000).

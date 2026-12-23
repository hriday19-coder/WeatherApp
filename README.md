# Weather App

Search a city and see its current weather. Built with FastAPI, Docker and the OpenWeatherMap API.
The API key is read from the `WEATHER_API_KEY` environment variable, so it is never stored in the code.

## Run with Docker
    docker build -t weather-app .
    docker run -p 8000:8000 -e WEATHER_API_KEY=your_key weather-app

Open http://localhost:8000

## Deploy on Render
Create a Web Service from this repository, choose Docker and the Free instance,
then add the environment variables `WEATHER_API_KEY` (your key) and `PORT` (8000).

import express from 'express'
import axios from 'axios'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

const WEATHER_API_KEY = process.env.WEATHER_API_KEY || ''
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5'

// Get weather by coordinates
router.get('/coords', authenticateToken, async (req, res) => {
  try {
    const { lat, lon } = req.query

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude are required' })
    }

    if (!WEATHER_API_KEY) {
      return res.status(503).json({ error: 'Weather service not configured' })
    }

    const response = await axios.get(`${WEATHER_API_URL}/weather`, {
      params: {
        lat,
        lon,
        units: 'metric',
        appid: WEATHER_API_KEY
      }
    })

    const data = response.data
    const weather = {
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      visibility: (data.visibility || 0) / 1000,
      condition: data.weather[0].main
    }

    res.json(weather)
  } catch (error) {
    console.error('Weather API error:', error.response?.data || error.message)
    res.status(500).json({ error: 'Failed to fetch weather data' })
  }
})

// Get weather by city
router.get('/city/:city', authenticateToken, async (req, res) => {
  try {
    const { city } = req.params

    if (!WEATHER_API_KEY) {
      return res.status(503).json({ error: 'Weather service not configured' })
    }

    const response = await axios.get(`${WEATHER_API_URL}/weather`, {
      params: {
        q: city,
        units: 'metric',
        appid: WEATHER_API_KEY
      }
    })

    const data = response.data
    const weather = {
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      visibility: (data.visibility || 0) / 1000,
      condition: data.weather[0].main,
      location: {
        city: data.name,
        country: data.sys.country,
        lat: data.coord.lat,
        lon: data.coord.lon
      }
    }

    res.json(weather)
  } catch (error) {
    console.error('Weather API error:', error.response?.data || error.message)
    if (error.response?.status === 404) {
      res.status(404).json({ error: 'City not found' })
    } else {
      res.status(500).json({ error: 'Failed to fetch weather data' })
    }
  }
})

export default router


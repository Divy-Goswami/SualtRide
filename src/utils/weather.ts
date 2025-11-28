const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY || ''
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5'

export interface WeatherData {
  temperature: number
  feelsLike: number
  description: string
  icon: string
  humidity: number
  windSpeed: number
  visibility: number
  condition: string
}

export async function getWeatherByCoords(lat: number, lon: number): Promise<WeatherData | null> {
  if (!WEATHER_API_KEY) {
    console.warn('Weather API key not configured')
    return null
  }

  try {
    const response = await fetch(
      `${WEATHER_API_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${WEATHER_API_KEY}`
    )

    if (!response.ok) {
      throw new Error('Weather API request failed')
    }

    const data = await response.json()
    
    return {
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      visibility: (data.visibility || 0) / 1000, // Convert to km
      condition: data.weather[0].main
    }
  } catch (error) {
    console.error('Error fetching weather:', error)
    return null
  }
}

export async function getWeatherByCity(city: string): Promise<WeatherData | null> {
  if (!WEATHER_API_KEY) {
    console.warn('Weather API key not configured')
    return null
  }

  try {
    const response = await fetch(
      `${WEATHER_API_URL}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${WEATHER_API_KEY}`
    )

    if (!response.ok) {
      throw new Error('Weather API request failed')
    }

    const data = await response.json()
    
    return {
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      visibility: (data.visibility || 0) / 1000,
      condition: data.weather[0].main
    }
  } catch (error) {
    console.error('Error fetching weather:', error)
    return null
  }
}

export function getWeatherIconUrl(iconCode: string): string {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`
}


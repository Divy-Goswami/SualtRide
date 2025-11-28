import { useEffect, useState } from 'react'
import { Cloud, Droplets, Wind, Eye, Thermometer } from 'lucide-react'
import { getWeatherByCoords, getWeatherByCity, getWeatherIconUrl, WeatherData } from '../utils/weather'

interface WeatherWidgetProps {
  lat?: number
  lon?: number
  city?: string
  className?: string
}

export default function WeatherWidget({ lat, lon, city, className = '' }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true)
      setError(null)
      
      try {
        let data: WeatherData | null = null
        
        if (lat && lon) {
          data = await getWeatherByCoords(lat, lon)
        } else if (city) {
          data = await getWeatherByCity(city)
        }

        if (data) {
          setWeather(data)
        } else {
          setError('Weather data unavailable')
        }
      } catch (err) {
        setError('Failed to load weather')
        console.error('Weather fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [lat, lon, city])

  if (loading) {
    return (
      <div className={`bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600 mb-1">Loading weather...</div>
            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
          </div>
          <Cloud className="h-8 w-8 text-gray-400 animate-pulse" />
        </div>
      </div>
    )
  }

  if (error || !weather) {
    return (
      <div className={`bg-gray-50 rounded-lg p-4 border border-gray-200 ${className}`}>
        <div className="text-sm text-gray-600">{error || 'Weather unavailable'}</div>
      </div>
    )
  }

  return (
    <div className={`bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200 ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-xs text-gray-600 mb-1">Current Weather</div>
          <div className="text-2xl font-bold text-gray-900">{weather.temperature}°C</div>
          <div className="text-sm text-gray-600 capitalize">{weather.description}</div>
        </div>
        <img 
          src={getWeatherIconUrl(weather.icon)} 
          alt={weather.description}
          className="h-12 w-12"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-blue-200">
        <div className="flex items-center gap-2">
          <Thermometer className="h-4 w-4 text-gray-600" />
          <div>
            <div className="text-xs text-gray-600">Feels like</div>
            <div className="text-sm font-semibold">{weather.feelsLike}°C</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Droplets className="h-4 w-4 text-gray-600" />
          <div>
            <div className="text-xs text-gray-600">Humidity</div>
            <div className="text-sm font-semibold">{weather.humidity}%</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Wind className="h-4 w-4 text-gray-600" />
          <div>
            <div className="text-xs text-gray-600">Wind</div>
            <div className="text-sm font-semibold">{weather.windSpeed.toFixed(1)} m/s</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-gray-600" />
          <div>
            <div className="text-xs text-gray-600">Visibility</div>
            <div className="text-sm font-semibold">{weather.visibility.toFixed(1)} km</div>
          </div>
        </div>
      </div>
    </div>
  )
}


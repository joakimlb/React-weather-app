import { useEffect, useState } from 'react'
import { dayName, formatTime, weatherInfo } from './weather.js'

const DEFAULT_CITY = { name: 'København', country: 'Danmark', latitude: 55.6761, longitude: 12.5683 }

function useWeather(place) {
  const [state, setState] = useState({ loading: true, data: null, error: '' })
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setState({ loading: true, data: null, error: '' })
      try {
        const params = new URLSearchParams({
          latitude: place.latitude, longitude: place.longitude, timezone: 'auto',
          current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
          hourly: 'temperature_2m,weather_code,precipitation_probability',
          daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
          forecast_days: '7', wind_speed_unit: 'kmh',
        })
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error('Vejrdata kunne ikke hentes.')
        setState({ loading: false, data: await response.json(), error: '' })
      } catch (error) {
        if (error.name !== 'AbortError') setState({ loading: false, data: null, error: error.message })
      }
    }
    load()
    return () => controller.abort()
  }, [place])
  return state
}

export default function App() {
  const [place, setPlace] = useState(DEFAULT_CITY)
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState([])
  const [searching, setSearching] = useState(false)
  const { loading, data, error } = useWeather(place)

  async function search(event) {
    event.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    try {
      const result = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=da&format=json`).then(r => r.json())
      setMatches(result.results || [])
    } finally { setSearching(false) }
  }

  function selectPlace(result) {
    setPlace(result); setQuery(''); setMatches([])
  }

  function locate() {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => setPlace({ name: 'Min placering', country: '', latitude: coords.latitude, longitude: coords.longitude }),
      () => alert('Placering kunne ikke hentes. Tillad placering i din browser, eller søg efter en by.')
    )
  }

  const current = data?.current
  const [icon, description] = weatherInfo(current?.weather_code)
  const hourly = data ? data.hourly.time.map((time, i) => ({ time, temp: data.hourly.temperature_2m[i], code: data.hourly.weather_code[i], rain: data.hourly.precipitation_probability[i] })).filter(x => new Date(x.time) >= new Date()).slice(0, 8) : []

  return <main className={current?.is_day === 0 ? 'night' : ''}>
    <div className="glow glow-one" /><div className="glow glow-two" />
    <section className="app-shell">
      <header>
        <a className="brand" href="/">weatherly<span>°</span></a>
        <button className="location-button" onClick={locate} aria-label="Brug min placering">⌖ <span>Min placering</span></button>
      </header>
      <form className="search" onSubmit={search}>
        <span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Søg efter en by..." aria-label="Søg efter en by" />
        <button type="submit">{searching ? 'Søger...' : 'Søg'}</button>
        {matches.length > 0 && <div className="results">{matches.map(result => <button type="button" key={`${result.id}`} onClick={() => selectPlace(result)}><b>{result.name}</b><small>{[result.admin1, result.country].filter(Boolean).join(', ')}</small></button>)}</div>}
      </form>
      {loading && <div className="loading">Henter vejrdata...</div>}
      {error && <div className="error">{error}</div>}
      {data && <>
        <section className="hero">
          <div className="place"><p>{place.country || 'Din aktuelle placering'}</p><h1>{place.name}</h1><span>Opdateret {formatTime(current.time)}</span></div>
          <div className="current-weather"><span className="main-icon">{icon}</span><div><strong>{Math.round(current.temperature_2m)}°</strong><p>{description}</p><small>Føles som {Math.round(current.apparent_temperature)}°</small></div></div>
        </section>
        <section className="metrics" aria-label="Aktuelle vejrmålinger">
          <div><span>💧 Luftfugtighed</span><b>{current.relative_humidity_2m}%</b></div>
          <div><span>〰 Vind</span><b>{Math.round(current.wind_speed_10m)} km/t</b></div>
          <div><span>💧 Nedbør</span><b>{data.daily.precipitation_probability_max[0]}%</b></div>
          <div><span>☀️ Solnedgang</span><b>{formatTime(data.daily.sunset[0])}</b></div>
        </section>
        <section className="panel"><div className="panel-title"><h2>I dag</h2><span>Time for time</span></div><div className="hourly">{hourly.map((hour, index) => <div className="hour" key={hour.time}><span>{index === 0 ? 'Nu' : formatTime(hour.time)}</span><i>{weatherInfo(hour.code)[0]}</i><b>{Math.round(hour.temp)}°</b><small>{hour.rain}%</small></div>)}</div></section>
        <section className="panel forecast"><div className="panel-title"><h2>7-dages prognose</h2><span>Ugen frem</span></div>{data.daily.time.map((date, i) => <div className="day" key={date}><b>{i === 0 ? 'I dag' : dayName(date)}</b><span>{weatherInfo(data.daily.weather_code[i])[0]}</span><em>{weatherInfo(data.daily.weather_code[i])[1]}</em><small>💧 {data.daily.precipitation_probability_max[i]}%</small><strong>{Math.round(data.daily.temperature_2m_max[i])}° <i>{Math.round(data.daily.temperature_2m_min[i])}°</i></strong></div>)}</section>
      </>}
      <footer>Vejrdata fra <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></footer>
    </section>
  </main>
}

export const weatherCodes = {
  0: ['☀️', 'Klar himmel'], 1: ['🌤️', 'Overvejende klart'], 2: ['⛅', 'Let skyet'],
  3: ['☁️', 'Overskyet'], 45: ['🌫️', 'Tåge'], 48: ['🌫️', 'Rimtåge'],
  51: ['🌦️', 'Let støvregn'], 53: ['🌦️', 'Støvregn'], 55: ['🌧️', 'Kraftig støvregn'],
  61: ['🌧️', 'Let regn'], 63: ['🌧️', 'Regn'], 65: ['🌧️', 'Kraftig regn'],
  71: ['🌨️', 'Let sne'], 73: ['🌨️', 'Sne'], 75: ['❄️', 'Kraftig sne'],
  80: ['🌦️', 'Byger'], 81: ['🌧️', 'Kraftige byger'], 82: ['⛈️', 'Kraftige byger'],
  95: ['⛈️', 'Tordenvejr'], 96: ['⛈️', 'Tordenvejr med hagl'], 99: ['⛈️', 'Kraftigt tordenvejr'],
}

export function weatherInfo(code) { return weatherCodes[code] || ['🌡️', 'Ukendt vejr'] }
export function dayName(dateString) {
  return new Intl.DateTimeFormat('da-DK', { weekday: 'short' }).format(new Date(`${dateString}T12:00:00`)).replace('.', '')
}
export function formatTime(iso) {
  return new Intl.DateTimeFormat('da-DK', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

// Service arrière-plan : rappels avant la prière et notifications
// seules, sans ouvrir l'app. Réveillé par @zos/alarm, et par le
// bouton « Ouvrir » des notifications.
import { notify } from '@zos/notification'
import { Vibrator, VIBRATOR_SCENE_STRONG_REMINDER } from '@zos/sensor'
import { fmtMinutes } from '../utils/prayer'

function parseParams(p) {
  try {
    if (!p) return {}
    if (typeof p === 'string') return JSON.parse(p)
    return p
  } catch (e) {
    return {}
  }
}

AppService({
  onInit(params) {
    const data = parseParams(params)
    if (params === 'open' || data.type === 'open') return
    const name = data.name || 'Prière'
    const time = typeof data.minutes === 'number' ? fmtMinutes(data.minutes) : ''
    const city = data.city || ''
    let title
    let content
    if (data.type === 'reminder') {
      title = name + ' dans ' + (data.inMin || 10) + ' min'
      content = time + (city ? ' · ' + city : '') + ' · Prière Maroc'
    } else {
      title = 'C’est l’heure de ' + name
      content = time + (city ? ' · ' + city : '') + ' · Prière Maroc'
    }
    try {
      const v = new Vibrator()
      if (typeof VIBRATOR_SCENE_STRONG_REMINDER !== 'undefined') {
        v.setMode({ mode: VIBRATOR_SCENE_STRONG_REMINDER })
      }
      v.start()
    } catch (e) {}
    try {
      notify({
        title,
        content,
        actions: [
          { text: 'OK', file: 'app-service/reminder', param: 'open' },
        ],
        vibrate: 6,
      })
    } catch (e) {}
  },
})

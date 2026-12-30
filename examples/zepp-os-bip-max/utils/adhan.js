// Adhan audio, vibration et notification système.
import { create, id } from '@zos/media'
import { Vibrator, VIBRATOR_SCENE_STRONG_REMINDER } from '@zos/sensor'
import { notify } from '@zos/notification'

export function vibrateStrong() {
  try {
    const v = new Vibrator()
    if (typeof VIBRATOR_SCENE_STRONG_REMINDER !== 'undefined') {
      v.setMode({ mode: VIBRATOR_SCENE_STRONG_REMINDER })
    }
    v.start()
    return v
  } catch (e) {
    return null
  }
}

export function notifyPrayer(title, content) {
  try {
    return notify({
      title,
      content,
      actions: [
        { text: 'Ouvrir', file: 'app-service/reminder', param: 'open' },
      ],
      vibrate: 6,
    })
  } catch (e) {
    return 0
  }
}

// Joue l'adhan intégré (enregistrement CC0, voir README).
// Renvoie le lecteur pour pouvoir l'arrêter, ou null.
export function playAdhan(settings, onComplete) {
  try {
    const player = create(id.PLAYER)
    const file = settings && settings.duration === 'short'
      ? 'audio/adhan_short.mp3'
      : 'audio/adhan_full.mp3'
    player.addEventListener(player.event.PREPARE, (result) => {
      if (result) {
        try {
          if (settings && typeof settings.volume === 'number' && player.setVolume) {
            player.setVolume(settings.volume)
          }
        } catch (e) {}
        try { player.start() } catch (e) {}
      }
    })
    if (onComplete) {
      player.addEventListener(player.event.COMPLETE, () => {
        try { onComplete() } catch (e) {}
      })
    }
    player.setSource(player.source.FILE, { file })
    player.prepare()
    return player
  } catch (e) {
    return null
  }
}

export function stopAdhan(player) {
  if (!player) return
  try { player.stop() } catch (e) {}
}

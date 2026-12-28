const INTRO_KEY = 'salman-os:intro-seen:v1'

/** Remembered for the browser tab's session, so a refresh does not replay it. */
export function hasSeenIntro() {
  try {
    return sessionStorage.getItem(INTRO_KEY) !== null
  } catch {
    return true // Storage blocked: never replaying is kinder than always replaying
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    // Nothing to remember it with.
  }
}

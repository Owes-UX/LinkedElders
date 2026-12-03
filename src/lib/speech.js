// Read aloud and voice input, using the browser's free Web Speech API.
// The voice can be a woman's or a man's. If the device has no voice of the
// chosen kind for the language, we fall back to any voice for that language.

const FEMALE = /female|donna|woman|elsa|alice|federica|paola|isabella|serena|bianca|martina|emma|samantha|karen|zira|susan|hazel|libby|sonia|aria|jenny|kate|moira|tessa|fiona|victoria|google italiano|google us english/i
const MALE = /\bmale\b|uomo|diego|cosimo|luca|giorgio|rinaldi|benedetto|giuseppe|david|mark|george|daniel|guy|ryan|alex|fred|oliver|arthur|google uk english male/i

export function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// Voices load asynchronously in Chrome: ask once early so they are ready.
if (canSpeak()) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
}

export function pickVoice(lang, gender) {
  if (!canSpeak()) return null
  const code = lang.slice(0, 2)
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(code))
  if (voices.length === 0) return null
  const isFemale = (v) => FEMALE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, ''))
  const isMale = (v) => MALE.test(v.name) && !/female/i.test(v.name)
  const wanted = voices.find(gender === 'male' ? isMale : isFemale)
  return wanted || voices[0]
}

export function speak(text, lang = 'it-IT', gender = 'female') {
  if (!canSpeak()) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = 0.9
  const voice = pickVoice(lang, gender)
  if (voice) u.voice = voice
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel()
}

export function canListen() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}

// Calls onText with what the person said. Returns a stop function.
export function listen(onText, onEnd, lang = 'it-IT') {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Rec) return () => {}
  const rec = new Rec()
  rec.lang = lang
  rec.interimResults = false
  rec.maxAlternatives = 1
  rec.onresult = (e) => onText(e.results[0][0].transcript)
  rec.onend = () => onEnd && onEnd()
  rec.onerror = () => onEnd && onEnd()
  try {
    rec.start()
  } catch {
    if (onEnd) onEnd()
  }
  return () => rec.stop()
}

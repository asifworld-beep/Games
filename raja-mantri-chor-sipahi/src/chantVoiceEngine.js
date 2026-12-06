export const CHANTS = {
  en: ['en-IN', 'Police, Police, catch the Thief!'],
  hinglish: ['en-IN', 'Sipahi, Sipahi, Chor ko pakdo!'],
  hi: ['hi-IN', 'पुलिस, पुलिस, चोर को पकड़ो!'],
  bn: ['bn-IN', 'পুলিশ, পুলিশ, চোরকে ধরো!'],
  te: ['te-IN', 'పోలీసు, పోలీసు, దొంగను పట్టుకో!'],
  mr: ['mr-IN', 'पोलीस, पोलीस, चोराला पकडा!'],
  ta: ['ta-IN', 'காவலரே, காவலரே, திருடனைப் பிடி!'],
  gu: ['gu-IN', 'પોલીસ, પોલીસ, ચોરને પકડો!'],
  kn: ['kn-IN', 'ಪೊಲೀಸ್, ಪೊಲೀಸ್, ಕಳ್ಳನನ್ನು ಹಿಡಿ!'],
  ml: ['ml-IN', 'പോലീസ്, പോലീസ്, കള്ളനെ പിടിക്കൂ!'],
  pa: ['pa-IN', 'ਪੁਲਿਸ, ਪੁਲਿਸ, ਚੋਰ ਨੂੰ ਫੜੋ!'],
  or: ['or-IN', 'ପୋଲିସ, ପୋଲିସ, ଚୋରକୁ ଧର!'],
  ur: ['ur-IN', 'پولیس، پولیس، چور کو پکڑو!'],
  bho: ['hi-IN', 'पुलिस, पुलिस, चोर के पकड़ो!'],
}

export const RANI_CALLS = {
  en: 'Yes, Your Majesty! Where is my soldier?',
  hinglish: 'Ji Maharaj! Mera Sipahi Kaun?',
  hi: 'जी महाराज! मेरा सिपाही कौन है?',
  bn: 'জি মহারাজ! আমার সিপাহী কে?',
  te: 'అలాగే మహారాజా! నా సిపాయి ఎవరు?',
  mr: 'जी महाराज! माझा शिपाई कोण आहे?',
  ta: 'சரி மகாராஜா! என் சிப்பாய் யார்?',
  gu: 'જી મહારાજ! મારો સિપાહી કોણ છે?',
  kn: 'ಆಯಿತು ಮಹಾರಾಜರೇ! ನನ್ನ ಸಿಪಾಯಿ ಯಾರು?',
  ml: 'ശരി മഹാരാജാവേ! എന്റെ ശിപായി ആരാണ്?',
  pa: 'ਜੀ ਮਹਾਰਾਜ! ਮੇਰਾ ਸਿਪਾਹੀ ਕੌਣ ਹੈ?',
  or: 'ଆଜ୍ଞା ମହାରାଜ! ମୋ ସିପାହୀ କିଏ?',
  ur: 'جی مہاراج! میرا سپاہی کون ہے؟',
  bho: 'जी महाराज! हमार सिपाही के ह?',
}

const FEMALE = /female|woman|lekha|veena|kalpana|heera|priya|swara|neerja|aditi|raveena|zira|samantha|victoria|karen|moira|tessa|google हिन्दी/i
const MALE = /\bmale\b|\bman\b|ravi|hemant|madhur|daniel|david|alex|fred|rishi/i
const voiceCaches = new WeakMap()
const unlockedSyntheses = new WeakSet()
let pendingSpeech = null
let bundledVoice = null

export function bundledVoiceover(language, kind) {
  if (!['king', 'sipahi', 'rani', 'chant', 'caught', 'escaped'].includes(kind)) return null
  const extension = ['pa', 'or'].includes(language) ? 'wav' : 'mp3'
  return `/voiceover/${language}-${kind}.${extension}`
}

export function speakBundledVoiceover(language, kind, volume, onError) {
  if (typeof window === 'undefined' || !window.Audio) return null
  const source = bundledVoiceover(language, kind)
  if (!source) return null
  bundledVoice?.pause()
  const audio = new window.Audio(source)
  bundledVoice = audio
  audio.volume = Math.max(0, Math.min(1, volume))
  return new Promise((resolve) => {
    let finished = false
    const finish = (error) => {
      if (finished) return
      finished = true
      if (bundledVoice === audio) bundledVoice = null
      if (error) onError?.(error)
      resolve()
    }
    audio.onended = () => finish()
    audio.onerror = () => finish('bundled-voice-error')
    audio.play().catch((error) => finish(error?.message ?? 'bundled-voice-playback-blocked'))
  })
}

function availableVoices(synthesis) {
  const readVoices = () => {
    try {
      return synthesis.getVoices?.() ?? []
    } catch (error) {
      console.warn('Unable to read speech synthesis voices:', error)
      return []
    }
  }
  if (!voiceCaches.has(synthesis)) {
    const cache = { voices: readVoices() }
    const refresh = () => { cache.voices = readVoices() }
    if (synthesis.addEventListener) synthesis.addEventListener('voiceschanged', refresh)
    else {
      const previous = synthesis.onvoiceschanged
      synthesis.onvoiceschanged = (event) => {
        previous?.call(synthesis, event)
        refresh()
      }
    }
    voiceCaches.set(synthesis, cache)
  }
  const cache = voiceCaches.get(synthesis)
  const voices = readVoices()
  if (voices.length) cache.voices = voices
  return cache.voices
}

export function prepareSpeechVoices() {
  if (!window.speechSynthesis) return
  const synthesis = window.speechSynthesis
  const voices = availableVoices(synthesis)
  
  if (!voices.length && synthesis.addEventListener) {
    synthesis.addEventListener('voiceschanged', () => {
      availableVoices(synthesis)
    }, { once: true })
  }
}

export function unlockSpeech() {
  const synthesis = window.speechSynthesis
  if (window.Audio && !bundledVoice) {
    const unlock = new window.Audio('/voiceover/en-chant.mp3')
    unlock.volume = 0
    unlock.play().then(() => { unlock.pause(); unlock.currentTime = 0 }).catch(() => {})
  }
  if (!synthesis || !window.SpeechSynthesisUtterance || unlockedSyntheses.has(synthesis)) return
  if (window.navigator?.userActivation && !window.navigator.userActivation.isActive) return
  try {
    synthesis.cancel?.()
  } catch (error) {
    console.warn('Unable to clear the speech synthesis queue:', error)
  }
  const utterance = new window.SpeechSynthesisUtterance(' ')
  utterance.volume = 0
  utterance.onerror = (event) => {
    if (event.error !== 'canceled' && event.error !== 'interrupted') {
      unlockedSyntheses.delete(synthesis)
      console.error('Unable to unlock speech audio:', event.error)
    }
  }
  if (synthesis.paused) synthesis.resume()
  synthesis.speak(utterance)
  unlockedSyntheses.add(synthesis)
}

export function selectChantVoice(voices, language, role, preference = 'auto') {
  if (!voices.length) {
    return undefined
  }
  const locale = CHANTS[language]?.[0] ?? (language?.includes('-') ? language : CHANTS.en[0])
  const base = locale.split('-')[0].toLowerCase()
  const matching = voices.filter((voice) => voice.lang.toLowerCase().split('-')[0] === base)
  
  if (matching.length) {
    const preferred = preference === 'female' ? FEMALE : preference === 'male' ? MALE
      : role === 'rani' ? FEMALE : ['raja', 'sipahi', 'chant'].includes(role) ? MALE : null
    const candidates = preferred ? matching.filter((voice) => preferred.test(`${voice.name ?? ''} ${voice.voiceURI ?? ''}`)) : matching
    if (!candidates.length && preferred === MALE) {
      const unclassified = matching.find((voice) => !FEMALE.test(`${voice.name ?? ''} ${voice.voiceURI ?? ''}`))
      if (unclassified) return unclassified
    }
    const choices = candidates.length ? candidates : matching
    return choices.find((voice) => voice.lang.toLowerCase() === locale.toLowerCase()) ?? choices[0]
  }
  return undefined
}

export function prepareSpeechText(text) {
  return text
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ')
    .replace(/\b\d+(?:\.\d+)?\b/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

export function speakChant(language, volume, onError) {
  const synthesis = window.speechSynthesis
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    console.warn('Speech synthesis not available')
    return false
  }
  pendingSpeech?.cancel()
  const voices = availableVoices(synthesis)
  const voice = selectChantVoice(voices, language)
  const fallbackVoice = voice ?? voices.find((item) => item.default) ?? voices.find((item) => item.localService) ?? voices[0]
  const [locale, text] = CHANTS[language] ?? CHANTS.en
  const utterance = new window.SpeechSynthesisUtterance(prepareSpeechText(text))
  if (fallbackVoice) utterance.voice = fallbackVoice
  utterance.lang = locale
  utterance.pitch = 1.05
  utterance.rate = 0.95
  utterance.volume = Math.max(0, Math.min(1, volume))
  utterance.onerror = (event) => {
    console.error('Speech synthesis error:', event.error)
    if (event.error !== 'canceled' && event.error !== 'interrupted') onError(event.error)
  }
  try {
    if (synthesis.paused) synthesis.resume()
    synthesis.speak(utterance)
    console.log(`Speaking chant in ${language} with volume ${utterance.volume}`)
  } catch (error) {
    console.error('Failed to speak chant:', error)
    return false
  }
  return true
}

export function stopChantVoice() {
  pendingSpeech?.cancel()
  bundledVoice?.pause()
  bundledVoice = null
  window.speechSynthesis?.cancel()
}

export function speakPhase(text, language, volume, onError, role, preference = 'auto') {
  const synthesis = window.speechSynthesis
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    console.warn('Speech synthesis API not available')
    return null
  }
  pendingSpeech?.cancel()
  const voices = availableVoices(synthesis)
  const voice = selectChantVoice(voices, language, role, preference)
  const fallbackVoice = voice ?? voices.find((item) => item.default) ?? voices.find((item) => item.localService) ?? voices[0]
  const locale = CHANTS[language]?.[0] ?? (language?.includes('-') ? language : CHANTS.en[0])
  const utterance = new window.SpeechSynthesisUtterance(prepareSpeechText(text))
  if (fallbackVoice) utterance.voice = fallbackVoice
  utterance.lang = locale
  utterance.pitch = role === 'rani' ? 1.32 : role === 'raja' ? 0.85 : role === 'sipahi' ? 0.95 : 1.05
  utterance.rate = role === 'rani' ? 0.95 : role === 'raja' ? 0.92 : role === 'sipahi' ? 1 : 0.95
  utterance.volume = Math.max(0.6, Math.min(1, volume * 1.4))
  let cancel
  const done = new Promise((resolve) => {
    let finished = false
    let timer
    let started = false
    let retried = false
    const finish = (error, cancelSynthesis = false) => {
      if (finished) return
      finished = true
      clearTimeout(timer)
      const isCurrentSpeech = pendingSpeech?.cancel === cancel
      if (isCurrentSpeech) pendingSpeech = null
      if (cancelSynthesis && isCurrentSpeech) synthesis.cancel?.()
      if (error) onError(error)
      resolve()
    }
    cancel = () => {
      finish()
      synthesis.cancel?.()
    }
    utterance.onstart = () => {
      started = true
      console.log(`Speech started for role: ${role}`)
      clearTimeout(timer)
      timer = setTimeout(() => finish('speech-timeout', true), 20000)
    }
    utterance.onend = () => {
      console.log(`Speech ended for role: ${role}`)
      finish()
    }
    utterance.onerror = (event) => {
      console.error(`Speech error for role ${role}:`, event.error)
      finish(event.error !== 'canceled' && event.error !== 'interrupted' ? event.error : null)
    }
    timer = setTimeout(() => {
      const isCurrentSpeech = pendingSpeech?.cancel === cancel
      if (!started && !retried && isCurrentSpeech) {
        retried = true
        console.warn(`Speech start stalled for role ${role}; retrying`)
        if (synthesis.paused) synthesis.resume()
        synthesis.speak(utterance)
        timer = setTimeout(() => finish('speech-start-timeout', true), 6000)
      } else {
        finish('speech-start-timeout', true)
      }
    }, 1800)
  })
  pendingSpeech = { cancel }
  try {
    if (synthesis.paused) {
      console.log('Resuming speech synthesis')
      synthesis.resume()
    }
    console.log(`Speaking phase: ${role}, volume: ${utterance.volume}, text: "${prepareSpeechText(text).substring(0, 50)}..."`)
    synthesis.speak(utterance)
  } catch (error) {
    console.error('Failed to speak phase:', error)
    cancel()
    throw error
  }
  return done
}

export function speakRoleLine({ role, text, lang, volume, onError, preference }) {
  return speakPhase(text, lang, volume, onError, role.toLowerCase(), preference)
}

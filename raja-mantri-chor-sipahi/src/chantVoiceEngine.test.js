import assert from 'node:assert/strict'
import test from 'node:test'
import { CHANTS, RANI_CALLS, bundledVoiceover, prepareSpeechText, prepareSpeechVoices, selectChantVoice, speakBundledVoiceover, speakChant, speakPhase, speakRoleLine, unlockSpeech, stopChantVoice } from './chantVoiceEngine.js'
import { ROYAL_CALLS } from './i18n/royalCalls.js'
import { LANGUAGES } from './i18n/translations.js'
import { getChatCopy } from './i18n/chatTranslations.js'

test('every supported language has a chant and selects its regional voice', () => {
  for (const { id } of LANGUAGES) {
    const [locale, text] = CHANTS[id]
    assert.ok(text)
    assert.ok(RANI_CALLS[id])
    const voice = { lang: locale }
    assert.equal(selectChantVoice([voice], id), voice)
  }
  assert.equal(selectChantVoice([{ lang: 'en-US' }], 'ta'), undefined)
})

test('phase speech completes only when the utterance finishes', async () => {
  let spoken
  globalThis.window = {
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text } },
    speechSynthesis: { getVoices: () => [{ lang: 'en-IN' }], speak: (utterance) => { spoken = utterance } },
  }
  try {
    let finished = false
    const done = speakPhase('Mera Sipahi Kaun?', 'en', 0.5, () => {}).then(() => { finished = true })
    await Promise.resolve()
    assert.equal(finished, false)
    spoken.onend()
    await done
    assert.equal(finished, true)
    const fallback = speakPhase('chant', 'ta', 0.5, () => {})
    assert.ok(fallback)
    assert.equal(spoken.lang, 'ta-IN')
    assert.equal(spoken.voice.lang, 'en-IN')
    spoken.onend()
    await fallback
  } finally {
    delete globalThis.window
  }
})

test('phase speech reports playback errors without treating cancellation as a failure', async () => {
  let spoken
  const errors = []
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: { getVoices: () => [{ lang: 'en-IN' }], speak: (utterance) => { spoken = utterance } },
  }
  try {
    const failed = speakPhase('call', 'en', 0.5, (error) => errors.push(error))
    spoken.onerror({ error: 'audio-busy' })
    await failed
    const cancelled = speakPhase('call', 'en', 0.5, (error) => errors.push(error))
    spoken.onerror({ error: 'canceled' })
    await cancelled
    assert.deepEqual(errors, ['audio-busy'])
  } finally {
    delete globalThis.window
  }
})

test('missing speech support requests the audio fallback', () => {
  globalThis.window = {}
  try {
    assert.equal(speakChant('hi', 0.5, () => {}), false)
  } finally {
    delete globalThis.window
  }
})

test('speech uses the matching language, volume and pacing', () => {
  let spoken
  const voice = { lang: 'bn-IN' }
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text }
  }
  globalThis.window = {
    SpeechSynthesisUtterance: globalThis.SpeechSynthesisUtterance,
    speechSynthesis: { getVoices: () => [voice], speak: (utterance) => { spoken = utterance } },
  }
  try {
    assert.equal(speakChant('bn', 0.4, () => {}), true)
    assert.equal(spoken.voice, voice)
    assert.equal(spoken.lang, 'bn-IN')
    assert.equal(spoken.text, prepareSpeechText(CHANTS.bn[1]))
    assert.equal(spoken.volume, 0.4)
    assert.equal(spoken.rate, 0.95)
    assert.equal(spoken.pitch, 1.05)
    assert.equal(speakChant('ta', 0.4, () => {}), true)
    assert.equal(spoken.voice, voice)
  } finally {
    delete globalThis.window
    delete globalThis.SpeechSynthesisUtterance
  }
})

test('voice preferences choose a matching-language voice and fall back within that language', () => {
  const male = { lang: 'hi-IN', name: 'Male Ravi' }
  const female = { lang: 'hi-IN', name: 'Lekha' }
  assert.equal(selectChantVoice([male, female], 'hi', 'rani'), female)
  assert.equal(selectChantVoice([male], 'hi', 'rani'), male)
  assert.equal(selectChantVoice([female, male], 'hi', 'raja'), male)
  const fallback = { lang: 'en-US', name: 'Samantha' }
  assert.equal(selectChantVoice([male, fallback], 'hi', 'rani'), male)
  assert.equal(selectChantVoice([female], 'hi', 'chant'), female)
  assert.equal(selectChantVoice([female, male], 'hi', 'chant'), male)
  assert.equal(selectChantVoice([female], 'hi', 'sipahi'), female)
  assert.equal(selectChantVoice([male, female], 'hi', 'chant', 'female'), female)
  assert.equal(selectChantVoice([female, male], 'hi', 'rani', 'male'), male)
  const unlabelled = { lang: 'hi-IN', name: 'Regional voice' }
  assert.equal(selectChantVoice([female, unlabelled], 'hi', 'chant'), unlabelled)
})

test('spoken lines retain words and script but do not speak punctuation', () => {
  for (const { id } of LANGUAGES) {
    for (const text of [CHANTS[id][1], ...ROYAL_CALLS[id], RANI_CALLS[id]]) {
      const prepared = prepareSpeechText(text)
      assert.ok(prepared.length > 0, `${id} must have spoken words`)
      assert.doesNotMatch(prepared, /[?!！？؟।॥,،;:"'“”‘’]/u)
    }
  }
  assert.equal(prepareSpeechText('Police, Police, catch the Thief!'), 'Police Police catch the Thief')
  assert.equal(prepareSpeechText('मेरा पुलिसवाला कौन है?'), 'मेरा पुलिसवाला कौन है')
  assert.equal(prepareSpeechText('پولیس، پولیس، چور کو پکڑو!'), 'پولیس پولیس چور کو پکڑو')
  assert.equal(prepareSpeechText('A fine guess… for the Thief!'), 'A fine guess for the Thief')
  assert.equal(prepareSpeechText('I got away! 😅'), 'I got away')
})

test('never substitutes an English voice for non-English text', () => {
  const english = { lang: 'en-US', name: 'Male David' }
  for (const language of ['hi', 'bn', 'te', 'mr', 'ta', 'gu', 'kn', 'ml', 'pa', 'or', 'ur', 'bho']) {
    assert.equal(selectChantVoice([english], language, 'chant'), undefined, language)
    assert.equal(selectChantVoice([english], language, 'raja'), undefined, language)
  }
})

test('every language queues its full chant using a matching voice', async () => {
  for (const { id } of LANGUAGES) {
    let spoken
    const [locale, text] = CHANTS[id]
    globalThis.window = {
      SpeechSynthesisUtterance: class { constructor(value) { this.text = value } },
      speechSynthesis: {
        getVoices: () => [{ lang: locale, name: 'Male voice' }],
        speak: (utterance) => { spoken = utterance },
      },
    }
    try {
      const done = speakPhase(text, id, 0.5, () => {}, 'chant')
      assert.ok(done, id)
      assert.equal(spoken.lang, locale)
      assert.equal(spoken.text, prepareSpeechText(text))
      assert.ok(spoken.text.length > 10, id)
      spoken.onend()
      await done
    } finally {
      delete globalThis.window
    }
  }
})

test('caught and escaped result calls are localized and queued for every language', async () => {
  for (const { id } of LANGUAGES) {
    let spoken
    const locale = CHANTS[id]?.[0] ?? 'en-IN'
    globalThis.window = {
      SpeechSynthesisUtterance: class { constructor(value) { this.text = value } },
      speechSynthesis: {
        getVoices: () => [{ lang: locale, name: 'Regional voice' }],
        speak: (utterance) => { spoken = utterance },
      },
    }
    try {
      const copy = getChatCopy(id)
      assert.ok(copy.catchReaction)
      assert.ok(copy.escapeGloat)
      const caught = speakPhase(copy.catchReaction, id, 0.5, () => {}, 'result')
      assert.ok(caught, id)
      assert.equal(spoken.lang, locale)
      assert.equal(spoken.text, prepareSpeechText(copy.catchReaction))
      spoken.onend()
      await caught

      const escaped = speakPhase(copy.escapeGloat, id, 0.5, () => {}, 'result')
      assert.ok(escaped, id)
      assert.equal(spoken.text, prepareSpeechText(copy.escapeGloat))
      spoken.onend()
      await escaped
    } finally {
      delete globalThis.window
    }
  }
})

test('female-only language voices remain usable and preferences never select a different language', async () => {
  for (const { id } of LANGUAGES) {
    let spoken
    const [locale, text] = CHANTS[id]
    const female = { lang: locale, name: 'Female voice' }
    globalThis.window = {
      SpeechSynthesisUtterance: class { constructor(value) { this.text = value } },
      speechSynthesis: {
        getVoices: () => [female, { lang: 'fr-FR', name: 'Male voice' }],
        speak: (utterance) => { spoken = utterance },
      },
    }
    try {
      const done = speakPhase(text, id, 0.5, () => {}, 'chant', 'male')
      assert.ok(done, id)
      assert.equal(spoken.voice, female)
      assert.equal(spoken.lang, locale)
      spoken.onend()
      await done
    } finally {
      delete globalThis.window
    }
  }
})

test('unsupported language uses an installed fallback voice', async () => {
  let spoken
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => [{ lang: 'en-US', name: 'Male David' }],
      speak: (utterance) => { spoken = utterance },
    },
  }
  try {
    const done = speakPhase(CHANTS.hi[1], 'hi', 0.5, () => {}, 'chant')
    assert.ok(done)
    assert.equal(spoken.lang, 'hi-IN')
    assert.equal(spoken.voice.name, 'Male David')
    spoken.onend()
    await done
  } finally {
    delete globalThis.window
  }
})

test('missing regional voices use an installed fallback voice', async () => {
  let spoken
  const fallback = { lang: 'en-IN', name: 'Rishi', default: true }
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => [fallback],
      speak: (utterance) => { spoken = utterance },
    },
  }
  try {
    for (const language of ['bn', 'te', 'mr', 'gu', 'kn', 'ml', 'pa', 'or', 'ur']) {
      const done = speakPhase(CHANTS[language][1], language, 0.5, () => {}, 'chant')
      assert.ok(done, language)
      assert.equal(spoken.voice, fallback, language)
      assert.equal(spoken.lang, CHANTS[language][0], language)
      spoken.onend()
      await done
    }
  } finally {
    delete globalThis.window
  }
})

test('speech can use a browser default when voice lists have not loaded', async () => {
  let spoken
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: { getVoices: () => [], speak: (utterance) => { spoken = utterance } },
  }
  try {
    const done = speakPhase('Police, catch the thief', 'en', 0.5, () => {}, 'chant')
    assert.equal(spoken.lang, 'en-IN')
    assert.equal(spoken.voice, undefined)
    assert.equal(spoken.volume, 0.7)
    spoken.onend()
    await done
  } finally {
    delete globalThis.window
  }
})

test('a paused speech engine resumes before the chant is queued', async () => {
  const calls = []
  let spoken
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      paused: true,
      getVoices: () => [{ lang: 'en-IN', name: 'Male Ravi' }],
      resume: () => calls.push('resume'),
      speak: (utterance) => { calls.push('speak'); spoken = utterance },
    },
  }
  try {
    const done = speakPhase(CHANTS.en[1], 'en', 0.6, () => {}, 'chant')
    assert.deepEqual(calls, ['resume', 'speak'])
    spoken.onend()
    await done
  } finally {
    delete globalThis.window
  }
})

test('mobile speech unlock is initiated once in the user gesture', () => {
  const spoken = []
  globalThis.window = {
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text } },
    speechSynthesis: { speak: (utterance) => spoken.push(utterance) },
  }
  try {
    unlockSpeech()
    unlockSpeech()
    assert.equal(spoken.length, 1)
    assert.equal(spoken[0].volume, 0)
  } finally {
    delete globalThis.window
  }
})

test('stalled speech reports an error and completes so chant fallback can play', async () => {
  const originalSetTimeout = globalThis.setTimeout
  const originalClearTimeout = globalThis.clearTimeout
  let timeout
  let cancelled = 0
  const errors = []
  globalThis.setTimeout = (callback) => { timeout = callback; return 1 }
  globalThis.clearTimeout = () => {}
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => [{ lang: 'en-IN', name: 'Male Ravi' }],
      speak: () => {},
      cancel: () => { cancelled += 1 },
    },
  }
  try {
    const done = speakPhase('chant', 'en', 0.5, (error) => errors.push(error), 'chant')
    timeout()
    timeout()
    await done
    assert.deepEqual(errors, ['speech-start-timeout'])
    assert.equal(cancelled, 1)
    stopChantVoice()
  } finally {
    globalThis.setTimeout = originalSetTimeout
    globalThis.clearTimeout = originalClearTimeout
    delete globalThis.window
  }
})

test('a late old timeout does not cancel a newer queued utterance', async () => {
  const originalSetTimeout = globalThis.setTimeout
  const originalClearTimeout = globalThis.clearTimeout
  const timers = []
  let cancelled = 0
  const spoken = []
  globalThis.setTimeout = (callback) => { timers.push(callback); return timers.length }
  globalThis.clearTimeout = () => {}
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => [{ lang: 'en-IN', name: 'Male Ravi' }],
      speak: (utterance) => spoken.push(utterance),
      cancel: () => { cancelled += 1 },
    },
  }
  try {
    const oldDone = speakPhase('old chant', 'en', 0.5, () => {}, 'chant')
    const oldTimeout = timers.shift()
    const newDone = speakPhase('new chant', 'en', 0.5, () => {}, 'chant')
    oldTimeout()
    assert.equal(cancelled, 1)
    assert.equal(spoken.length, 2)
    spoken[1].onend()
    await Promise.all([oldDone, newDone])
  } finally {
    stopChantVoice()
    globalThis.setTimeout = originalSetTimeout
    globalThis.clearTimeout = originalClearTimeout
    delete globalThis.window
  }
})

test('bundled voiceover uses a locale asset and audio playback', async () => {
  globalThis.window = {
    Audio: class {
      constructor(source) { this.src = source; this.volume = 1 }
      play() { return Promise.resolve() }
      pause() {}
    },
  }
  try {
    for (const { id } of LANGUAGES) {
      const source = bundledVoiceover(id, 'chant')
      assert.equal(source.startsWith('/voiceover/'), true, id)
      assert.equal(source.includes(`${id}-chant.`), true, id)
      const done = speakBundledVoiceover(id, 'chant', 0.5, () => {})
      assert.ok(done, id)
    }
  } finally {
    stopChantVoice()
    delete globalThis.window
  }
})

test('voices loaded asynchronously are used for the localized Rani call', async () => {
  let voices = []
  let changed
  let spoken
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => voices,
      addEventListener: (_, listener) => { changed = listener },
      speak: (utterance) => { spoken = utterance },
    },
  }
  try {
    prepareSpeechVoices()
    voices = [{ lang: 'hi-IN', name: 'Female Kalpana' }]
    changed()
    const done = speakRoleLine({ role: 'RANI', text: RANI_CALLS.hi, lang: 'hi', volume: 0.5, onError: () => {} })
    assert.equal(spoken.voice, voices[0])
    assert.equal(spoken.pitch, 1.32)
    assert.equal(spoken.rate, 0.95)
    spoken.onend()
    await done
  } finally {
    delete globalThis.window
  }
})

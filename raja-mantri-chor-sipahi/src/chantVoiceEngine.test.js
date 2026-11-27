import assert from 'node:assert/strict'
import test from 'node:test'
import { CHANTS, RANI_CALLS, prepareSpeechVoices, selectChantVoice, speakChant, speakPhase, speakRoleLine, unlockSpeech, stopChantVoice } from './chantVoiceEngine.js'
import { LANGUAGES } from './i18n/translations.js'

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
    assert.equal(speakPhase('chant', 'ta', 0.5, () => {}), null)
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
    assert.equal(spoken.text, CHANTS.bn[1])
    assert.equal(spoken.volume, 0.4)
    assert.equal(spoken.rate, 0.95)
    assert.equal(spoken.pitch, 1.05)
    assert.equal(speakChant('ta', 0.4, () => {}), false)
  } finally {
    delete globalThis.window
    delete globalThis.SpeechSynthesisUtterance
  }
})

test('Rani prefers a matching female voice and never selects a male fallback', () => {
  const male = { lang: 'hi-IN', name: 'Male Ravi' }
  const female = { lang: 'hi-IN', name: 'Lekha' }
  assert.equal(selectChantVoice([male, female], 'hi', 'rani'), female)
  assert.equal(selectChantVoice([male], 'hi', 'rani'), undefined)
  assert.equal(selectChantVoice([female, male], 'hi', 'raja'), male)
  const fallback = { lang: 'en-US', name: 'Samantha' }
  assert.equal(selectChantVoice([male, fallback], 'hi', 'rani'), fallback)
  assert.equal(selectChantVoice([female], 'hi', 'chant'), undefined)
  assert.equal(selectChantVoice([female, male], 'hi', 'chant'), male)
  assert.equal(selectChantVoice([female], 'hi', 'sipahi'), undefined)
  const unlabelled = { lang: 'hi-IN', name: 'Regional voice' }
  assert.equal(selectChantVoice([female, unlabelled], 'hi', 'chant'), unlabelled)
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

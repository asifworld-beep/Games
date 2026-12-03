import assert from 'node:assert/strict'
import test from 'node:test'
import { getDirection, LANGUAGES, translate, translateRole } from './translations.js'
import { VARIANT_TRANSLATIONS } from './variantTranslations.js'
import { VOICE_SETTINGS } from './voiceSettings.js'
import { DIALOG_ERRORS } from './dialogErrors.js'

test('exposes all requested Indian languages and RTL direction for Urdu', () => {
  assert.equal(LANGUAGES.length, 14)
  assert.ok(LANGUAGES.some(({ id }) => id === 'bho'))
  assert.notEqual(translateRole('bho', 'raja'), translateRole('en', 'raja'))
  assert.equal(getDirection('ur'), 'rtl')
  assert.equal(getDirection('hi'), 'ltr')
})

test('localizes a required guide label and all five role names in each language', () => {
  for (const { id } of LANGUAGES) {
    assert.ok(translate(id, 'guide'))
    for (const role of ['raja', 'rani', 'mantri', 'senapati', 'chor', 'sipahi']) {
      assert.ok(translateRole(id, role))
    }
  }
})

test('all languages describe Sipahi investigating the hidden Mantri and Chor', () => {
  for (const { id } of LANGUAGES) {
    assert.ok(translate(id, 'step3Body'))
    assert.ok(translate(id, 'step4Body'))
    assert.ok(translate(id, 'kingCallout'))
    assert.ok(translate(id, 'chant'))
    assert.ok(translate(id, 'fivePlayers'))
    assert.notEqual(translate(id, 'speechUnavailable'), 'speechUnavailable')
  }
})

test('English role labels use English names throughout the six roles', () => {
  const expected = { raja: 'King', rani: 'Queen', mantri: 'Minister', senapati: 'Commander', sipahi: 'Police', chor: 'Thief' }
  for (const [role, label] of Object.entries(expected)) assert.equal(translateRole('en', role), label)
  for (const key of ['whoIsChor', 'investigatorThinking', 'wrongTitle', 'variantReveal', 'variantInvestigation', 'variantScoring']) {
    assert.doesNotMatch(translate('en', key), /\b(?:Raja|Rani|Mantri|Senapati|Sipahi|Chor)\b/i)
  }
})

test('localizes core lobby, privacy, and accessibility text in every language', () => {
  for (const { id } of LANGUAGES) {
    if (id === 'en') continue
    for (const key of ['soloDescription', 'privacy', 'mute', 'unmute', 'preparing', 'privateChitReady', 'tapToPeek', 'arrestSuspect', 'memorizing']) {
      assert.notEqual(translate(id, key), translate('en', key), `${id} should translate ${key}`)
    }
  }
})

test('all supported languages have labels for the five courtyard themes', () => {
  for (const { id } of LANGUAGES) {
    for (const key of ['dawn', 'himalayan', 'emerald', 'sandstone', 'sapphire']) {
      assert.notEqual(translate(id, key), key, `${id} is missing ${key}`)
      if (id !== 'en' && id !== 'hinglish') assert.notEqual(translate(id, key), translate('en', key))
    }
  }
})

test('all supported languages include the new variant rules and commander role', () => {
  for (const { id } of LANGUAGES) {
    assert.equal(VARIANT_TRANSLATIONS[id]?.length, 5)
    assert.equal(VOICE_SETTINGS[id]?.length, 5)
    assert.equal(DIALOG_ERRORS[id]?.length, 3)
    for (const key of ['variantIntro', 'variantReveal', 'variantInvestigation', 'variantScoring', 'sixPlayers']) {
      assert.notEqual(translate(id, key), key, `${id} is missing ${key}`)
    }
    assert.ok(translateRole(id, 'senapati'))
  }
})

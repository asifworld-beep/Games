import assert from 'node:assert/strict'
import test from 'node:test'
import { createGame, gameReducer, ROLE } from './game.js'
import { MultiplayerManager } from './network/multiplayerManager.js'

test('multiplayer reveals only the accused before the remaining suspect', () => {
  const roles = { [ROLE.RAJA]: 'you', [ROLE.MANTRI]: 'mira', [ROLE.CHOR]: 'asha', [ROLE.SIPAHI]: 'kabir' }
  let game = gameReducer(createGame(), { type: 'START_ROUND', roles })
  for (const action of [
    { type: 'FINISH_SHUFFLE' },
    { type: 'OPEN_PRIVATE', playerId: 'you' },
    { type: 'PEEK_PRIVATE', playerId: 'you' },
    { type: 'REVEAL_KING' }, { type: 'ADVANCE_REVEAL' },
    { type: 'REVEAL_SIPAHI' }, { type: 'ADVANCE_REVEAL' },
    { type: 'BEGIN_INVESTIGATION' }, { type: 'GUESS', playerId: 'mira' },
  ]) game = gameReducer(game, action)

  const manager = new MultiplayerManager()
  manager.isHost = true
  manager.localPlayer = { id: 'host' }
  manager.players = [{ id: 'you', human: true }]
  let message
  manager.sendTo = (_, data) => { message = data }
  manager.publishGame(game)
  assert.equal(message.game.roles.mantri, 'mira')
  assert.equal(message.game.roles.chor, undefined)
  assert.ok(message.game.players.every(({ score }) => score === 0))
  assert.ok(message.game.players.every(({ roundPoints }) => roundPoints === 0))

  game = gameReducer(game, { type: 'ADVANCE_REVEAL' })
  manager.publishGame(game)
  assert.equal(message.game.roles.chor, 'asha')
  assert.ok(message.game.players.every(({ roundPoints }) => roundPoints === 0))
  game = gameReducer(game, { type: 'ADVANCE_REVEAL' })
  manager.publishGame(game)
  assert.deepEqual(Object.fromEntries(message.game.players.map(({ id, roundPoints }) => [id, roundPoints])), {
    you: 1000, mira: 800, kabir: 0, asha: 500,
  })

  game = gameReducer(game, { type: 'RESTART' })
  manager.publishGame(game)
  assert.deepEqual(message.game.roles, {})
  assert.equal(message.game.phase, 'lobby')
  assert.ok(message.game.players.every(({ score, roundPoints }) => score === 0 && roundPoints === 0))
})

test('online rooms fail fast with a clear message on insecure non-local origins', async () => {
  const originalWindow = globalThis.window
  globalThis.window = { isSecureContext: false }
  try {
    const manager = new MultiplayerManager()
    await assert.rejects(
      manager.joinRoom('ABC123', { name: 'Guest' }),
      /Online rooms require HTTPS/,
    )
    assert.equal(manager.peer, null)
  } finally {
    if (originalWindow === undefined) delete globalThis.window
    else globalThis.window = originalWindow
  }
})

test('six-player online states keep every unaccused suspect role private', () => {
    const players = Array.from({ length: 6 }, (_, index) => ({ id: `p${index}`, name: `P${index}`, human: false }))
    const roles = { raja: 'p0', rani: 'p1', mantri: 'p2', senapati: 'p3', sipahi: 'p4', chor: 'p5' }
    let game = gameReducer(createGame(players), { type: 'START_ROUND', roles })
    for (const type of ['FINISH_SHUFFLE', 'REVEAL_KING', 'ADVANCE_REVEAL', 'REVEAL_SIPAHI', 'ADVANCE_REVEAL', 'BEGIN_INVESTIGATION']) {
      game = gameReducer(game, { type })
    }
    const manager = new MultiplayerManager()
    manager.isHost = true
    manager.setMaxPlayers(6)
    assert.equal(manager.maxPlayers, 6)
    manager.localPlayer = { id: 'host' }
    manager.players = [{ id: 'p4', human: true }]
    let sent
    manager.sendTo = (_, message) => { sent = message.game }
    manager.publishGame(game)
    assert.deepEqual(sent.roles, { raja: 'p0', sipahi: 'p4' })
    assert.equal(sent.suspectPlayerIds.length, 4)
    game = gameReducer(game, { type: 'GUESS', playerId: 'p3' })
    manager.publishGame(game)
    assert.equal(sent.roles.senapati, 'p3')
    assert.equal(sent.roles.rani, undefined)
    assert.equal(sent.roles.chor, undefined)
})

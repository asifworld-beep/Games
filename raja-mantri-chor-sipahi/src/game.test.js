import assert from 'node:assert/strict'
import test from 'node:test'
import {
  chooseBotGuess,
  createGame,
  dealRoles,
  gameReducer,
  getLeaderboard,
  getPlayerSeat,
  getRoleForPlayer,
  ROLE,
} from './game.js'

const fixedRoles = {
  [ROLE.RAJA]: 'you',
  [ROLE.MANTRI]: 'mira',
  [ROLE.CHOR]: 'asha',
  [ROLE.SIPAHI]: 'kabir',
}

function reachGuessPhase(roles = fixedRoles) {
  let state = gameReducer(createGame(), { type: 'START_ROUND', roles })
  state = gameReducer(state, { type: 'FINISH_SHUFFLE' })
  state = gameReducer(state, { type: 'OPEN_PRIVATE', playerId: 'you' })
  state = gameReducer(state, { type: 'PEEK_PRIVATE', playerId: 'you' })
  state = gameReducer(state, { type: 'REVEAL_KING' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  state = gameReducer(state, { type: 'REVEAL_SIPAHI' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  state = gameReducer(state, { type: 'BEGIN_INVESTIGATION' })
  return state
}

function reachFivePlayerGuessPhase(guessPlayerId) {
  const players = [
    ...createGame().players.map((player) => ({ ...player, human: false })),
    { id: 'neel', name: 'Neel', initials: 'N', color: '#d5a566', seat: 'southwest', human: false },
  ]
  const roles = {
    [ROLE.RAJA]: 'you',
    [ROLE.RANI]: 'mira',
    [ROLE.MANTRI]: 'kabir',
    [ROLE.CHOR]: 'asha',
    [ROLE.SIPAHI]: 'neel',
  }
  let state = gameReducer(createGame(players), { type: 'START_ROUND', roles })
  state = gameReducer(state, { type: 'FINISH_SHUFFLE' })
  state = gameReducer(state, { type: 'REVEAL_KING' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  state = gameReducer(state, { type: 'REVEAL_SIPAHI' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  state = gameReducer(state, { type: 'BEGIN_INVESTIGATION' })
  state = gameReducer(state, { type: 'GUESS', playerId: guessPlayerId })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  return gameReducer(state, { type: 'ADVANCE_REVEAL' })
}

test('deals one unique role to each of the four players', () => {
  const roles = dealRoles(() => 0)
  assert.equal(Object.keys(roles).length, 4)
  assert.equal(new Set(Object.values(roles)).size, 4)
  assert.deepEqual(new Set(Object.values(roles)), new Set(['you', 'mira', 'kabir', 'asha']))
  assert.equal(roles[ROLE.RANI], undefined)
})

test('deals the Rani role only in five-player games', () => {
  const players = [...createGame().players, { ...createGame().players[0], id: 'neel' }]
  const roles = dealRoles(players, () => 0)
  assert.equal(Object.keys(roles).length, 5)
  assert.equal(new Set(Object.values(roles)).size, 5)
  assert.deepEqual(new Set(Object.keys(roles)), new Set([ROLE.RAJA, ROLE.RANI, ROLE.MANTRI, ROLE.CHOR, ROLE.SIPAHI]))
})

test('arranges five seats symmetrically and keeps the four-player layout', () => {
  assert.deepEqual(
    Array.from({ length: 4 }, (_, index) => getPlayerSeat(index, 4)),
    ['south', 'west', 'north', 'east'],
  )
  const fivePlayers = [...createGame().players, { ...createGame().players[0], id: 'neel' }]
  assert.deepEqual(
    createGame(fivePlayers).players.map(({ seat }) => seat),
    ['north', 'northeast', 'southeast', 'southwest', 'northwest'],
  )
})

test('keeps Mantri and Chor hidden while Raja and Sipahi reveal in four-player mode', () => {
  let state = gameReducer(createGame(), { type: 'START_ROUND', roles: fixedRoles })
  assert.equal(state.phase, 'shuffle')
  assert.equal(gameReducer(state, { type: 'OPEN_PRIVATE', playerId: 'you' }), state)
  state = gameReducer(state, { type: 'FINISH_SHUFFLE' })
  assert.equal(state.phase, 'private-peek')
  assert.equal(state.investigatorRole, 'SIPAHI')
  assert.deepEqual(state.suspectRoles, ['MANTRI', 'CHOR'])
  assert.equal(getRoleForPlayer(state, 'you'), null)

  assert.equal(gameReducer(state, { type: 'PEEK_PRIVATE', playerId: 'you' }), state)
  state = gameReducer(state, { type: 'OPEN_PRIVATE', playerId: 'you' })
  state = gameReducer(state, { type: 'PEEK_PRIVATE', playerId: 'you' })
  assert.equal(state.phase, 'reveal-king')
  assert.equal(getRoleForPlayer(state, 'you'), null)
  state = gameReducer(state, { type: 'REVEAL_KING' })
  assert.equal(state.phase, 'king-revealed')
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  assert.equal(state.phase, 'reveal-sipahi')
  assert.equal(getRoleForPlayer(state, 'you').name, 'Raja')
  assert.equal(getRoleForPlayer(state, 'mira'), null)

  state = gameReducer(state, { type: 'REVEAL_SIPAHI' })
  assert.equal(state.phase, 'sipahi-revealed')
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  assert.equal(state.phase, 'chant')
  assert.equal(getRoleForPlayer(state, 'kabir').name, 'Sipahi')
  assert.equal(getRoleForPlayer(state, 'mira'), null)
  assert.equal(getRoleForPlayer(state, 'asha'), null)
  state = gameReducer(state, { type: 'BEGIN_INVESTIGATION' })
  assert.equal(state.phase, 'guess')
  assert.equal(gameReducer(state, { type: 'GUESS', playerId: 'you' }), state)
})

test('five-player reveal sequence keeps Rani hidden with three suspects', () => {
  const fivePlayerDefs = [...createGame().players, { ...createGame().players[0], id: 'neel', human: false }]
  const roles = {
    [ROLE.RAJA]: 'you',
    [ROLE.RANI]: 'mira',
    [ROLE.MANTRI]: 'kabir',
    [ROLE.CHOR]: 'asha',
    [ROLE.SIPAHI]: 'neel',
  }
  let state = gameReducer(createGame(fivePlayerDefs), { type: 'START_ROUND', roles })
  state = gameReducer(state, { type: 'FINISH_SHUFFLE' })
  state = gameReducer(state, { type: 'OPEN_PRIVATE', playerId: 'you' })
  state = gameReducer(state, { type: 'PEEK_PRIVATE', playerId: 'you' })
  state = gameReducer(state, { type: 'REVEAL_KING' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  assert.equal(state.phase, 'reveal-sipahi')
  state = gameReducer(state, { type: 'REVEAL_SIPAHI' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  assert.equal(state.phase, 'chant')
  assert.deepEqual(new Set(state.revealedPlayers), new Set(['you', 'neel']))
  assert.equal(getRoleForPlayer(state, 'mira'), null)
  assert.deepEqual(new Set(state.suspectPlayerIds), new Set(['mira', 'kabir', 'asha']))
  assert.equal(getRoleForPlayer(state, 'kabir'), null)
  assert.equal(getRoleForPlayer(state, 'asha'), null)
})

test('six-player mode supports four suspects and awards correct and false accusation scores', () => {
  const players = Array.from({ length: 6 }, (_, index) => ({
    id: `p${index}`, name: `Player ${index}`, human: false, color: '#123456',
  }))
  const roles = {
    [ROLE.RAJA]: 'p0', [ROLE.RANI]: 'p1', [ROLE.MANTRI]: 'p2',
    [ROLE.SENAPATI]: 'p3', [ROLE.SIPAHI]: 'p4', [ROLE.CHOR]: 'p5',
  }
  assert.deepEqual(new Set(Object.keys(dealRoles(players, () => 0))), new Set(Object.values(ROLE)))
  let state = gameReducer(createGame(players), { type: 'START_ROUND', roles })
  for (const action of ['FINISH_SHUFFLE', 'REVEAL_KING', 'ADVANCE_REVEAL', 'REVEAL_SIPAHI', 'ADVANCE_REVEAL', 'BEGIN_INVESTIGATION']) {
    state = gameReducer(state, { type: action })
  }
  assert.deepEqual(state.revealedPlayers, ['p0', 'p4'])
  assert.deepEqual(state.suspectPlayerIds, ['p1', 'p2', 'p3', 'p5'])
  for (const [value, expected] of [[0, 'p5'], [0.61, 'p1'], [0.75, 'p2'], [0.99, 'p3']]) {
    assert.equal(chooseBotGuess(state, () => value), expected)
  }
  for (const accused of state.suspectPlayerIds) {
    let result = gameReducer(state, { type: 'GUESS', playerId: accused })
    assert.equal(result.phase, 'reveal-accused')
    result = gameReducer(result, { type: 'ADVANCE_REVEAL' })
    result = gameReducer(result, { type: 'ADVANCE_REVEAL' })
    assert.deepEqual(result.players.map(({ score }) => score), accused === 'p5'
      ? [1000, 900, 800, 600, 500, 0] : [1000, 900, 800, 600, 0, 500])
  }
  assert.equal(gameReducer(state, { type: 'GUESS', playerId: 'p0' }), state)
})

test('local players must privately pass through each chit before public roles are revealed', () => {
  const players = createGame().players.map((player) => ({ ...player, human: true }))
  let state = gameReducer(createGame(), { type: 'CONFIGURE_GAME', players, roundLimit: 3, mode: 'local' })
  state = gameReducer(state, { type: 'START_ROUND', roles: fixedRoles })
  state = gameReducer(state, { type: 'FINISH_SHUFFLE' })
  assert.deepEqual(state.privatePeekQueue, ['you', 'mira', 'kabir', 'asha'])
  assert.equal(gameReducer(state, { type: 'PEEK_PRIVATE', playerId: 'mira' }), state)

  for (const playerId of ['you', 'mira', 'kabir']) {
    state = gameReducer(state, { type: 'OPEN_PRIVATE', playerId })
    state = gameReducer(state, { type: 'PEEK_PRIVATE', playerId })
    assert.equal(state.phase, 'private-peek')
  }
  state = gameReducer(state, { type: 'OPEN_PRIVATE', playerId: 'asha' })
  state = gameReducer(state, { type: 'PEEK_PRIVATE', playerId: 'asha' })
  assert.equal(state.phase, 'reveal-king')
  assert.deepEqual(state.revealedPlayers, [])
})

test('awards role points when Sipahi correctly arrests Chor', () => {
  let state = reachGuessPhase()
  assert.equal(gameReducer(state, { type: 'SELECT_SUSPECT', playerId: 'you' }), state)
  state = gameReducer(state, { type: 'SELECT_SUSPECT', playerId: 'asha' })
  assert.equal(state.phase, 'guess')
  assert.equal(state.targetedPlayerId, 'asha')
  state = gameReducer(state, { type: 'GUESS', playerId: 'asha' })
  assert.equal(state.phase, 'reveal-accused')
  assert.equal(getRoleForPlayer(state, 'asha').name, 'Chor')
  assert.equal(getRoleForPlayer(state, 'mira'), null)
  assert.ok(state.players.every(({ score }) => score === 0))
  assert.ok(state.players.every(({ roundPoints }) => roundPoints === 0))
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  assert.equal(state.phase, 'reveal-remaining')
  assert.equal(getRoleForPlayer(state, 'mira').name, 'Mantri')
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  assert.equal(state.phase, 'result')
  assert.equal(state.guessWasCorrect, true)
  assert.deepEqual(
    Object.fromEntries(state.players.map(({ id, score }) => [id, score])),
    { you: 1000, mira: 800, kabir: 500, asha: 0 },
  )
  assert.deepEqual(
    Object.fromEntries(state.players.map(({ id, roundPoints }) => [id, roundPoints])),
    { you: 1000, mira: 800, kabir: 500, asha: 0 },
  )
  assert.equal(getRoleForPlayer(state, 'asha').name, 'Chor')
})

test('transfers only Sipahi points to Chor after a wrong arrest', () => {
  let state = reachGuessPhase()
  const guessPhase = state
  state = gameReducer(state, { type: 'GUESS', playerId: 'mira' })
  assert.equal(getRoleForPlayer(state, 'asha'), null)
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  state = gameReducer(state, { type: 'ADVANCE_REVEAL' })
  const result = state
  assert.equal(result.guessWasCorrect, false)
  assert.equal(result.players.find(({ id }) => id === 'mira').score, 800)
  assert.equal(result.players.find(({ id }) => id === 'kabir').score, 0)
  assert.equal(result.players.find(({ id }) => id === 'asha').score, 500)
  assert.deepEqual(
    Object.fromEntries(result.players.map(({ id, roundPoints }) => [id, roundPoints])),
    { you: 1000, mira: 800, kabir: 0, asha: 500 },
  )
  const next = gameReducer(result, { type: 'START_ROUND', roles: fixedRoles })
  assert.ok(next.players.every(({ roundPoints }) => roundPoints === 0))
  assert.deepEqual(next.players.map(({ score }) => score), result.players.map(({ score }) => score))
  assert.equal(gameReducer(guessPhase, { type: 'GUESS', playerId: 'you' }), guessPhase)
  assert.equal(gameReducer(result, { type: 'GUESS', playerId: 'asha' }), result)
  assert.equal(gameReducer(result, { type: 'REVEAL_KING' }), result)
})

test('five-player scoring preserves Rani and Mantri points and transfers Sipahi points only', () => {
  const correct = reachFivePlayerGuessPhase('asha')
  assert.deepEqual(
    Object.fromEntries(correct.players.map(({ id, score }) => [id, score])),
    { you: 1000, mira: 900, kabir: 800, asha: 0, neel: 500 },
  )

  const wrong = reachFivePlayerGuessPhase('kabir')
  assert.deepEqual(
    Object.fromEntries(wrong.players.map(({ id, score }) => [id, score])),
    { you: 1000, mira: 900, kabir: 800, asha: 500, neel: 0 },
  )
  const accusedRani = reachFivePlayerGuessPhase('mira')
  assert.equal(accusedRani.guessWasCorrect, false)
  assert.equal(accusedRani.players.find(({ id }) => id === 'mira').score, 900)
  assert.deepEqual(
    Object.fromEntries(wrong.players.map(({ id, roundPoints }) => [id, roundPoints])),
    { you: 1000, mira: 900, kabir: 800, asha: 500, neel: 0 },
  )
})

test('bot guessing only selects an eligible player', () => {
  const state = reachGuessPhase({
    [ROLE.RAJA]: 'mira',
    [ROLE.MANTRI]: 'kabir',
    [ROLE.CHOR]: 'asha',
    [ROLE.SIPAHI]: 'you',
  })
  assert.equal(chooseBotGuess(state, () => 0), null)

  const botInvestigator = reachGuessPhase({
    [ROLE.RAJA]: 'mira',
    [ROLE.MANTRI]: 'asha',
    [ROLE.CHOR]: 'you',
    [ROLE.SIPAHI]: 'kabir',
  })
  assert.equal(chooseBotGuess(botInvestigator, () => 0), 'you')
  assert.equal(chooseBotGuess(botInvestigator, () => 0.99), 'asha')
})

test('leaderboard shares ranks for ties and restart clears all game state', () => {
  const players = createGame().players.map((player, index) => ({
    ...player,
    score: index < 2 ? 10 : 0,
  }))
  const ranks = getLeaderboard(players).map(({ id, rank }) => [id, rank])
  assert.deepEqual(ranks, [['you', 1], ['mira', 1], ['kabir', 3], ['asha', 3]])

  let finished = { ...reachGuessPhase(), roundLimit: 1 }
  finished = gameReducer(finished, { type: 'GUESS', playerId: 'asha' })
  finished = gameReducer(finished, { type: 'ADVANCE_REVEAL' })
  finished = gameReducer(finished, { type: 'ADVANCE_REVEAL' })
  assert.equal(finished.isComplete, true)
  assert.equal(gameReducer(finished, { type: 'START_ROUND', roles: fixedRoles }), finished)
  assert.equal(finished.players.find(({ id }) => id === 'you').score, 1000)
  const restarted = gameReducer(finished, { type: 'RESTART', players, roundLimit: 3, mode: 'local' })
  assert.equal(restarted.phase, 'lobby')
  assert.equal(restarted.roundNumber, 0)
  assert.equal(restarted.roles, null)
  assert.equal(restarted.roundLimit, 3)
  assert.equal(restarted.mode, 'local')
  assert.deepEqual(restarted.revealedPlayers, [])
  assert.equal(restarted.guessedPlayerId, null)
  assert.ok(restarted.players.every(({ score }) => score === 0))
  assert.ok(restarted.players.every(({ roundPoints }) => roundPoints === 0))
})

test('supports custom round counts and changes disconnected players to bots', () => {
  const players = createGame().players.map((player) => ({ ...player, human: player.id === 'mira' }))
  let state = gameReducer(createGame(), {
    type: 'CONFIGURE_GAME',
    players,
    roundLimit: 3,
    mode: 'solo',
    difficulty: 'mastermind',
  })
  assert.equal(state.roundLimit, 3)
  assert.equal(state.difficulty, 'mastermind')
  state = gameReducer(state, { type: 'REPLACE_DISCONNECTED_PLAYER', playerId: 'mira' })
  assert.equal(state.players.find(({ id }) => id === 'mira').human, false)
  assert.match(state.players.find(({ id }) => id === 'mira').name, /\(Bot\)$/)
})

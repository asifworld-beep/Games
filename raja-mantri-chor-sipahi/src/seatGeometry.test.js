import test from 'node:test'
import assert from 'node:assert/strict'
import { getPlayerSeat } from './game.js'
import { SIX_PLAYER_SEATS, SIX_PLAYER_CHITS } from './seatGeometry.js'

test('six seats and their chits form evenly spaced concentric rings', () => {
  const seats = Array.from({ length: 6 }, (_, index) => getPlayerSeat(index, 6))
  const positions = seats.map((seat) => SIX_PLAYER_SEATS[seat])
  for (const [index, position] of positions.entries()) {
    const next = positions[(index + 1) % positions.length]
    assert.ok(Math.abs(Math.hypot(position[0], position[2]) - 2.7) < 1e-8)
    assert.ok(Math.abs(Math.hypot(position[0] - next[0], position[2] - next[2]) - 2.7) < 1e-8)
    const chit = SIX_PLAYER_CHITS[seats[index]]
    if (chit) {
      assert.ok(Math.abs(Math.hypot(chit.position[0], chit.position[2]) - 1.22) < 1e-8)
      assert.ok(Math.abs(position[0] * chit.position[2] - position[2] * chit.position[0]) < 1e-8)
    }
  }
})

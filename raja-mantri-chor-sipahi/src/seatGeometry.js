const radius = 2.7
const diagonal = radius * Math.sqrt(3) / 2
const chitRadius = 1.22
const chitDiagonal = chitRadius * Math.sqrt(3) / 2

export const SIX_PLAYER_SEATS = {
  north: [0, 0, -radius],
  'hex-northeast': [diagonal, 0, -radius / 2],
  'hex-southeast': [diagonal, 0, radius / 2],
  south: [0, 0, radius],
  'hex-southwest': [-diagonal, 0, radius / 2],
  'hex-northwest': [-diagonal, 0, -radius / 2],
}

export const SIX_PLAYER_CHITS = {
  'hex-northeast': { position: [chitDiagonal, 0.84, -chitRadius / 2], yaw: -Math.PI * 2 / 3 },
  'hex-southeast': { position: [chitDiagonal, 0.84, chitRadius / 2], yaw: -Math.PI / 3 },
  'hex-southwest': { position: [-chitDiagonal, 0.84, chitRadius / 2], yaw: Math.PI / 3 },
  'hex-northwest': { position: [-chitDiagonal, 0.84, -chitRadius / 2], yaw: Math.PI * 2 / 3 },
}

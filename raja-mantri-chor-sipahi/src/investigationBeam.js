export function getInvestigationBeamTargets(phase, suspects, hoveredId, selectedId) {
  if (phase !== 'guess' || !suspects.length) return []
  if (suspects.includes(hoveredId)) return [hoveredId]
  if (suspects.includes(selectedId)) return [selectedId]
  return suspects
}

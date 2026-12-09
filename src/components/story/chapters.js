// One scroll timeline (0 → 1) drives the whole hero journey.
// `start` is where a chapter becomes active, `position` is where a chapter jump lands
// (and the frame the still view shows). Captions are short, newly drafted beat labels.
export const chapters = [
  { label: 'Property', short: 'Property', position: 0, start: 0, image: 'residence',
    alt: 'Miniature Maple House with a cracked ground-floor window.' },
  { label: 'Issue spotted', short: 'Issue', position: .16, start: .085, image: 'window',
    eyebrow: 'Issue spotted', title: 'A window cracks at Maple House.',
    body: 'The living-room pane in Unit 2B needs repair.',
    alt: 'Close view of the fractured pane in the living-room window.' },
  { label: 'Tenant calls', short: 'Call', position: .305, start: .19, image: 'window',
    eyebrow: 'Tenant calls Simplr', title: 'Maya calls. Simplr answers.',
    body: 'The AI assistant picks up at any hour and captures the details.',
    alt: 'Maya, the tenant, calls Simplr on her phone in front of the house.' },
  { label: 'Work order', short: 'Work order', position: .405, start: .335, image: 'window',
    eyebrow: 'Work order created', title: 'The call becomes a work order.',
    body: 'The transcript turns into a structured request, linked to the unit and the tenant.',
    alt: 'The call transcript becomes a work order sheet.' },
  { label: 'In transit', short: 'Transit', position: .52, start: .44, image: 'residence',
    eyebrow: 'Sent for review', title: 'The details travel together.',
    body: 'The same sheet folds into a paper plane and heads to the asset manager. Nothing is retyped.',
    alt: 'The work order folds into a paper plane and flies down to the office.' },
  { label: 'Approval', short: 'Approval', position: .672, start: .575, image: 'office',
    eyebrow: 'Human approval', title: 'A person approves the repair.',
    body: 'The asset manager reviews the work order and stamps it approved before any work starts.',
    alt: 'The asset manager stamps the work order approved at the desk.' },
  { label: 'Repaired', short: 'Repaired', position: .855, start: .755, image: 'complete',
    eyebrow: 'Repair completed', title: 'Back to Maple House.',
    body: 'The technician finds the job in the Simplr technician app, fits the new pane and sends it for sign-off.',
    alt: 'Maya and the technician stand beside the house with a newly glazed window.' },
  { label: 'Overview', short: 'Overview', position: 1, start: .9, image: 'residence',
    alt: 'Maple House, repaired, back in the hero.' },
]

export const clamp = value => Math.min(1, Math.max(0, value))
export function ramp(start, end, progress) {
  const t = clamp((progress - start) / (end - start))
  return t * t * (3 - 2 * t)
}

// How far the stage has travelled from its docked hero slot (0) to the centred stage (1).
export const centred = p => ramp(.03, .125, p) * (1 - ramp(.885, .975, p))

// The prerendered fallback film follows the original, shorter camera path.
// Map the new timeline onto it so devices without WebGL still see matching beats.
const legacy = [[0, 0], [.035, 0], [.13, .174], [.33, .29], [.47, .35], [.58, .594], [.60, .614], [.63, .679], [.66, .716], [.70, .744], [.75, .816], [.84, .958], [1, 1]]
export function toLegacy(p) {
  for (let i = 1; i < legacy.length; i++) {
    const [a, la] = legacy[i - 1], [b, lb] = legacy[i]
    if (p <= b) return la + (lb - la) * clamp((p - a) / (b - a))
  }
  return 1
}

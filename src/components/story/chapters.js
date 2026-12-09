export const chapters = [
  { label: 'Property', position: 0, start: 0, image: 'residence', alt: 'Miniature Maple House with a cracked ground-floor window.' },
  { label: 'Issue logged', position: .24, start: .125, image: 'window', title: 'A window needs repair.', body: 'Maya reports a cracked living-room window at Maple House. Her note stays with the unit and the work order.', alt: 'Close view of the fractured pane in the living-room window.' },
  { label: 'In transit', position: .535, start: .395, image: 'residence', title: 'The details travel together.', body: 'The request folds into a paper plane, carrying the tenant’s note and property details to the asset manager.', alt: 'The work order folds into a letter and then a paper plane.' },
  { label: 'Approval', position: .735, start: .616, image: 'office', title: 'A clear handoff.', body: 'The asset manager opens the request, approves the repair, and passes the work order to the technician.', alt: 'The asset manager approves the work order at a desk and hands it to the technician.' },
  { label: 'Completed', position: .985, start: .86, image: 'complete', title: 'Back to Maple House.', body: 'With the new pane in place, Maya and the technician review the repair together.', alt: 'Maya and the technician stand beside the house with tools and a newly glazed window.' },
]
export const clamp = value => Math.min(1, Math.max(0, value))
export function ramp(start, end, progress) {
  const t = clamp((progress - start) / (end - start))
  return t * t * (3 - 2 * t)
}

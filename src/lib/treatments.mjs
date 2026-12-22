// Fictional notes and fixed AI-assisted annotations, authored for this demonstration.
// The target is Dressing A on the named wound at the current visit or since the prior one.
export const cases = [
  {
    wound: 'Left heel',
    notes: [
      { text: 'Left heel unchanged. Dressing A ordered for next week.', evidence: 'ordered for next week', label: 'Plan' },
      { text: 'Left heel cleaned. Dressing A applied in clinic today.', evidence: 'applied in clinic today', label: 'Clinic' },
      { text: 'Patient reports using Dressing A on the left heel at home since the last visit.', evidence: 'reports using Dressing A', label: 'Home' },
      { text: 'Left heel measured today. No treatment history recorded.', evidence: 'No treatment history recorded', label: 'Unknown' },
      { text: 'Patient did not use Dressing A this week. Shipment delayed.', evidence: 'did not use Dressing A', label: 'No use' },
      { text: 'Nurse placed Dressing A over the left heel during this visit.', evidence: 'placed Dressing A over the left heel', label: 'Clinic' },
    ],
  },
  {
    wound: 'Right toe',
    notes: [
      { text: 'Dressing A placed on the left heel. Right toe covered with gauze.', evidence: 'on the left heel', label: 'Other wound' },
      { text: 'Right toe reviewed. Patient unsure if the home dressing was Dressing A.', evidence: 'unsure if the home dressing was Dressing A', label: 'Unknown' },
      { text: 'Right toe measured. Continue gauze.', evidence: 'Continue gauze', label: 'Other product' },
      { text: 'Right toe cleaned and covered with Dressing A in clinic.', evidence: 'covered with Dressing A in clinic', label: 'Clinic' },
      { text: 'Patient used Dressing A twice on the right toe at home this week.', evidence: 'used Dressing A twice', label: 'Home' },
      { text: 'Patient confirms no Dressing A since the previous visit. Gauze today.', evidence: 'no Dressing A since the previous visit', label: 'No use' },
    ],
  },
  {
    wound: 'Left forefoot',
    notes: [
      { text: 'Consider Dressing A for the left forefoot if available.', evidence: 'Consider Dressing A', label: 'Plan' },
      { text: 'Dressing A applied to the left forefoot by clinic staff today.', evidence: 'applied to the left forefoot by clinic staff today', label: 'Clinic' },
      { text: 'Dressing A applied at last week’s visit. No treatment recorded today.', evidence: 'at last week’s visit', label: 'Prior visit' },
      { text: 'Dressing A remains on the supply list. No confirmation of use.', evidence: 'No confirmation of use', label: 'Unknown' },
      { text: 'Left forefoot unchanged. Patient forgot the name of the dressing.', evidence: 'forgot the name', label: 'Unknown' },
      { text: 'Left forefoot reassessed. No product details available.', evidence: 'No product details available', label: 'Unknown' },
    ],
  },
];

export const rules = [
  {
    name: 'Any mention',
    description: 'Count every note that names Dressing A, including orders, denials and references to another wound.',
    matches: note => /\bdressing a\b/i.test(note.text),
  },
  {
    name: 'Clinic or home',
    description: 'Count visits with a clinic application or a report of home use on this wound since the previous visit.',
    matches: note => note.label === 'Clinic' || note.label === 'Home',
  },
  {
    name: 'Clinic only',
    description: 'Count only visits where staff documented applying Dressing A to this wound that day.',
    matches: note => note.label === 'Clinic',
  },
];

export function summarize(rule) {
  const counts = cases.map(item => item.notes.filter(rule.matches).length);
  return { counts, eligible: counts.filter(n => n >= 2).length };
}

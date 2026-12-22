// A planning checklist for a fictional site. Unknown items stay open.
// A confirmed item is a reader's assertion, never a verified data-quality score.
export const checks = {
  rights: {
    name: 'Permission for the intended use',
    detail: 'The team has confirmed who may use the records, for what purpose and under which conditions.',
    action: 'Confirm permissions with the data steward before accessing any records.',
  },
  wound: {
    name: 'The same wound across visits',
    detail: 'Stable patient and wound identifiers connect dated encounters. Two ulcers on one foot stay distinct.',
    action: 'Trace a sample of wounds across visits, including cases with more than one ulcer.',
  },
  product: {
    name: 'Application, product and date',
    detail: 'Product names are consistent. Each application can be distinguished from an order or a reference to an earlier visit.',
    action: 'Check product codes against the source notes. Review a sample of any labels extracted by AI.',
  },
  closure: {
    name: 'A consistent definition of closure',
    detail: 'Each site uses the same documented endpoint and records the date. A final visit alone cannot establish closure.',
    action: 'Agree on a definition of closure and check how each site records it.',
  },
  followup: {
    name: 'Follow-up through week 12',
    detail: 'The start date is defined the same way in both groups. The team can identify missing outcomes and early departures.',
    action: 'Count missing outcomes by group from a common start date and test how they could change the comparison.',
  },
  baseline: {
    name: 'Why each treatment was chosen',
    detail: 'Records include pre-treatment differences such as wound size, duration and severity that could affect the comparison.',
    action: 'Review how clinicians chose each product. Check baseline differences and plan how to address them.',
  },
  return: {
    name: 'Six months of observation after closure',
    detail: 'The team can distinguish a recurrence from a new wound and tell who was still under observation.',
    action: 'Check how many people were followed after closure. Plan how to identify care elsewhere and distinguish new wounds.',
  },
};

export const questions = [
  {
    id: 'comparison',
    title: 'Did more wounds close by week 12 with Dressing A or B?',
    needs: ['rights', 'wound', 'product', 'closure', 'followup', 'baseline'],
    limit: 'A difference in closure rates could reflect who received each product. A causal claim needs a separate study design and assumptions.',
    next: 'Write a comparison protocol and test it on a small sample before commissioning the full analysis.',
  },
  {
    id: 'applications',
    title: 'Which wounds received Dressing A in clinic at least twice?',
    needs: ['rights', 'wound', 'product'],
    limit: 'These records can describe documented clinic use. They leave open what patients used at home.',
    next: 'Compare the visit counts against a manual review, including notes that mention more than one wound.',
  },
  {
    id: 'recurrence',
    title: 'How often did the same wound reopen within six months?',
    needs: ['rights', 'wound', 'closure', 'return'],
    limit: 'Someone who never returned might have stayed well, gone elsewhere or stopped seeking care.',
    next: 'Pilot follow-up on a sample of closed wounds and examine the cases you lost track of.',
  },
];

export const example = ['rights', 'wound', 'product', 'closure'];

export function assess(question, confirmed) {
  const open = question.needs.filter(key => !confirmed.includes(key));
  const status = open.includes('rights') ? 'Check permissions first'
    : open.length ? 'Resolve the gaps first' : 'Ready for a pilot check';
  return {
    open, status,
    actions: open.length ? open.map(key => checks[key].action) : [question.next],
    count: (question.needs.length - open.length) + ' of ' + question.needs.length + ' checks confirmed',
  };
}

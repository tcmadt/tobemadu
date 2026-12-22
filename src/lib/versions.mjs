// Version numbers distinguish edits made on the same day. Dates are calendar days in UTC.
export function assembleHistory(current, snapshots) {
  const histories = new Map(current.map(entry => [entry.id, [entry]]));
  for (const entry of snapshots) {
    const [slug, number] = entry.id.split('/');
    if (!histories.has(slug) || entry.id !== slug + '/' + entry.data.version || Number(number) !== entry.data.version) {
      throw new Error('Misplaced version ' + entry.id);
    }
    histories.get(slug).push(entry);
  }
  for (const [slug, entries] of histories) {
    const latest = entries[0];
    entries.sort((a, b) => a.data.version - b.data.version);
    if (entries.at(-1) !== latest) throw new Error('The current version is out of order for ' + slug);
    let previous = latest.data.date;
    for (const [i, entry] of entries.entries()) {
      const { version, date, updated, change } = entry.data;
      if (version !== i + 1) throw new Error('Missing or duplicate version for ' + slug);
      if (+date !== +latest.data.date || (updated ?? date) < previous) throw new Error('Inconsistent dates for ' + slug);
      if (version > 1 && (!updated || !change)) throw new Error('Add an update date and change summary to ' + slug);
      previous = updated ?? date;
    }
  }
  return histories;
}

// Compare paragraph text at build time. Preserve order and ignore unchanged blocks.
// Strip Markdown presentation on both sides and let Astro escape the resulting text.
function paragraphs(entry) {
  return [entry.data.title, entry.data.description, ...(entry.body ?? '').trim().split(/\n\s*\n/)]
    .map(block => block.replace(/^#{1,6} |^> ?/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*`]/g, '').trim())
    .filter(block => block && block !== '---');
}

export function changesBetween(before, after) {
  const a = paragraphs(before);
  const b = paragraphs(after);
  const lengths = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lengths[i][j] = a[i] === b[j] ? 1 + lengths[i + 1][j + 1]
        : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }
  const edits = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      i++;
      j++;
    } else if (j === b.length || (i < a.length && lengths[i + 1][j] >= lengths[i][j + 1])) {
      edits.push({ type: 'Before', text: a[i++] });
    } else {
      edits.push({ type: 'After', text: b[j++] });
    }
  }
  return edits;
}

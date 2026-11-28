// Names for untitled files: what the Save dialog suggests.

/** "Shopping list.md" from "# Shopping list\n…": the first non-empty line (without heading marks), else the fallback. */
export function suggestName(text, ext, fallback = 'Untitled') {
  const first = String(text || '').split(/\r?\n/).map((l) => l.replace(/^#+\s*/, '').trim()).find(Boolean) || '';
  const base = first.replace(/[\\/:*?"<>|`]+/g, ' ').replace(/^[.\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim() || fallback;
  return `${base}.${ext || 'txt'}`;
}

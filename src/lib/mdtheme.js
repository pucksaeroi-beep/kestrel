// The Markdown preview's own look: 'auto' follows the editor, or 'light' / 'dark'.

export const previewDark = (pref, editorDark) => (pref === 'light' ? false : pref === 'dark' ? true : editorDark);
/** The sun/moon button flips the look; going back to the editor's look is stored as 'auto'. */
export const nextPreviewTheme = (pref, editorDark) => { const want = !previewDark(pref, editorDark); return want === editorDark ? 'auto' : want ? 'dark' : 'light'; };

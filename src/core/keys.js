// Which keys are held down, shared by the fly-over and the bike.
// Plain keys belong to the game: without preventDefault, Firefox's "search for text when you start
// typing" opens its find bar on F (or any letter) and swallows the keys after it.
// Shortcuts with Ctrl, Alt or Cmd stay with the browser and never steer.

export const keys = new Set();

const FIELDS = 'input, textarea, select, [contenteditable]';

/** True if the game may act on this key: not a browser shortcut, not typed into a form field. */
export const isGameKey = (e) => !e.ctrlKey && !e.metaKey && !e.altKey && !e.target?.closest?.(FIELDS);

const dialogs = document.getElementsByTagName('dialog'); // stays up to date by itself
/** The window that lies over the game, if there is one: a large picture (public/updates/viewer.js). */
export const openDialog = () => [...dialogs].find((d) => d.open);

// While it is open, keys and wheel are all its own, also those a gamepad sends. This listener is the first of all; what the browser does with a key stays.
for (const type of ['keydown', 'wheel']) addEventListener(type, (e) => { if (openDialog()) e.stopImmediatePropagation(); }, { capture: true, passive: true });

addEventListener('keydown', (e) => {
  if (!isGameKey(e)) return;
  // Space and Enter must still press a focused button or link.
  if ((e.code === 'Space' || e.code === 'Enter') && e.target?.closest?.('button, a, summary')) return;
  keys.add(e.code);
  if (e.key.length === 1 || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  // macOS sends no keyup for keys let go while Cmd is down.
  if (e.key === 'Meta') keys.clear();
});
addEventListener('blur', () => keys.clear());

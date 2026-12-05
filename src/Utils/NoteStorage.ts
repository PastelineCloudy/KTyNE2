/** Notepad text is saved per notepad tab, separately from the workspace (which is saved on every layout change). */
const NOTE_PREFIX = "KTyNE:note:";

const loadNote = (tabId: string) =>
  localStorage.getItem(NOTE_PREFIX + tabId) ?? "";

const saveNote = (tabId: string, text: string) => {
  try {
    if (text) localStorage.setItem(NOTE_PREFIX + tabId, text);
    else localStorage.removeItem(NOTE_PREFIX + tabId);
  } catch (error) {
    console.warn("Couldn't save the notepad", error);
  }
};

/** Removes the text of notepads that are no longer open. */
const removeClosedNotes = (openTabIds: Set<string>) => {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key?.startsWith(NOTE_PREFIX) && !openTabIds.has(key.slice(NOTE_PREFIX.length)))
      localStorage.removeItem(key);
  }
};

export { loadNote, removeClosedNotes, saveNote };

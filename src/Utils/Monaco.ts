// Monaco, with only the editor features notepads use (the full "monaco-editor" bundle includes every
// language). This module is loaded on demand by the Notepad component.
import * as monaco from "monaco-editor/editor/editor.api.js";
// Icons (e.g. in the find widget); the package doesn't export its CSS files
import "../../node_modules/monaco-editor/esm/vs/base/browser/ui/codicons/codicon/codicon.css";
import "monaco-editor/editor/browser/coreCommands.js";
import "monaco-editor/editor/contrib/caretOperations/browser/transpose.js";
import "monaco-editor/editor/contrib/clipboard/browser/clipboard.js";
import "monaco-editor/editor/contrib/contextmenu/browser/contextmenu.js";
import "monaco-editor/editor/contrib/cursorUndo/browser/cursorUndo.js";
import "monaco-editor/editor/contrib/dnd/browser/dnd.js";
import "monaco-editor/editor/contrib/find/browser/findController.js";
import "monaco-editor/features/find/register.js";
import "monaco-editor/editor/contrib/lineSelection/browser/lineSelection.js";
import "monaco-editor/editor/contrib/linesOperations/browser/linesOperations.js";
import "monaco-editor/editor/contrib/multicursor/browser/multicursor.js";
import "monaco-editor/editor/contrib/placeholderText/browser/placeholderText.contribution.js";
import "monaco-editor/editor/contrib/wordOperations/browser/wordOperations.js";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";

self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

/** Notepad colors: lined paper, like the app's background (the lines themselves are drawn in CSS). */
monaco.editor.defineTheme("ktyne-light", {
  base: "vs",
  inherit: true,
  rules: [],
  colors: {
    "editor.background": "#d2d7df",
    "editor.foreground": "#1f2937",
    "editorLineNumber.foreground": "#6b7f99",
    "editorLineNumber.activeForeground": "#1f2937",
    "editor.lineHighlightBackground": "#00000000",
    "editor.lineHighlightBorder": "#00000000",
  },
});
monaco.editor.defineTheme("ktyne-dark", {
  base: "vs-dark",
  inherit: true,
  rules: [],
  colors: {
    "editor.background": "#26282c",
    "editor.foreground": "#e5e7eb",
    "editorLineNumber.foreground": "#6b7280",
    "editorLineNumber.activeForeground": "#d1d5db",
    "editor.lineHighlightBackground": "#00000000",
    "editor.lineHighlightBorder": "#00000000",
  },
});

export { monaco };

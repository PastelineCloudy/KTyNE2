import { useEffect, useRef, useState } from "react";
import type { editor } from "monaco-editor/editor/editor.api.js";
import { useResolvedTheme } from "../Hooks/useTheme";
import { loadNote, saveNote } from "../Utils/NoteStorage";

/** Lines are drawn every LINE_HEIGHT pixels (see .notepad in styles.css). */
const LINE_HEIGHT = 22;
const SAVE_DELAY = 300;

/** A notepad (a Monaco editor on lined paper); its text is saved for its tab. */
const Notepad = ({ tabId }: { tabId: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [editorInstance, setEditorInstance] =
    useState<editor.IStandaloneCodeEditor | null>(null);
  const theme = useResolvedTheme();
  const monacoTheme = theme === "dark" ? "ktyne-dark" : "ktyne-light";
  const themeRef = useRef(monacoTheme);
  themeRef.current = monacoTheme;

  useEffect(() => {
    let disposed = false;
    let created: editor.IStandaloneCodeEditor | undefined;
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(saveTimer);
      if (created) saveNote(tabId, created.getValue());
    };

    // Monaco is large, so it's only loaded once a notepad is shown
    import("../Utils/Monaco").then(({ monaco }) => {
      if (disposed || !containerRef.current) return;
      created = monaco.editor.create(containerRef.current, {
        value: loadNote(tabId),
        language: "plaintext",
        theme: themeRef.current,
        placeholder: "Enter some text...",
        fontFamily: "NotoSansMono, monospace",
        fontSize: 15,
        lineHeight: LINE_HEIGHT,
        automaticLayout: true,
        wordWrap: "on",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        folding: false,
        glyphMargin: false,
        lineDecorationsWidth: 6,
        lineNumbersMinChars: 2,
        renderLineHighlight: "none",
        occurrencesHighlight: "off",
        selectionHighlight: false,
        quickSuggestions: false,
        wordBasedSuggestions: "off",
        suggestOnTriggerCharacters: false,
        unicodeHighlight: { ambiguousCharacters: false, invisibleCharacters: false },
        links: false,
        stickyScroll: { enabled: false },
        guides: { indentation: false },
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: { useShadows: false },
      });
      created.onDidChangeModelContent(() => {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(save, SAVE_DELAY);
      });
      created.onDidBlurEditorText(save);
      setEditorInstance(created);
    });

    return () => {
      disposed = true;
      save();
      created?.getModel()?.dispose();
      created?.dispose();
    };
  }, [tabId]);

  useEffect(() => {
    // Monaco's theme is global, so this changes every notepad's theme
    editorInstance?.updateOptions({ theme: monacoTheme });
  }, [editorInstance, monacoTheme]);

  return <div ref={containerRef} className="notepad w-full h-full" />;
};

export default Notepad;

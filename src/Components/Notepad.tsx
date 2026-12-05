import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";

const theme = {
  width: "full",
  height: "full",
};

function onError(error: Error) {
  console.error(error);
}

const initialConfig = {
  namespace: "MyEditor",
  theme,
  onError,
};

/** A single notepad; the Workspace lays notepads out as tabs. */
const Notepad = () => {
  return (
    <div className="relative w-full h-full">
      <LexicalComposer initialConfig={initialConfig}>
        <RichTextPlugin
          contentEditable={
            <ContentEditable
              aria-placeholder={"Enter some text..."}
              spellCheck="false"
              placeholder={<div>Enter some text...</div>}
              className={`p-1 w-full h-full bg-size-[100%_1.4em] bg-local bg-linear-to-t
                from-[#85c1e9] from-[0.1em] to-[#d2d7df] to-[0.1em]
                dark:from-[#2f4f66] dark:to-(--color-dark-surface) dark:text-gray-200 pt-[0.2rem] pl-2
                leading-[1.4] font-[NotoSansMono] outline-none resize-none overflow-scroll`}
            />
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <AutoFocusPlugin />
        <TabIndentationPlugin />
      </LexicalComposer>
    </div>
  );
};

export default Notepad;

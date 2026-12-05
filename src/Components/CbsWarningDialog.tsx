import { useState } from "react";
import CustomDialog, {
  CustomDialogButton,
  CustomDialogTitle,
} from "./CustomDialog";
import { setSetting } from "../Utils/Settings";

/** Asks before opening manuals that can't be used in the Challenge Bomb Site. */
const CbsWarningDialog = ({
  manualNames,
  onOpen,
  onClose,
}: {
  manualNames: string[];
  onOpen: () => void;
  onClose: () => void;
}) => {
  const [dontWarn, setDontWarn] = useState(false);
  const plural = manualNames.length > 1;

  return (
    <CustomDialog open onClose={onClose}>
      <div className="max-w-140">
        <CustomDialogTitle>Challenge Bomb Site</CustomDialogTitle>
        <p className="-mt-4 mb-2">
          {plural ? "These manuals aren't" : "This manual isn't"} allowed in the
          Challenge Bomb Site (CBS):
        </p>
        <ul className="mb-4 list-disc pl-6 max-h-60 overflow-auto">
          {manualNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <label className="flex items-center gap-2 mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={dontWarn}
            onChange={(event) => setDontWarn(event.target.checked)}
          />
          Don't warn me again (this can be changed in Settings)
        </label>
        <div className="flex gap-2">
          <CustomDialogButton onClick={onClose}>Cancel</CustomDialogButton>
          <CustomDialogButton
            onClick={() => {
              if (dontWarn) setSetting("cbsWarnings", false);
              onClose();
              onOpen();
            }}
          >
            {plural ? "Open them anyway" : "Open it anyway"}
          </CustomDialogButton>
        </div>
      </div>
    </CustomDialog>
  );
};

export default CbsWarningDialog;

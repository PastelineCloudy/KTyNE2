import { memo } from "react";
import { useState } from "react";
import { SquareX } from "lucide-react";

const SidebarButton = ({
  modName,
  tabId,
  isCurrentManual,
  isPreview,
  handleModChange,
  handleModClose,
  handleModPin,
}: {
  modName: string;
  tabId: string;
  isCurrentManual: boolean;
  isPreview: boolean;
  handleModChange: (tabId: string) => void;
  handleModClose: (tabId: string) => void;
  handleModPin: (tabId: string) => void;
}) => {
  const [hover, setHover] = useState(false);

  return (
    <li
      className={`pt-0.5 flex cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 max-w-50 ${
        isCurrentManual ? "bg-gray-200 dark:bg-gray-700" : ""
      }`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <SquareX
        size={20}
        onClick={() => handleModClose(tabId)}
        className={`hover:text-red-500 pr-1 shrink-0 ${hover ? "" : "opacity-0"}`}
      />
      <button
        className={`w-full text-left text-1 text-nowrap text-ellipsis overflow-hidden cursor-pointer ${
          isPreview ? "italic" : ""
        }`}
        title={isPreview ? `${modName} (preview, double-click to keep open)` : modName}
        onClick={() => handleModChange(tabId)}
        onDoubleClick={() => {
          if (isPreview) handleModPin(tabId);
        }}
        onMouseDown={(e) => {
          if (e.button === 1) handleModClose(tabId);
        }}
      >
        {modName}
      </button>
    </li>
  );
};

export default memo(SidebarButton);

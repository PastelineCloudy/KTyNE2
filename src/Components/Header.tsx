import { ReactNode, useState } from "react";
import Popups from "./Popups";
import { ToolId } from "../Utils/Types";
import { MissionManuals } from "../Utils/MissionUtils";

const Header = ({
  openTool,
  openManuals,
}: {
  openTool: (tool: ToolId | "notes") => void;
  openManuals: (manuals: MissionManuals["manuals"], closeOthers: boolean) => void;
}) => {
  const [edgework, setEdgework] = useState<ReactNode>(null);
  const [edgeworkModalIsOpen, setEdgeworkModalIsOpen] = useState(false);
  return (
    // Padded on the right so the edgework doesn't go under the settings icon
    <header className={"bg-jet flex items-center p-2 pr-9 gap-2 flex-wrap"}>
      <Popups
        setEdgework={setEdgework}
        edgeworkModalIsOpen={edgeworkModalIsOpen}
        setEdgeworkModalIsOpen={setEdgeworkModalIsOpen}
        openTool={openTool}
        openManuals={openManuals}
      />
      {edgework && (
        <button
          type="button"
          className="ml-auto cursor-pointer rounded-md hover:outline-2 hover:outline-gray-400 text-left"
          title="Edit edgework"
          onClick={() => setEdgeworkModalIsOpen(true)}
        >
          {edgework}
        </button>
      )}
    </header>
  );
};

export default Header;

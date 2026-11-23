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
  return (
    <header className={"bg-jet flex items-center p-2 gap-2 flex-wrap"}>
      <Popups
        setEdgework={setEdgework}
        openTool={openTool}
        openManuals={openManuals}
      />
      <div className="ml-auto">{edgework}</div>
    </header>
  );
};

export default Header;

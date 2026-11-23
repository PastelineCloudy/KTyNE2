import { ReactNode, useState } from "react";
import Popups from "./Popups";
import { ToolId } from "../Utils/Types";

const Header = ({
  openTool,
}: {
  openTool: (tool: ToolId | "notes") => void;
}) => {
  const [edgework, setEdgework] = useState<ReactNode>(null);
  return (
    <header className={"bg-jet flex items-center p-2 gap-2 flex-wrap"}>
      <Popups setEdgework={setEdgework} openTool={openTool} />
      <div className="ml-auto">{edgework}</div>
    </header>
  );
};

export default Header;

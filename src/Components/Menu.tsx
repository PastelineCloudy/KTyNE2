import { ReactNode, useRef, useState } from "react";
import { HeaderButton } from "./Popups";
import useOutsideClickTracker from "../Hooks/useOutsideClickTracker";

export const Menu = ({
  text,
  children,
}: {
  text: string;
  children?: string | ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  useOutsideClickTracker(open, setOpen, menuRef);
  return (
    <div
      className="flex flex-col z-1"
      onClick={() => setOpen(!open)}
      ref={menuRef}
    >
      <HeaderButton>{text}</HeaderButton>
      <div className={`h-0 w-0 ${open ? "" : "overflow-hidden"}`}>
        <ul className="mt-1 bg-gray-200 dark:bg-(--color-dark-surface) rounded-md border-2 border-black dark:border-gray-500 flex flex-col w-max">
          {children}
        </ul>
      </div>
    </div>
  );
};

export const MenuItem = ({
  buttonText,
  underLineIndex,
  onClick,
}: {
  buttonText: string;
  /** Index of the letter to underline (e.g. the Alt+key shortcut). */
  underLineIndex?: number;
  onClick: () => void;
}) => {
  return (
    <li className="m-1 p-1 hover:bg-gray-400 dark:hover:bg-gray-600 cursor-pointer" onClick={onClick}>
      {underLineIndex || underLineIndex === 0 ? (
        <>
          <span>{buttonText.slice(0, underLineIndex)}</span>
          <span className="underline">
            {buttonText.slice(underLineIndex, underLineIndex + 1)}
          </span>
          <span>{buttonText.slice(underLineIndex + 1)}</span>
        </>
      ) : (
        <span>{buttonText}</span>
      )}
    </li>
  );
};

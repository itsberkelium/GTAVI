import { InfoIcon } from "./Icons";

export function DataNote({ text }: { text: string }) {
  return (
    <p className="note">
      <InfoIcon />
      <span>{text}</span>
    </p>
  );
}

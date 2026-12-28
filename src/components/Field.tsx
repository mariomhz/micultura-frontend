import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export default function Field({ id, label, error, hint, ...input }: Props) {
  const note = error || hint;
  return (
    <div className="input">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={note ? `${id}-note` : undefined} {...input} />
      {note && <p id={`${id}-note`} className={error ? "error" : "fine"}>{note}</p>}
    </div>
  );
}

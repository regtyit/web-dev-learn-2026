import type { InputHTMLAttributes } from "react";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}

export const Input = ({
  id,
  label,
  value,
  onChange,
  invalid = false,
  type = "text",
  name,
  ...inputProps
}: InputProps) => (
  <div className="container">
    <label className="mr-16" htmlFor={id}>
      {label}
    </label>
    <input
      {...inputProps}
      id={id}
      name={name ?? id}
      type={type}
      value={value}
      aria-invalid={invalid ? true : false}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);

import React, { useId } from "react";
import moment from "moment";
import { Field, Input, type InputProps } from "../ui";

export default function DatePicker({
  label,
  value,
  onChange,
  id,
  ...props
}: Omit<InputProps, "value" | "onChange"> & { label?: string; value?: moment.MomentInput; onChange: (value: string) => void }) {
  // Gracefully format whatever type of date input is passed (Date, moment, string)
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const formattedValue = value && moment(value).isValid() ? moment(value).format("YYYY-MM-DD") : "";

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    onChange(rawVal || "");
  };

  const input = <Input type="date" id={inputId} value={formattedValue} onChange={handleOnChange} {...props} />;
  return label ? <Field label={label} htmlFor={inputId}>{input}</Field> : input;
}

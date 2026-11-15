import { NumericFormat } from 'react-number-format';
import { Input } from '../ui';

type NumberMaskOptions = { prefix?: string; suffix?: string; allowDecimal?: boolean };
type InputMaskProps = {
  mask?: NumberMaskOptions;
  onChange?: (value: number) => void;
  value?: string | number;
  grow?: boolean;
  width?: "full" | "auto" | "compact";
  font?: "body" | "mono";
  placeholder?: string;
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

export default function InputMask({ mask = {}, onChange, value, placeholder, ...props }: InputMaskProps) {
  return (
    <NumericFormat
      customInput={Input}
      value={value}
      prefix={mask.prefix ?? ''}
      suffix={mask.suffix ?? ''}
      thousandSeparator=","
      decimalScale={mask.allowDecimal === false ? 0 : 2}
      allowNegative={false}
      allowLeadingZeros={false}
      isAllowed={({ value: numericValue }) => numericValue.split('.')[0].length <= 12}
      onValueChange={({ floatValue }, sourceInfo) => {
        if (sourceInfo.source === 'event') onChange?.(floatValue ?? 0);
      }}
      placeholder={placeholder}
      {...props}
    />
  );
}

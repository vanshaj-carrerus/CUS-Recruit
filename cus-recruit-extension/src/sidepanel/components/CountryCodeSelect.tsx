const CODES = [
  { code: "+46", label: "SE" },
  { code: "+65", label: "SG" },
  { code: "+1", label: "US" },
  { code: "+44", label: "UK" },
  { code: "+91", label: "IN" },
  { code: "+61", label: "AU" },
] as const;

type Props = {
  value: string;
  onChange: (code: string) => void;
};

export function CountryCodeSelect({ value, onChange }: Props) {
  const known = CODES.some((c) => c.code === value);

  return (
    <select
      value={value || "+46"}
      onChange={(e) => onChange(e.target.value)}
      className="field-input w-[5.75rem] shrink-0"
      aria-label="Country code"
    >
      {!known && value ? <option value={value}>{value}</option> : null}
      {CODES.map((c) => (
        <option key={c.code} value={c.code}>
          {c.code}
        </option>
      ))}
    </select>
  );
}

/**
 * @file AmountInput.tsx
 * @brief Source module for trades functionality.
 */

type AmountInputProps = {
  id: string;
  describedBy: string;
  value: string;
  onChange: (value: string) => void;
};

/**
 * AmountInput provides a React UI component.
 * @param props Input values and callbacks; see the function signature.
 * @return The rendered React element.
 */
export default function AmountInput({ id, describedBy, value, onChange }: AmountInputProps) {
  return (
    <div className="relative mt-2 max-w-xs">
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-stone-500">$</span>
      <input
        id={id}
        className="block w-full rounded-md border border-emerald-200 bg-white py-3 pl-7 pr-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
        type="text"
        inputMode="decimal"
        required
        placeholder="0.00"
        aria-describedby={describedBy}
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          // Check the whole edit so typing, pasting, and replacing text follow the same rules.
          if (/^[0-9]*(\.[0-9]{0,2})?$/.test(next)) onChange(next);
        }}
      />
    </div>
  );
}

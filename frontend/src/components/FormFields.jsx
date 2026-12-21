import React, { useId } from "react";

export const baseInputClass =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 disabled:bg-gray-50 disabled:text-gray-500";

export const textAreaClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100";

const errorInputClass = "border-rose-400 focus:border-rose-500 focus:ring-rose-100";

/** Kept for older imports: labels are now normal case and easy to read. */
export const mutedLabelClass = "text-sm font-medium text-gray-700";

export const Field = ({ label, error, hint, required, children, full = false, htmlFor }) => (
  <div className={full ? "space-y-1.5 md:col-span-2" : "space-y-1.5"}>
    {label ? (
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700">
        {label}
        {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
      </label>
    ) : null}
    {children}
    {error ? (
      <p className="text-sm font-medium text-rose-600" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p className="text-sm text-gray-500">{hint}</p>
    ) : null}
  </div>
);

export const InputField = ({ label, hook, error, hint, required, full = false, ...props }) => {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} full={full} htmlFor={id}>
      <input
        id={id}
        aria-invalid={!!error}
        {...props}
        {...hook.bind}
        className={`${baseInputClass} ${error ? errorInputClass : ""}`}
      />
    </Field>
  );
};

export const SelectField = ({
  label,
  hook,
  options,
  error,
  hint,
  required,
  full = false,
  placeholder,
}) => {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} full={full} htmlFor={id}>
      <select
        id={id}
        aria-invalid={!!error}
        {...hook.bind}
        className={`${baseInputClass} ${error ? errorInputClass : ""}`}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) =>
          typeof option === "string" ? (
            <option key={option} value={option}>
              {option}
            </option>
          ) : (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          )
        )}
      </select>
    </Field>
  );
};

export const TextAreaField = ({
  label,
  hook,
  error,
  hint,
  required,
  rows = 4,
  full = false,
  ...props
}) => {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} full={full} htmlFor={id}>
      <textarea
        id={id}
        rows={rows}
        value={hook.value}
        onChange={hook.onChange}
        aria-invalid={!!error}
        className={`${textAreaClass} ${error ? errorInputClass : ""}`}
        {...props}
      />
    </Field>
  );
};

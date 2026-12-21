import React from "react";

export const baseInputClass =
  "h-12 w-full rounded-xl border border-transparent bg-gray-100 px-4 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50";

export const mutedLabelClass =
  "text-xs font-medium uppercase tracking-[0.16em] text-gray-500";

export const Field = ({ label, error, children, full = false }) => (
  <div className={full ? "space-y-2 md:col-span-2" : "space-y-2"}>
    <label className={mutedLabelClass}>{label}</label>
    {children}
    {error ? (
      <p className="text-xs font-medium text-red-500">{error}</p>
    ) : null}
  </div>
);

export const InputField = ({ label, hook, error, full = false, ...props }) => (
  <Field label={label} error={error} full={full}>
    <input {...props} {...hook.bind} className={baseInputClass} />
  </Field>
);

export const SelectField = ({
  label,
  hook,
  options,
  error,
  full = false,
  placeholder,
}) => (
  <Field label={label} error={error} full={full}>
    <select {...hook.bind} className={baseInputClass}>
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

export const TextAreaField = ({
  label,
  hook,
  error,
  rows = 4,
  full = false,
  ...props
}) => (
  <Field label={label} error={error} full={full}>
    <textarea
      rows={rows}
      value={hook.value}
      onChange={hook.onChange}
      className="w-full rounded-xl border border-transparent bg-gray-100 px-4 py-3 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
      {...props}
    />
  </Field>
);
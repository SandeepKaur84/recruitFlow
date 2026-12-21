import { useCallback, useMemo, useState } from "react";

const getValue = (eventOrValue) => {
  if (eventOrValue?.target) {
    const { type, checked, value, files, multiple } = eventOrValue.target;

    if (type === "checkbox") return checked;
    if (type === "file") return multiple ? Array.from(files || []) : files?.[0] || null;

    return value;
  }

  return eventOrValue;
};

const useInput = (initialValue = "") => {
  const [value, setValue] = useState(initialValue);

  const onChange = useCallback((eventOrValue) => {
    setValue(getValue(eventOrValue));
  }, []);

  const reset = useCallback(() => {
    setValue(initialValue);
  }, [initialValue]);

  const bind = useMemo(
    () => ({
      value: value ?? "",
      onChange,
    }),
    [value, onChange]
  );

  return {
    value,
    setValue,
    onChange,
    reset,
    bind,
  };
};

export default useInput;
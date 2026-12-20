import { useCallback, useState } from 'react';

// Reusable form logic. `validate(values)` returns an object { field: 'message' } (empty = valid).
export default function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  // Editing a field clears only that field's error.
  const handleChange = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }, []);

  const handleSubmit = (onValid) => () => {
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onValid(values);
  };

  const reset = useCallback(() => { setValues(initialValues); setErrors({}); }, [initialValues]);
  const isValid = Object.keys(validate(values)).length === 0;

  return { values, errors, handleChange, handleSubmit, reset, isValid };
}

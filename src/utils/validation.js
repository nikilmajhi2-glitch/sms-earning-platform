// Validation rules
export const validationRules = {
  required: (value) => {
    if (value === null || value === undefined || value === '') {
      return 'This field is required';
    }
    return null;
  },
  
  email: (value) => {
    if (!value) return null;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value) ? null : 'Please enter a valid email address';
  },
  
  phone: (value) => {
    if (!value) return null;
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    const cleanPhone = value.replace(/\D/g, '');
    if (!phoneRegex.test(value) || cleanPhone.length < 10) {
      return 'Please enter a valid phone number';
    }
    return null;
  },
  
  minLength: (min) => (value) => {
    if (!value) return null;
    return value.length >= min ? null : `Must be at least ${min} characters`;
  },
  
  maxLength: (max) => (value) => {
    if (!value) return null;
    return value.length <= max ? null : `Must be no more than ${max} characters`;
  },
  
  min: (minValue) => (value) => {
    if (value === null || value === undefined || value === '') return null;
    const numValue = parseFloat(value);
    return numValue >= minValue ? null : `Must be at least ${minValue}`;
  },
  
  max: (maxValue) => (value) => {
    if (value === null || value === undefined || value === '') return null;
    const numValue = parseFloat(value);
    return numValue <= maxValue ? null : `Must be no more than ${maxValue}`;
  },
  
  pattern: (regex, message) => (value) => {
    if (!value) return null;
    return regex.test(value) ? null : message;
  },
  
  password: (value) => {
    if (!value) return null;
    if (value.length < 8) return 'Password must be at least 8 characters';
    if (!/(?=.*[a-z])/.test(value)) return 'Password must contain a lowercase letter';
    if (!/(?=.*[A-Z])/.test(value)) return 'Password must contain an uppercase letter';
    if (!/(?=.*\d)/.test(value)) return 'Password must contain a number';
    return null;
  },
  
  confirmPassword: (originalPassword) => (value) => {
    if (!value) return null;
    return value === originalPassword ? null : 'Passwords do not match';
  },
  
  url: (value) => {
    if (!value) return null;
    try {
      new URL(value);
      return null;
    } catch {
      return 'Please enter a valid URL';
    }
  }
};

// Validate form data
export const validateForm = (data, rules) => {
  const errors = {};
  
  Object.entries(rules).forEach(([field, fieldRules]) => {
    const value = data[field];
    
    for (const rule of fieldRules) {
      const error = rule(value);
      if (error) {
        errors[field] = error;
        break; // Stop at first error
      }
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Custom validation hook
export const useValidation = (initialData, rules) => {
  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  
  const validate = useCallback((fieldName = null) => {
    if (fieldName) {
      // Validate single field
      const fieldRules = rules[fieldName];
      if (fieldRules) {
        const value = data[fieldName];
        for (const rule of fieldRules) {
          const error = rule(value);
          if (error) {
            setErrors(prev => ({ ...prev, [fieldName]: error }));
            return false;
          }
        }
        setErrors(prev => ({ ...prev, [fieldName]: null }));
        return true;
      }
    } else {
      // Validate all fields
      const validation = validateForm(data, rules);
      setErrors(validation.errors);
      return validation.isValid;
    }
  }, [data, rules]);
  
  const handleChange = (name, value) => {
    setData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validate(name);
    }
  };
  
  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validate(name);
  };
  
  const reset = () => {
    setData(initialData);
    setErrors({});
    setTouched({});
  };
  
  return {
    data,
    errors,
    touched,
    handleChange,
    handleBlur,
    validate,
    reset,
    isValid: Object.keys(errors).length === 0
  };
};

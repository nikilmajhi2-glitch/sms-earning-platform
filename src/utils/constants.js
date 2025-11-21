// App configuration
export const APP_CONFIG = {
  name: 'SMS Earnings',
  version: '1.0.0',
  author: 'Your Company',
  description: 'Earn money by sending SMS messages',
  website: 'https://smsearnings.com',
  supportEmail: 'support@smsearnings.com',
  privacyUrl: '/privacy',
  termsUrl: '/terms'
};

// User tiers
export const USER_TIERS = {
  BRONZE: 'bronze',
  SILVER: 'silver',
  GOLD: 'gold',
  PLATINUM: 'platinum'
};

export const TIER_CONFIG = {
  [USER_TIERS.BRONZE]: {
    name: 'Bronze',
    color: 'amber',
    minTasks: 0,
    multiplier: 1,
    features: ['Basic tasks', 'Standard support'],
    icon: '🥉'
  },
  [USER_TIERS.SILVER]: {
    name: 'Silver',
    color: 'gray',
    minTasks: 50,
    multiplier: 1.2,
    features: ['All Bronze features', 'Priority tasks', 'Email support'],
    icon: '🥈'
  },
  [USER_TIERS.GOLD]: {
    name: 'Gold',
    color: 'yellow',
    minTasks: 200,
    multiplier: 1.5,
    features: ['All Silver features', 'Premium tasks', 'Priority support'],
    icon: '🥇'
  },
  [USER_TIERS.PLATINUM]: {
    name: 'Platinum',
    color: 'purple',
    minTasks: 500,
    multiplier: 2,
    features: ['All Gold features', 'Exclusive tasks', '24/7 support'],
    icon: '💎'
  }
};

// Task categories
export const TASK_CATEGORIES = {
  PROMOTIONAL: 'promotional',
  SURVEY: 'survey',
  VERIFICATION: 'verification',
  NOTIFICATION: 'notification'
};

export const CATEGORY_CONFIG = {
  [TASK_CATEGORIES.PROMOTIONAL]: {
    name: 'Promotional',
    description: 'Marketing and promotional messages',
    color: 'blue',
    icon: '📢'
  },
  [TASK_CATEGORIES.SURVEY]: {
    name: 'Survey',
    description: 'Survey and feedback collection',
    color: 'green',
    icon: '📊'
  },
  [TASK_CATEGORIES.VERIFICATION]: {
    name: 'Verification',
    description: 'Account verification messages',
    color: 'orange',
    icon: '✅'
  },
  [TASK_CATEGORIES.NOTIFICATION]: {
    name: 'Notification',
    description: 'General notifications and alerts',
    color: 'purple',
    icon: '🔔'
  }
};

// Task statuses
export const TASK_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  EXPIRED: 'expired',
  COMPLETED: 'completed'
};

// Payment methods
export const PAYMENT_METHODS = {
  PAYPAL: 'paypal',
  BANK: 'bank',
  CRYPTO: 'crypto',
  MOBILE: 'mobile'
};

export const PAYMENT_METHOD_CONFIG = {
  [PAYMENT_METHODS.PAYPAL]: {
    name: 'PayPal',
    icon: '💙',
    description: 'Fast and secure PayPal transfers',
    processingTime: '1-2 business days'
  },
  [PAYMENT_METHODS.BANK]: {
    name: 'Bank Transfer',
    icon: '🏦',
    description: 'Direct bank account transfer',
    processingTime: '3-5 business days'
  },
  [PAYMENT_METHODS.CRYPTO]: {
    name: 'Cryptocurrency',
    icon: '₿',
    description: 'Bitcoin, Ethereum, and other cryptocurrencies',
    processingTime: '1-24 hours'
  },
  [PAYMENT_METHODS.MOBILE]: {
    name: 'Mobile Money',
    icon: '📱',
    description: 'Mobile money services (M-Pesa, etc.)',
    processingTime: 'Instant'
  }
};

// Payment statuses
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PROCESSING: 'processing',
  COMPLETED: 'completed'
};

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// SMS delivery statuses
export const SMS_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  DELIVERED: 'delivered',
  FAILED: 'failed'
};

// Countries with SMS support
export const SUPPORTED_COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'PE', name: 'Peru', flag: '🇵🇪' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
  { code: 'GH', name: 'Ghana', flag: '🇬🇭' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'CN', name: 'China', flag: '🇨🇳' }
];

// Local storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'sms_earnings_token',
  USER_PREFERENCES: 'sms_earnings_preferences',
  THEME: 'sms_earnings_theme',
  LANGUAGE: 'sms_earnings_language',
  NOTIFICATIONS: 'sms_earnings_notifications'
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: '/auth',
  USERS: '/users',
  TASKS: '/tasks',
  PAYMENTS: '/payments',
  SMS: '/sms',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings'
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT_ERROR: 'Request timeout. Please try again.'
};

// Success messages
export const SUCCESS_MESSAGES = {
  TASK_COMPLETED: 'Task completed successfully! 🎉',
  PAYMENT_REQUESTED: 'Payment request submitted successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  SETTINGS_SAVED: 'Settings saved successfully!',
  EMAIL_VERIFIED: 'Email verified successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!'
};

// Date formats
export const DATE_FORMATS = {
  SHORT: 'MMM dd, yyyy',
  LONG: 'MMMM dd, yyyy',
  WITH_TIME: 'MMM dd, yyyy HH:mm',
  TIME_ONLY: 'HH:mm',
  ISO: 'yyyy-MM-dd'
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  xs: '480px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px'
};

// Animation durations
export const ANIMATION_DURATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500
};

// Z-index layers
export const Z_INDEX = {
  DROPDOWN: 1000,
  STICKY: 1020,
  FIXED: 1030,
  MODAL_BACKDROP: 1040,
  MODAL: 1050,
  POPOVER: 1060,
  TOOLTIP: 1070,
  NOTIFICATION: 1080
};


import React from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { ErrorBoundary } from 'react-error-boundary';
import App from './App';
import './index.css';
import { APP_CONFIG } from './utils/constants';

// Error fallback component
function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="text-6xl mb-4">😵</div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Oops! Something went wrong
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            We're sorry for the inconvenience. Please try refreshing the page.
          </p>
          
          {/* Error details (only in development) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-left">
              <h3 className="text-sm font-medium text-red-800 mb-2">
                Error Details:
              </h3>
              <pre className="text-xs text-red-700 whitespace-pre-wrap">
                {error.message}
              </pre>
            </div>
          )}
          
          <div className="mt-6 space-y-3">
            <button
              onClick={resetErrorBoundary}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Try Again
            </button>
            
            <button
              onClick={() => window.location.reload()}
              className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Refresh Page
            </button>
            
            <a
              href="/"
              className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Go Home
            </a>
          </div>
          
          <div className="mt-8 text-xs text-gray-500">
            <p>
              If the problem persists, please contact our support team at{' '}
              <a
                href={`mailto:${APP_CONFIG.supportEmail}`}
                className="text-blue-600 hover:text-blue-500"
              >
                {APP_CONFIG.supportEmail}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Error logging function
const logError = (error, errorInfo) => {
  console.error('Application Error:', error);
  console.error('Error Info:', errorInfo);
  
  // In production, you might want to send this to an error reporting service
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry, LogRocket, etc.
    // Sentry.captureException(error, { contexts: { errorInfo } });
  }
};

// Performance monitoring
if (process.env.NODE_ENV === 'production') {
  // Web Vitals reporting
  import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
    getCLS(console.log);
    getFID(console.log);
    getFCP(console.log);
    getLCP(console.log);
    getTTFB(console.log);
  });
}

// Service worker registration for PWA (optional)
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Get root element
const container = document.getElementById('root');

if (!container) {
  throw new Error(
    "Root element with id 'root' was not found in the document. " +
    "Ensure there is a corresponding HTML element with the id 'root' in your HTML file."
  );
}

// Create React root
const root = createRoot(container);

// Render the app
root.render(
  <React.StrictMode>
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={logError}
      onReset={() => {
        // Clear any cached state or reload the page
        window.location.reload();
      }}
    >
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

// Global error handlers
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  
  // Report to error tracking service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to error tracking service
  }
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Report to error tracking service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Send to error tracking service
  }
  
  // Prevent the default browser error handling
  event.preventDefault();
});

// App metadata and configuration
console.log(`
🚀 ${APP_CONFIG.name} v${APP_CONFIG.version}
📧 Support: ${APP_CONFIG.supportEmail}
🌐 Website: ${APP_CONFIG.website}
⚡ Environment: ${process.env.NODE_ENV}
`);

// Development helpers
if (process.env.NODE_ENV === 'development') {
  // React Developer Tools message
  console.log(
    '%c⚛️ React Developer Tools detected!',
    'color: #61dafb; font-weight: bold; font-size: 16px;'
  );
  
  // Hot reload message
  if (module.hot) {
    module.hot.accept('./App', () => {
      console.log('🔄 Hot reloading...');
    });
  }
  
  // Performance monitoring in development
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'measure') {
        console.log(`📊 ${entry.name}: ${entry.duration.toFixed(2)}ms`);
      }
    }
  });
  
  observer.observe({ entryTypes: ['measure'] });
}

// Accessibility warnings (development only)
if (process.env.NODE_ENV === 'development') {
  import('@axe-core/react').then((axe) => {
    axe.default(React, root, 1000);
  }).catch(() => {
    // axe-core not installed, skip accessibility checking
  });
}

// Theme detection and management
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Apply initial theme classes
if (prefersDark.matches) {
  document.documentElement.classList.add('dark');
}

if (prefersReducedMotion.matches) {
  document.documentElement.classList.add('reduce-motion');
}

// Listen for theme changes
prefersDark.addEventListener('change', (e) => {
  if (e.matches) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
});

prefersReducedMotion.addEventListener('change', (e) => {
  if (e.matches) {
    document.documentElement.classList.add('reduce-motion');
  } else {
    document.documentElement.classList.remove('reduce-motion');
  }
});

// Keyboard navigation improvements
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    document.documentElement.classList.add('user-is-tabbing');
  }
});

document.addEventListener('mousedown', () => {
  document.documentElement.classList.remove('user-is-tabbing');
});

// Network status monitoring
window.addEventListener('online', () => {
  console.log('🟢 Connection restored');
  // You could show a notification or update UI state
});

window.addEventListener('offline', () => {
  console.log('🔴 Connection lost');
  // You could show an offline banner or cache critical data
});

// App installation prompt (PWA)
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  // Prevent the mini-infobar from appearing on mobile
  e.preventDefault();
  // Stash the event so it can be triggered later
  deferredPrompt = e;
  
  console.log('💾 App can be installed');
  // You could show an install button here
});

window.addEventListener('appinstalled', () => {
  console.log('✅ App was installed');
  deferredPrompt = null;
});

// Cleanup function for when the app unmounts
window.addEventListener('beforeunload', () => {
  // Cleanup any ongoing processes, save user data, etc.
  console.log('👋 App is closing');
});

export default App;


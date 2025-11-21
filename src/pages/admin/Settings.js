import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiDollarSign,
  FiSettings,
  FiMail,
  FiShield,
  FiGlobe,
  FiSave
} from 'react-icons/fi';
import { getAppSettings, updateAppSettings } from '../../firebase/adminService';
import { useNotification } from '../../contexts/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminSettings = () => {
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    // General Settings
    appName: 'SMS Earnings',
    appDescription: 'Earn money by sending SMS',
    supportEmail: 'support@smsearnings.com',
    
    // Payment Settings
    minimumWithdrawal: 10,
    paymentMethods: ['paypal', 'bank', 'crypto'],
    paymentProcessingTime: '3-5 business days',
    
    // Tier Settings
    tiers: {
      bronze: {
        name: 'Bronze',
        minTasks: 0,
        rateMultiplier: 1,
        features: ['Basic tasks', 'Standard support']
      },
      silver: {
        name: 'Silver',
        minTasks: 50,
        rateMultiplier: 1.2,
        features: ['All Bronze features', 'Priority tasks', 'Email support']
      },
      gold: {
        name: 'Gold',
        minTasks: 200,
        rateMultiplier: 1.5,
        features: ['All Silver features', 'Premium tasks', 'Priority support']
      },
      platinum: {
        name: 'Platinum',
        minTasks: 500,
        rateMultiplier: 2,
        features: ['All Gold features', 'Exclusive tasks', '24/7 support']
      }
    },
    
    // Referral Settings
    referralBonus: 5,
    referralCommission: 10, // percentage
    
    // Task Settings
    maxTasksPerDay: 20,
    taskCooldown: 60, // seconds
    
    // Security Settings
    enableTwoFactor: false,
    sessionTimeout: 30, // minutes
    maxLoginAttempts: 5,
    
    // Email Settings
    emailNotifications: true,
    emailProvider: 'sendgrid',
    
    // App Settings
    maintenanceMode: false,
    registrationEnabled: true,
    apiRateLimit: 100 // requests per minute
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getAppSettings();
      if (data) {
        setSettings({ ...settings, ...data });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load settings'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateAppSettings(settings);
      
      addNotification({
        type: 'success',
        message: 'Settings saved successfully! ✨'
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      addNotification({
        type: 'error',
        message: 'Failed to save settings'
      });
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const updateNestedSetting = (parent, key, value) => {
    setSettings({
      ...settings,
      [parent]: {
        ...settings[parent],
        [key]: value
      }
    });
  };

  const tabs = [
    { id: 'general', name: 'General', icon: FiSettings },
    { id: 'payment', name: 'Payment', icon: FiDollarSign },
    { id: 'tiers', name: 'User Tiers', icon: FiShield },
    { id: 'email', name: 'Email', icon: FiMail },
    { id: 'advanced', name: 'Advanced', icon: FiGlobe }
  ];

  if (loading) {
    return <LoadingSpinner text="Loading settings..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">App Settings</h1>
          <p className="text-gray-600 mt-1">Configure your application settings</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiSave />
          {saving ? 'Saving...' : 'Save Changes'}
        </motion.button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <tab.icon />
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                General Settings
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Application Name
                </label>
                <input
                  type="text"
                  value={settings.appName}
                  onChange={(e) => updateSetting('appName', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  App Description
                </label>
                <textarea
                  value={settings.appDescription}
                  onChange={(e) => updateSetting('appDescription', e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Support Email
                </label>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => updateSetting('supportEmail', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode}
                      onChange={(e) =>
                        updateSetting('maintenanceMode', e.target.checked)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Maintenance Mode
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1 ml-6">
                    Disable user access for maintenance
                  </p>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.registrationEnabled}
                      onChange={(e) =>
                        updateSetting('registrationEnabled', e.target.checked)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Allow Registration
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1 ml-6">
                    Enable new user registrations
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Payment Settings */}
          {activeTab === 'payment' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Payment Settings
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Withdrawal Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.minimumWithdrawal}
                  onChange={(e) =>
                    updateSetting('minimumWithdrawal', parseFloat(e.target.value))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Processing Time
                </label>
                <input
                  type="text"
                  value={settings.paymentProcessingTime}
                  onChange={(e) =>
                    updateSetting('paymentProcessingTime', e.target.value)
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Available Payment Methods
                </label>
                <div className="space-y-2">
                  {['paypal', 'bank', 'crypto', 'mobile'].map((method) => (
                    <label key={method} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={settings.paymentMethods.includes(method)}
                        onChange={(e) => {
                          const methods = e.target.checked
                            ? [...settings.paymentMethods, method]
                            : settings.paymentMethods.filter((m) => m !== method);
                          updateSetting('paymentMethods', methods);
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700 capitalize">
                        {method}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Referral Signup Bonus ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={settings.referralBonus}
                    onChange={(e) =>
                      updateSetting('referralBonus', parseFloat(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Referral Commission (%)
                  </label>
                  <input
                    type="number"
                    value={settings.referralCommission}
                    onChange={(e) =>
                      updateSetting('referralCommission', parseInt(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tier Settings */}
          {activeTab === 'tiers' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                User Tier Configuration
              </h2>

              {Object.entries(settings.tiers).map(([key, tier]) => (
                <div
                  key={key}
                  className="p-6 border border-gray-200 rounded-xl space-y-4"
                >
                  <h3 className="text-xl font-bold text-gray-900 capitalize">
                    {tier.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Tasks Required
                      </label>
                      <input
                        type="number"
                        value={tier.minTasks}
                        onChange={(e) =>
                          updateNestedSetting('tiers', key, {
                            ...tier,
                            minTasks: parseInt(e.target.value)
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rate Multiplier
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={tier.rateMultiplier}
                        onChange={(e) =>
                          updateNestedSetting('tiers', key, {
                            ...tier,
                            rateMultiplier: parseFloat(e.target.value)
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Features
                    </label>
                    <div className="space-y-2">
                      {tier.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...tier.features];
                              newFeatures[index] = e.target.value;
                              updateNestedSetting('tiers', key, {
                                ...tier,
                                features: newFeatures
                              });
                            }}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => {
                              const newFeatures = tier.features.filter(
                                (_, i) => i !== index
                              );
                              updateNestedSetting('tiers', key, {
                                ...tier,
                                features: newFeatures
                              });
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          updateNestedSetting('tiers', key, {
                            ...tier,
                            features: [...tier.features, 'New Feature']
                          });
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        + Add Feature
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Email Settings */}
          {activeTab === 'email' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Email Configuration
              </h2>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) =>
                      updateSetting('emailNotifications', e.target.checked)
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Enable Email Notifications
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Provider
                </label>
                <select
                  value={settings.emailProvider}
                  onChange={(e) => updateSetting('emailProvider', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="sendgrid">SendGrid</option>
                  <option value="mailgun">Mailgun</option>
                  <option value="ses">Amazon SES</option>
                  <option value="smtp">Custom SMTP</option>
                </select>
              </div>
            </div>
          )}

          {/* Advanced Settings */}
          {activeTab === 'advanced' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Advanced Settings
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Tasks Per Day
                  </label>
                  <input
                    type="number"
                    value={settings.maxTasksPerDay}
                    onChange={(e) =>
                      updateSetting('maxTasksPerDay', parseInt(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Cooldown (seconds)
                  </label>
                  <input
                    type="number"
                    value={settings.taskCooldown}
                    onChange={(e) =>
                      updateSetting('taskCooldown', parseInt(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session Timeout (minutes)
                  </label>
                  <input
                    type="number"
                    value={settings.sessionTimeout}
                    onChange={(e) =>
                      updateSetting('sessionTimeout', parseInt(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Login Attempts
                  </label>
                  <input
                    type="number"
                    value={settings.maxLoginAttempts}
                    onChange={(e) =>
                      updateSetting('maxLoginAttempts', parseInt(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    API Rate Limit (per minute)
                  </label>
                  <input
                    type="number"
                    value={settings.apiRateLimit}
                    onChange={(e) =>
                      updateSetting('apiRateLimit', parseInt(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableTwoFactor}
                    onChange={(e) =>
                      updateSetting('enableTwoFactor', e.target.checked)
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Enable Two-Factor Authentication
                  </span>
                </label>
                <p className="text-xs text-gray-500 mt-1 ml-6">
                  Require 2FA for admin accounts
                </p>
              </div>

              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h3 className="text-sm font-semibold text-red-900 mb-2">
                  Danger Zone
                </h3>
                <p className="text-sm text-red-700 mb-3">
                  These actions are irreversible. Please proceed with caution.
                </p>
                <div className="space-y-2">
                  <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm">
                    Clear All User Data
                  </button>
                  <button className="ml-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm">
                    Reset Application
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;

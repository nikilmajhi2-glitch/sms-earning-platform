import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import { getUserProfile, updateUserProfile } from '../../firebase/userService';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiEdit2,
  FiSave,
  FiX,
  FiAward,
  FiTrendingUp
} from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ProgressBar from '../../components/common/ProgressBar';
import { formatCurrency, getTierInfo } from '../../utils/helpers';
import DeviceManager from '../../components/user/DeviceManager';

const Profile = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadProfile();
  }, [user.uid]);

  const loadProfile = async () => {
    try {
      const data = await getUserProfile(user.uid);
      setProfile(data);
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        address: data.address || ''
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load profile'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateUserProfile(user.uid, formData);
      
      addNotification({
        type: 'success',
        message: 'Profile updated successfully! ✓'
      });

      setEditing(false);
      loadProfile();
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Failed to update profile'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name || '',
      phone: profile.phone || '',
      address: profile.address || ''
    });
    setEditing(false);
  };

  if (loading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  const tierInfo = getTierInfo(profile?.tier);
  const progressToNextTier = ((profile?.stats?.totalEarnings || 0) / tierInfo.nextTierAmount) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white">
              {profile?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-1">{profile?.name || 'User'}</h1>
              <p className="text-blue-100">{user.email}</p>
            </div>
          </div>

          <button
            onClick={() => setEditing(!editing)}
            className="px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-lg hover:bg-opacity-30 transition-colors flex items-center gap-2"
          >
            {editing ? <FiX /> : <FiEdit2 />}
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Personal Information
            </h2>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FiUser />
                  Full Name
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{profile?.name || 'Not set'}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FiMail />
                  Email Address
                </label>
                <p className="text-gray-900">{user.email}</p>
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              {/* Phone */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FiPhone />
                  Phone Number
                </label>
                {editing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{profile?.phone || 'Not set'}</p>
                )}
              </div>

              {/* Address */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FiMapPin />
                  Address
                </label>
                {editing ? (
                  <textarea
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{profile?.address || 'Not set'}</p>
                )}
              </div>
            </div>

            {editing && (
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleCancel}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <FiX />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 flex items-center justify-center gap-2"
                >
                  <FiSave />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          {/* Device Manager */}
          <DeviceManager
            devices={profile?.devices || []}
            onAddDevice={(device) => {
              // Handle add device
              console.log('Add device:', device);
            }}
            onRemoveDevice={(deviceId) => {
              // Handle remove device
              console.log('Remove device:', deviceId);
            }}
          />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Tier Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center gap-3 mb-4">
              <FiAward className="w-8 h-8" />
              <div>
                <p className="text-sm text-yellow-100">Current Tier</p>
                <p className="text-2xl font-bold capitalize">{profile?.tier || 'Bronze'}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-yellow-100 mb-2">
                  Progress to {tierInfo.nextTier}
                </p>
                <ProgressBar
                  progress={progressToNextTier}
                  showPercentage={false}
                  color="blue"
                  height="h-2"
                />
                <p className="text-xs text-yellow-100 mt-2">
                  {formatCurrency(profile?.stats?.totalEarnings || 0)} / {formatCurrency(tierInfo.nextTierAmount)}
                </p>
              </div>

              <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-yellow-100 mb-1">Benefits:</p>
                <ul className="text-sm space-y-1">
                  <li>• {tierInfo.bonus}% Bonus on tasks</li>
                  <li>• Priority support</li>
                  <li>• Exclusive tasks</li>
                </ul>
              </div>
            </div>
          </motion.div>

          {/* Stats Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FiTrendingUp />
              Your Stats
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tasks Completed</span>
                <span className="font-bold text-gray-900">
                  {profile?.stats?.tasksCompleted || 0}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">SMS Sent</span>
                <span className="font-bold text-gray-900">
                  {profile?.stats?.totalSMSSent || 0}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Success Rate</span>
                <span className="font-bold text-green-600">
                  {profile?.stats?.successRate || 0}%
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Earned</span>
                <span className="font-bold text-green-600">
                  {formatCurrency(profile?.stats?.totalEarnings || 0)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Member Since</span>
                <span className="font-bold text-gray-900">
                  {profile?.createdAt?.toDate().toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Account Status
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Email Verified</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  user.emailVerified
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {user.emailVerified ? '✓ Verified' : '✗ Not Verified'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-600">Phone Verified</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  profile?.phoneVerified
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {profile?.phoneVerified ? '✓ Verified' : '✗ Not Verified'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-600">Account Status</span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  ✓ Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;


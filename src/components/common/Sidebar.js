import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHome,
  FiShoppingBag,
  FiActivity,
  FiClock,
  FiDollarSign,
  FiUsers,
  FiUser,
  FiAward,
  FiSettings
} from 'react-icons/fi';

const Sidebar = ({ userProfile }) => {
  const menuItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/marketplace', icon: FiShoppingBag, label: 'Task Marketplace' },
    { path: '/active-tasks', icon: FiActivity, label: 'Active Tasks' },
    { path: '/history', icon: FiClock, label: 'History' },
    { path: '/earnings', icon: FiDollarSign, label: 'Earnings' },
    { path: '/referrals', icon: FiUsers, label: 'Referrals' },
    { path: '/achievements', icon: FiAward, label: 'Achievements' },
    { path: '/profile', icon: FiUser, label: 'Profile' },
    { path: '/settings', icon: FiSettings, label: 'Settings' }
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4">
        {/* User Quick Info */}
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {userProfile?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{userProfile?.name}</p>
              <p className="text-xs text-gray-600 capitalize">{userProfile?.tier} Tier</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="bg-white p-2 rounded text-center">
              <p className="text-xs text-gray-600">Tasks</p>
              <p className="text-lg font-bold text-blue-600">
                {userProfile?.stats?.tasksCompleted || 0}
              </p>
            </div>
            <div className="bg-white p-2 rounded text-center">
              <p className="text-xs text-gray-600">SMS</p>
              <p className="text-lg font-bold text-purple-600">
                {userProfile?.stats?.totalSMSSent || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1 h-6 bg-blue-600 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;


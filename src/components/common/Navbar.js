import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiBell, FiUser, FiLogOut, FiSettings, FiDollarSign } from 'react-icons/fi';
import { formatCurrency } from '../../utils/helpers';

const Navbar = ({ user, userProfile, onLogout }) => {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-40">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">₹</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">SMS Earning</h1>
              <p className="text-xs text-gray-500">Earn Money by Sending SMS</p>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-6">
            {/* Balance */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-lg"
            >
              <FiDollarSign className="text-green-600" />
              <div>
                <p className="text-xs text-gray-600">Balance</p>
                <p className="text-lg font-bold text-green-600">
                  {formatCurrency(userProfile?.balance || 0)}
                </p>
              </div>
            </motion.div>

            {/* Notifications */}
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FiBell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                  {userProfile?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">
                    {userProfile?.name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {userProfile?.tier || 'Bronze'} Member
                  </p>
                </div>
              </button>

              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl py-2 border border-gray-200"
                >
                  <a
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50"
                  >
                    <FiUser size={18} />
                    <span>Profile</span>
                  </a>
                  <a
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50"
                  >
                    <FiSettings size={18} />
                    <span>Settings</span>
                  </a>
                  <hr className="my-2" />
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-red-50 text-red-600 w-full"
                  >
                    <FiLogOut size={18} />
                    <span>Logout</span>
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


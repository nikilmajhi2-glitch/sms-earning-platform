import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import {
  getReferralData,
  generateReferralCode
} from '../../firebase/referralService';
import {
  FiUsers,
  FiCopy,
  FiShare2,
  FiGift,
  FiDollarSign
} from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { REFERRAL_BONUS } from '../../utils/constants';

const Referrals = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [referralData, setReferralData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadReferralData();
  }, [user.uid]);

  const loadReferralData = async () => {
    try {
      const data = await getReferralData(user.uid);
      if (!data.code) {
        const code = await generateReferralCode(user.uid);
        data.code = code;
      }
      setReferralData(data);
    } catch (error) {
      console.error('Error loading referrals:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load referral data'
      });
    } finally {
      setLoading(false);
    }
  };

  const copyReferralCode = () => {
    navigator.clipboard.writeText(referralData.code);
    setCopied(true);
    addNotification({
      type: 'success',
      message: 'Referral code copied! 📋'
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareReferral = async () => {
    const shareData = {
      title: 'Join SMS Earning App',
      text: `Use my referral code "${referralData.code}" to earn ₹${REFERRAL_BONUS} bonus on signup!`,
      url: `${window.location.origin}/register?ref=${referralData.code}`
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        addNotification({
          type: 'success',
          message: 'Thanks for sharing! 🎉'
        });
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error sharing:', error);
        }
      }
    } else {
      navigator.clipboard.writeText(shareData.url);
      addNotification({
        type: 'success',
        message: 'Referral link copied! 📋'
      });
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading referrals..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Refer & Earn</h1>
            <p className="text-purple-100">
              Invite friends and earn ₹{REFERRAL_BONUS} for each referral
            </p>
          </div>
          <div className="text-6xl">🎁</div>
        </div>
      </motion.div>

      {/* How it Works */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          How Referral Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">🔗</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Share Link</h3>
            <p className="text-sm text-gray-600">
              Share your unique referral code with friends
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">✨</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Friend Joins</h3>
            <p className="text-sm text-gray-600">
              They sign up using your referral code
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">💰</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">You Both Earn</h3>
            <p className="text-sm text-gray-600">
              Both get ₹{REFERRAL_BONUS} bonus instantly
            </p>
          </div>
        </div>
      </div>

      {/* Referral Code Card */}
      <motion.div
        whileHover={{ y: -4 }}
        className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-xl p-8 text-white"
      >
        <h3 className="text-xl font-bold mb-4">Your Referral Code</h3>
        
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-6 mb-4">
          <p className="text-sm text-purple-100 mb-2">Share this code:</p>
          <div className="flex items-center gap-3">
            <p className="text-4xl font-bold font-mono tracking-wider">
              {referralData?.code || 'LOADING...'}
            </p>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={copyReferralCode}
              className="p-3 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
            >
              <FiCopy className="w-6 h-6" />
            </motion.button>
          </div>
          {copied && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-green-300 mt-2"
            >
              ✓ Copied to clipboard!
            </motion.p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={copyReferralCode}
            className="flex-1 bg-white text-purple-600 py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-colors flex items-center justify-center gap-2"
          >
            <FiCopy />
            Copy Code
          </button>
          <button
            onClick={shareReferral}
            className="flex-1 bg-white bg-opacity-20 backdrop-blur-sm py-3 rounded-lg font-semibold hover:bg-opacity-30 transition-colors flex items-center justify-center gap-2"
          >
            <FiShare2 />
            Share Link
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Referrals</p>
              <p className="text-3xl font-bold text-blue-600">
                {referralData?.totalReferrals || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <FiDollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Earned from Referrals</p>
              <p className="text-3xl font-bold text-green-600">
                {formatCurrency(referralData?.totalEarnings || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-purple-50 rounded-lg">
              <FiGift className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Referrals</p>
              <p className="text-3xl font-bold text-purple-600">
                {referralData?.activeReferrals || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Referral List */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Your Referrals</h2>
        </div>

        {!referralData?.referrals || referralData.referrals.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              No Referrals Yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start inviting friends to earn bonus money!
            </p>
            <button
              onClick={shareReferral}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold"
            >
              Share Now
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {referralData.referrals.map((referral, index) => (
              <motion.div
                key={referral.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {referral.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {referral.name || 'User'}
                      </p>
                      <p className="text-sm text-gray-500">
                        Joined {formatDate(referral.joinedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-green-600">
                      +{formatCurrency(referral.bonusEarned || REFERRAL_BONUS)}
                    </p>
                    <p className="text-xs text-gray-500">Bonus Earned</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Bonus Terms */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
        <h3 className="font-semibold text-yellow-900 mb-2">Bonus Terms</h3>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Both you and your friend get ₹{REFERRAL_BONUS} bonus</li>
          <li>• Bonus is added instantly upon successful registration</li>
          <li>• Your friend must use your code during signup</li>
          <li>• Bonus can be withdrawn after completing 5 tasks</li>
          <li>• No limit on number of referrals</li>
        </ul>
      </div>
    </div>
  );
};

export default Referrals;


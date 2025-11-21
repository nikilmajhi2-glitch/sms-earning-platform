import React from 'react';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { FiGift, FiFire } from 'react-icons/fi';
import { formatCurrency } from '../../utils/helpers';

const DailyBonus = ({ bonusData, onClaim }) => {
  const [showConfetti, setShowConfetti] = React.useState(false);
  
  const handleClaim = () => {
    setShowConfetti(true);
    onClaim();
    setTimeout(() => setShowConfetti(false), 3000);
  };
  
  return (
    <>
      {showConfetti && <Confetti recycle={false} numberOfPieces={200} />}

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gradient-to-r from-orange-400 via-pink-500 to-purple-500 rounded-xl p-6 text-white relative overflow-hidden"
      >
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white bg-opacity-20 rounded-lg">
                <FiGift className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Daily Bonus</h3>
                <p className="text-sm text-white text-opacity-90">
                  Keep your streak going!
                </p>
              </div>
            </div>

            {bonusData.currentStreak > 0 && (
              <div className="flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                <FiFire className="text-orange-300" />
                <div>
                  <p className="text-xs">Streak</p>
                  <p className="text-lg font-bold">{bonusData.currentStreak} days</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-white text-opacity-90 mb-1">
                Next Reward
              </p>
              <p className="text-4xl font-bold">
                {formatCurrency(bonusData.nextBonus)}
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClaim}
              disabled={!bonusData.canClaim}
              className={`px-6 py-3 rounded-lg font-semibold text-lg ${
                bonusData.canClaim
                  ? 'bg-white text-purple-600 hover:bg-opacity-90'
                  : 'bg-white bg-opacity-30 cursor-not-allowed'
              }`}
            >
              {bonusData.canClaim ? 'Claim Now! 🎁' : 'Claimed Today ✓'}
            </motion.button>
          </div>

          {bonusData.lastClaim && !bonusData.canClaim && (
            <p className="text-xs text-white text-opacity-75 mt-3">
              Come back tomorrow for your next bonus!
            </p>
          )}
        </div>
      </motion.div>
    </>
  );
};

export default DailyBonus;
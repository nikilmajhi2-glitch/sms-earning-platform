import React from 'react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { formatCurrency } from '../../utils/helpers';

const QuickStats = ({
  icon,
  title,
  value,
  format = 'number',
  change,
  changeType = 'positive'
}) => {
  const formatValue = (val) => {
    if (format === 'currency') return formatCurrency(val);
    return val;
  };

  return (
    <motion.div
      whileHover={{ y: -4, shadow: 'lg' }}
      className="bg-white rounded-xl shadow-md p-6 border border-gray-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-gray-50 rounded-lg">
          {icon}
        </div>
      </div>

      <h3 className="text-sm text-gray-600 mb-2">{title}</h3>
      
      <div className="text-3xl font-bold text-gray-900 mb-2">
        {format === 'currency' ? '₹' : ''}
        <CountUp
          end={value}
          duration={2}
          separator=","
          decimals={format === 'currency' ? 2 : 0}
        />
      </div>

      {change && (
        <div className={`flex items-center gap-1 text-sm ${
          changeType === 'positive' ? 'text-green-600' : 'text-red-600'
        }`}>
          <span>{change}</span>
        </div>
      )}
    </motion.div>
  );
};

export default QuickStats;

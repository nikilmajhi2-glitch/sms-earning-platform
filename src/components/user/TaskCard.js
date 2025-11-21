import React from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiDollarSign, FiSend, FiTrendingUp } from 'react-icons/fi';
import { formatCurrency, calculateEstimatedTime, getPriorityColor } from '../../utils/helpers';

const TaskCard = ({ task, onPick }) => {
  const totalEarning = task.commissionPerSMS * task.totalContacts;
  const estimatedTime = calculateEstimatedTime(task.totalContacts);

  return (
    <motion.div
      whileHover={{ y: -4, shadow: 'xl' }}
      className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:border-blue-300 transition-all"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
            <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
          </div>
          <p className="text-sm text-gray-600">{task.description}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 rounded-lg">
            <FiSend className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-600">Total SMS</p>
            <p className="text-lg font-bold text-gray-900">{task.totalContacts}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-2 bg-green-50 rounded-lg">
            <FiDollarSign className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-600">Earning</p>
            <p className="text-lg font-bold text-green-600">
              {formatCurrency(totalEarning)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-50 rounded-lg">
            <FiTrendingUp className="text-purple-600" />
          </div>
          <div>
            <p className="text-xs text-gray-600">Per SMS</p>
            <p className="text-lg font-bold text-purple-600">
              {formatCurrency(task.commissionPerSMS)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-50 rounded-lg">
            <FiClock className="text-orange-600" />
          </div>
          <div>
            <p className="text-xs text-gray-600">Est. Time</p>
            <p className="text-sm font-bold text-orange-600">{estimatedTime}</p>
          </div>
        </div>
      </div>

      {/* Message Preview */}
      {task.messageTemplate && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 mb-1">Message Preview:</p>
          <p className="text-sm text-gray-700 line-clamp-2">
            {task.messageTemplate}
          </p>
        </div>
      )}

      {/* Action Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onPick(task)}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all"
      >
        Pick This Task 🚀
      </motion.button>
    </motion.div>
  );
};

export default TaskCard;

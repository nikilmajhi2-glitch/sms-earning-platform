import React from 'react';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { FiSend, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';
import { formatCurrency, formatRelativeTime } from '../../utils/helpers';
import ProgressBar from '../common/ProgressBar';

const ActiveTaskMonitor = ({ task }) => {
  const progress = task.progress || {};
  const percentage = ((progress.sentCount / progress.totalContacts) * 100) || 0;
  const successRate = progress.sentCount > 0 
    ? ((progress.deliveredCount / progress.sentCount) * 100) 
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            Task in Progress
          </h3>
          <p className="text-sm text-gray-600">
            Started {formatRelativeTime(task.pickedAt)}
          </p>
        </div>
        <div className="w-20 h-20">
          <CircularProgressbar
            value={percentage}
            text={`${percentage.toFixed(0)}%`}
            styles={buildStyles({
              textSize: '24px',
              pathColor: '#3b82f6',
              textColor: '#1f2937',
              trailColor: '#e5e7eb'
            })}
          />
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <FiSend className="w-5 h-5 text-blue-600 mx-auto mb-1" />
          <p className="text-xs text-gray-600">Sent</p>
          <p className="text-lg font-bold text-blue-600">{progress.sentCount}</p>
        </div>

        <div className="text-center p-3 bg-green-50 rounded-lg">
          <FiCheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
          <p className="text-xs text-gray-600">Delivered</p>
          <p className="text-lg font-bold text-green-600">{progress.deliveredCount}</p>
        </div>

        <div className="text-center p-3 bg-red-50 rounded-lg">
          <FiXCircle className="w-5 h-5 text-red-600 mx-auto mb-1" />
          <p className="text-xs text-gray-600">Failed</p>
          <p className="text-lg font-bold text-red-600">{progress.failedCount}</p>
        </div>

        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <FiClock className="w-5 h-5 text-orange-600 mx-auto mb-1" />
          <p className="text-xs text-gray-600">Pending</p>
          <p className="text-lg font-bold text-orange-600">{progress.pendingCount}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <ProgressBar
          progress={percentage}
          label="Overall Progress"
          color="blue"
          height="h-3"
        />
      </div>

      {/* Success Rate */}
      <div className="mb-6">
        <ProgressBar
          progress={successRate}
          label="Success Rate"
          color="green"
          height="h-2"
        />
      </div>

      {/* Earnings */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
        <div>
          <p className="text-sm text-gray-600">Earned So Far</p>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(task.earnings?.earned || 0)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Expected</p>
          <p className="text-lg font-semibold text-gray-700">
            {formatCurrency(task.earnings?.expected || 0)}
          </p>
        </div>
      </div>

      {/* Device Status */}
      {task.deviceId && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-700">Device Connected</span>
          </div>
          <span className="text-xs text-gray-500">{task.deviceId}</span>
        </div>
      )}
    </motion.div>
  );
};

export default ActiveTaskMonitor;


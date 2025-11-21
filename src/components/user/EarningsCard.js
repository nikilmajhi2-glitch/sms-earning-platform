import React from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { FiTrendingUp, FiDollarSign, FiCalendar } from 'react-icons/fi';
import { formatCurrency } from '../../utils/helpers';

const EarningsCard = ({ analytics }) => {
  // Mock data for chart - in real app, fetch from analytics
  const chartData = [
    { date: 'Mon', earnings: 45 },
    { date: 'Tue', earnings: 78 },
    { date: 'Wed', earnings: 120 },
    { date: 'Thu', earnings: 95 },
    { date: 'Fri', earnings: 150 },
    { date: 'Sat', earnings: 180 },
    { date: 'Sun', earnings: 160 }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Earnings Overview
          </h2>
          <p className="text-sm text-gray-600">Your earning performance this week</p>
        </div>
        <div className="flex items-center gap-2 text-green-600">
          <FiTrendingUp size={20} />
          <span className="font-semibold">+12% this week</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <FiDollarSign className="text-blue-600" />
            <p className="text-sm text-gray-600">Total Earnings</p>
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(analytics?.totalEarnings || 0)}
          </p>
        </div>

        <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <FiCalendar className="text-green-600" />
            <p className="text-sm text-gray-600">This Week</p>
          </div>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(chartData.reduce((sum, day) => sum + day.earnings, 0))}
          </p>
        </div>

        <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <FiTrendingUp className="text-purple-600" />
            <p className="text-sm text-gray-600">Avg/Day</p>
          </div>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(chartData.reduce((sum, day) => sum + day.earnings, 0) / 7)}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}
              formatter={(value) => formatCurrency(value)}
            />
            <Area
              type="monotone"
              dataKey="earnings"
              stroke="#3b82f6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorEarnings)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default EarningsCard;


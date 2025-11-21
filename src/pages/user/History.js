import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { getTaskHistory } from '../../firebase/taskService';
import { FiClock, FiCheckCircle, FiDownload } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/helpers';

const History = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, today, week, month

  useEffect(() => {
    loadHistory();
  }, [user.uid]);

  const loadHistory = async () => {
    try {
      const tasks = await getTaskHistory(user.uid, 100);
      setHistory(tasks);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredHistory = () => {
    const now = new Date();
    
    switch (filter) {
      case 'today':
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return history.filter(task => 
          task.completedAt?.toDate() >= today
        );
      
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return history.filter(task =>
          task.completedAt?.toDate() >= weekAgo
        );
      
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return history.filter(task =>
          task.completedAt?.toDate() >= monthAgo
        );
      
      default:
        return history;
    }
  };

  const filteredHistory = getFilteredHistory();

  const totalEarnings = filteredHistory.reduce(
    (sum, task) => sum + (task.earnings?.earned || 0),
    0
  );

  const totalSMS = filteredHistory.reduce(
    (sum, task) => sum + (task.progress?.deliveredCount || 0),
    0
  );

  if (loading) {
    return <LoadingSpinner text="Loading task history..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-md p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <FiClock className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Task History</h1>
              <p className="text-gray-600">View all your completed tasks</p>
            </div>
          </div>

          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <FiDownload />
            <span>Export</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mt-6">
          {['all', 'today', 'week', 'month'].map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                filter === filterOption
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filterOption}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-600 mb-1">Total Tasks</p>
          <p className="text-3xl font-bold text-blue-600">{filteredHistory.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-600 mb-1">SMS Delivered</p>
          <p className="text-3xl font-bold text-purple-600">{totalSMS}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-600 mb-1">Total Earned</p>
          <p className="text-3xl font-bold text-green-600">{formatCurrency(totalEarnings)}</p>
        </div>
      </div>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-md p-12 text-center"
        >
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            No History Yet
          </h3>
          <p className="text-gray-600">
            Complete tasks to see them appear here
          </p>
        </motion.div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Task
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    SMS Sent
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Success Rate
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Earned
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                    Completed
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredHistory.map((task, index) => (
                  <motion.tr
                    key={task.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-50 rounded-lg">
                          <FiCheckCircle className="text-green-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {task.originalTask?.title || 'SMS Task'}
                          </p>
                          <p className="text-sm text-gray-500">ID: {task.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">
                        {task.progress?.deliveredCount || 0}
                      </p>
                      <p className="text-sm text-gray-500">
                        of {task.progress?.totalContacts || 0}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full"
                            style={{
                              width: `${
                                ((task.progress?.deliveredCount || 0) /
                                  (task.progress?.sentCount || 1)) *
                                100
                              }%`
                            }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {(
                            ((task.progress?.deliveredCount || 0) /
                              (task.progress?.sentCount || 1)) *
                            100
                          ).toFixed(0)}
                          %
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-green-600">
                        {formatCurrency(task.earnings?.earned || 0)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600">
                        {formatDate(task.completedAt)}
                      </p>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;


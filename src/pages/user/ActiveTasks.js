import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { getUserActiveTasks } from '../../firebase/taskService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ActiveTaskMonitor from '../../components/user/ActiveTaskMonitor';
import { FiActivity, FiAlertCircle } from 'react-icons/fi';

const ActiveTasks = () => {
  const { user } = useAuth();
  const [activeTasks, setActiveTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = getUserActiveTasks(user.uid, (tasks) => {
      setActiveTasks(tasks);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user.uid]);

  if (loading) {
    return <LoadingSpinner text="Loading active tasks..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-md p-6"
      >
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <FiActivity className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Active Tasks</h1>
            <p className="text-gray-600">Monitor your ongoing SMS tasks</p>
          </div>
        </div>
      </motion.div>

      {/* Info Banner */}
      {activeTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-lg flex items-start gap-3"
        >
          <FiAlertCircle className="text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-blue-900">Keep Your Device Active</p>
            <p className="text-sm text-blue-700">
              Make sure your device stays connected and has sufficient balance to send SMS.
            </p>
          </div>
        </motion.div>
      )}

      {/* Active Tasks List */}
      {activeTasks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-md p-12 text-center"
        >
          <div className="text-6xl mb-4">📱</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            No Active Tasks
          </h3>
          <p className="text-gray-600 mb-6">
            Head to the marketplace to pick a new task and start earning!
          </p>
          <a
            href="/marketplace"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
          >
            Browse Tasks 🚀
          </a>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ActiveTaskMonitor task={task} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Tips Section */}
      {activeTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-md p-6"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">💡 Tips for Better Performance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">✅</span>
              <div>
                <p className="font-semibold text-gray-900">Keep SMS App Open</p>
                <p className="text-sm text-gray-600">Minimize other apps to ensure smooth sending</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">📶</span>
              <div>
                <p className="font-semibold text-gray-900">Strong Network</p>
                <p className="text-sm text-gray-600">Use WiFi or good mobile data for better delivery</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">🔋</span>
              <div>
                <p className="font-semibold text-gray-900">Battery Level</p>
                <p className="text-sm text-gray-600">Keep device charged above 20% while sending</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">💳</span>
              <div>
                <p className="font-semibold text-gray-900">Check Balance</p>
                <p className="text-sm text-gray-600">Ensure sufficient SMS balance in your plan</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ActiveTasks;


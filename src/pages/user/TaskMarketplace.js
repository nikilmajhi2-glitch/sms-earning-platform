import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import { getAvailableTasks, pickTask } from '../../firebase/taskService';
import { FiSearch, FiFilter, FiRefreshCw } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TaskCard from '../../components/user/TaskCard';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { TASK_CATEGORIES } from '../../utils/constants';

const TaskMarketplace = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [user.uid]);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchTerm, selectedCategory]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const availableTasks = await getAvailableTasks(user.uid);
      setTasks(availableTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load tasks'
      });
    } finally {
      setLoading(false);
    }
  };

  const filterTasks = () => {
    let filtered = [...tasks];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(task => task.category === selectedCategory);
    }

    setFilteredTasks(filtered);
  };

  const handlePickTask = async () => {
    if (!selectedTask) return;

    try {
      setPicking(true);
      await pickTask(user.uid, selectedTask.id);
      
      addNotification({
        type: 'success',
        message: 'Task picked successfully! 🎉'
      });

      loadTasks();
      setShowConfirm(false);
      setSelectedTask(null);
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Failed to pick task'
      });
    } finally {
      setPicking(false);
    }
  };

  const openPickConfirm = (task) => {
    setSelectedTask(task);
    setShowConfirm(true);
  };

  if (loading) {
    return <LoadingSpinner text="Loading available tasks..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-md p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Task Marketplace
            </h1>
            <p className="text-gray-600">
              Browse and pick SMS tasks to complete
            </p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadTasks}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <FiRefreshCw />
            <span>Refresh</span>
          </motion.button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-600 mb-1">Available Tasks</p>
          <p className="text-3xl font-bold text-blue-600">{tasks.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-600 mb-1">Total SMS Available</p>
          <p className="text-3xl font-bold text-purple-600">
            {tasks.reduce((sum, task) => sum + task.totalContacts, 0)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-600 mb-1">Potential Earnings</p>
          <p className="text-3xl font-bold text-green-600">
            ₹{tasks.reduce((sum, task) => sum + (task.totalContacts * task.commissionPerSMS), 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Task Grid */}
      {filteredTasks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-md p-12 text-center"
        >
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            No Tasks Available
          </h3>
          <p className="text-gray-600">
            {searchTerm || selectedCategory !== 'all'
              ? 'Try adjusting your filters'
              : 'Check back later for new tasks'}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTasks.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <TaskCard task={task} onPick={openPickConfirm} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setSelectedTask(null);
        }}
        onConfirm={handlePickTask}
        title="Pick This Task?"
        message={
          selectedTask && (
            <div className="mt-4">
              <p className="text-gray-700 mb-2">
                You're about to pick: <strong>{selectedTask.title}</strong>
              </p>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-gray-700">
                  • {selectedTask.totalContacts} SMS to send
                </p>
                <p className="text-sm text-gray-700">
                  • Earn ₹{(selectedTask.totalContacts * selectedTask.commissionPerSMS).toFixed(2)}
                </p>
                <p className="text-sm text-gray-700">
                  • Est. time: {Math.ceil(selectedTask.totalContacts / 50)} minutes
                </p>
              </div>
            </div>
          )
        }
        confirmText={picking ? 'Picking...' : 'Yes, Pick Task'}
        type="info"
      />
    </div>
  );
};

export default TaskMarketplace;


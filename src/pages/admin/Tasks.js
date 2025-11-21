import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiPause,
  FiPlay,
  FiCopy
} from 'react-icons/fi';
import {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskStatus
} from '../../firebase/adminService';
import { useNotification } from '../../contexts/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency, formatNumber } from '../../utils/helpers';

const AdminTasks = () => {
  const { addNotification } = useNotification();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'promotional',
    message: '',
    reward: 0,
    maxCompletions: 100,
    requiredTier: 'bronze',
    targetCountries: ['all'],
    expiresAt: ''
  });

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const data = await getAllTasks();
      setTasks(data);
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

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'promotional',
      message: '',
      reward: 0,
      maxCompletions: 100,
      requiredTier: 'bronze',
      targetCountries: ['all'],
      expiresAt: ''
    });
    setSelectedTask(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      addNotification({ type: 'error', message: 'Title is required' });
      return;
    }
    if (!formData.message.trim()) {
      addNotification({ type: 'error', message: 'Message is required' });
      return;
    }
    if (formData.reward <= 0) {
      addNotification({ type: 'error', message: 'Reward must be greater than 0' });
      return;
    }

    try {
      if (selectedTask) {
        await updateTask(selectedTask.id, formData);
        addNotification({
          type: 'success',
          message: 'Task updated successfully! ✨'
        });
      } else {
        await createTask(formData);
        addNotification({
          type: 'success',
          message: 'Task created successfully! 🎉'
        });
      }

      setShowTaskModal(false);
      resetForm();
      loadTasks();
    } catch (error) {
      addNotification({
        type: 'error',
        message: `Failed to ${selectedTask ? 'update' : 'create'} task`
      });
    }
  };

  const handleEdit = (task) => {
    setSelectedTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      category: task.category,
      message: task.message,
      reward: task.reward,
      maxCompletions: task.maxCompletions,
      requiredTier: task.requiredTier,
      targetCountries: task.targetCountries || ['all'],
      expiresAt: task.expiresAt || ''
    });
    setShowTaskModal(true);
  };

  const handleDelete = async () => {
    try {
      await deleteTask(selectedTask.id);
      addNotification({
        type: 'success',
        message: 'Task deleted successfully'
      });
      setShowDeleteDialog(false);
      setSelectedTask(null);
      loadTasks();
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to delete task'
      });
    }
  };

  const handleToggleStatus = async (taskId, currentStatus) => {
    try {
      await toggleTaskStatus(taskId, currentStatus);
      addNotification({
        type: 'success',
        message: `Task ${currentStatus === 'active' ? 'paused' : 'activated'}`
      });
      loadTasks();
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to update task status'
      });
    }
  };

  const duplicateTask = (task) => {
    setFormData({
      title: `${task.title} (Copy)`,
      description: task.description,
      category: task.category,
      message: task.message,
      reward: task.reward,
      maxCompletions: task.maxCompletions,
      requiredTier: task.requiredTier,
      targetCountries: task.targetCountries || ['all'],
      expiresAt: ''
    });
    setShowTaskModal(true);
  };

  if (loading) {
    return <LoadingSpinner text="Loading tasks..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
          <p className="text-gray-600 mt-1">Create and manage SMS tasks</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            resetForm();
            setShowTaskModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          <FiPlus />
          Create Task
        </motion.button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Tasks</p>
          <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Active Tasks</p>
          <p className="text-2xl font-bold text-green-600">
            {tasks.filter((t) => t.status === 'active').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Paused Tasks</p>
          <p className="text-2xl font-bold text-orange-600">
            {tasks.filter((t) => t.status === 'paused').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Completions</p>
          <p className="text-2xl font-bold text-blue-600">
            {tasks.reduce((sum, task) => sum + (task.stats?.completions || 0), 0)}
          </p>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task, index) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            {/* Task Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-xl font-bold text-gray-900">{task.title}</h3>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    task.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : task.status === 'paused'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {task.status}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">{task.description}</p>

              {/* Category Badge */}
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full capitalize">
                {task.category}
              </span>
            </div>

            {/* Task Stats */}
            <div className="p-6 bg-gray-50 border-b border-gray-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 mb-1">Reward</p>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(task.reward)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Completions</p>
                  <p className="text-lg font-bold text-blue-600">
                    {task.stats?.completions || 0} / {task.maxCompletions}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Success Rate</p>
                  <p className="text-lg font-bold text-purple-600">
                    {task.stats?.successRate || 0}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Required Tier</p>
                  <p className="text-lg font-bold text-gray-900 capitalize">
                    {task.requiredTier}
                  </p>
                </div>
              </div>
            </div>

            {/* Message Preview */}
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50">
              <p className="text-xs text-gray-600 mb-1">Message Preview:</p>
              <p className="text-sm text-gray-900 italic line-clamp-2">
                "{task.message}"
              </p>
            </div>

            {/* Actions */}
            <div className="p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(task)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit Task"
                >
                  <FiEdit2 />
                </button>

                <button
                  onClick={() => duplicateTask(task)}
                  className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  title="Duplicate Task"
                >
                  <FiCopy />
                </button>

                <button
                  onClick={() => handleToggleStatus(task.id, task.status)}
                  className={`p-2 rounded-lg transition-colors ${
                    task.status === 'active'
                      ? 'text-orange-600 hover:bg-orange-50'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                  title={task.status === 'active' ? 'Pause Task' : 'Activate Task'}
                >
                  {task.status === 'active' ? <FiPause /> : <FiPlay />}
                </button>
              </div>

              <button
                onClick={() => {
                  setSelectedTask(task);
                  setShowDeleteDialog(true);
                }}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Task"
              >
                <FiTrash2 />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">No Tasks Yet</h3>
          <p className="text-gray-600 mb-6">
            Create your first task to start earning with your users
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowTaskModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Create First Task
          </motion.button>
        </div>
      )}

      {/* Task Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowTaskModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                <h2 className="text-2xl font-bold">
                  {selectedTask ? 'Edit Task' : 'Create New Task'}
                </h2>
                <p className="text-blue-100 mt-1">
                  {selectedTask ? 'Update task details' : 'Fill in the task information'}
                </p>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="e.g., Promote Our New Product"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Brief description of the task..."
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Category & Tier */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="promotional">Promotional</option>
                      <option value="survey">Survey</option>
                      <option value="verification">Verification</option>
                      <option value="notification">Notification</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Required Tier
                    </label>
                    <select
                      value={formData.requiredTier}
                      onChange={(e) =>
                        setFormData({ ...formData, requiredTier: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="bronze">Bronze</option>
                      <option value="silver">Silver</option>
                      <option value="gold">Gold</option>
                      <option value="platinum">Platinum</option>
                    </select>
                  </div>
                </div>

                {/* SMS Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SMS Message * (Max 160 characters)
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="The SMS message users will send..."
                    rows="3"
                    maxLength={160}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.message.length}/160 characters
                  </p>
                </div>

                {/* Reward & Max Completions */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reward ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.reward}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          reward: parseFloat(e.target.value) || 0
                        })
                      }
                      placeholder="0.50"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Completions
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.maxCompletions}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxCompletions: parseInt(e.target.value) || 100
                        })
                      }
                      placeholder="100"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.expiresAt}
                    onChange={(e) =>
                      setFormData({ ...formData, expiresAt: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700"
                  >
                    {selectedTask ? 'Update Task' : 'Create Task'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => {
                      setShowTaskModal(false);
                      resetForm();
                    }}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
                  >
                    Cancel
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${selectedTask?.title}"? This action cannot be undone.`}
        type="danger"
      />
    </div>
  );
};

export default AdminTasks;


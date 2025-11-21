import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import {
  getTaskAnalytics,
  getUserActiveTasks,
  getDailyBonusStatus,
  claimDailyBonus
} from '../../firebase/taskService';
import { FiDollarSign, FiActivity, FiSend, FiTrendingUp } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import QuickStats from '../../components/user/QuickStats';
import ActiveTaskMonitor from '../../components/user/ActiveTaskMonitor';
import EarningsCard from '../../components/user/EarningsCard';
import DailyBonus from '../../components/user/DailyBonus';
import RecentActivity from '../../components/user/RecentActivity';

const Dashboard = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [analytics, setAnalytics] = useState(null);
  const [activeTasks, setActiveTasks] = useState([]);
  const [bonusData, setBonusData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    
    const unsubscribe = getUserActiveTasks(user.uid, (tasks) => {
      setActiveTasks(tasks);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const loadDashboardData = async () => {
    try {
      const [analyticsData, bonusStatus] = await Promise.all([
        getTaskAnalytics(user.uid),
        getDailyBonusStatus(user.uid)
      ]);

      setAnalytics(analyticsData);
      setBonusData(bonusStatus);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load dashboard data'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClaimBonus = async () => {
    try {
      const result = await claimDailyBonus(user.uid);
      addNotification({
        type: 'success',
        message: `Claimed ${result.amount}₹! 🎉 Streak: ${result.streak} days`
      });
      loadDashboardData();
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Failed to claim bonus'
      });
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white"
      >
        <h1 className="text-3xl font-bold mb-2">
          Welcome back! 👋
        </h1>
        <p className="text-blue-100">
          Here's what's happening with your tasks today
        </p>
      </motion.div>

      {/* Daily Bonus */}
      {bonusData && (
        <DailyBonus bonusData={bonusData} onClaim={handleClaimBonus} />
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <QuickStats
          icon={<FiDollarSign className="w-6 h-6 text-green-600" />}
          title="Total Earnings"
          value={analytics?.totalEarnings || 0}
          format="currency"
          change="+12% this week"
          changeType="positive"
        />
        <QuickStats
          icon={<FiActivity className="w-6 h-6 text-blue-600" />}
          title="Tasks Completed"
          value={analytics?.totalTasks || 0}
          format="number"
          change="+5 this week"
          changeType="positive"
        />
        <QuickStats
          icon={<FiSend className="w-6 h-6 text-purple-600" />}
          title="SMS Sent"
          value={analytics?.totalSMS || 0}
          format="number"
          change="+250 today"
          changeType="positive"
        />
        <QuickStats
          icon={<FiTrendingUp className="w-6 h-6 text-orange-600" />}
          title="Success Rate"
          value={analytics?.successRate || 0}
          format="number"
          change="+2% improvement"
          changeType="positive"
        />
      </div>

      {/* Active Tasks */}
      {activeTasks.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Active Tasks ({activeTasks.length})
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeTasks.map((task) => (
              <ActiveTaskMonitor key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}

      {/* Earnings Chart */}
      <EarningsCard analytics={analytics} />

      {/* Recent Activity */}
      <RecentActivity
        activities={analytics?.recentTasks?.map(task => ({
          type: 'task_completed',
          title: 'Task Completed',
          description: `Completed ${task.progress?.deliveredCount || 0} SMS`,
          amount: task.earnings?.earned || 0,
          timestamp: task.completedAt
        })) || []}
      />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.a
          href="/marketplace"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow"
        >
          <div className="text-4xl mb-3">🎯</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Browse Tasks
          </h3>
          <p className="text-sm text-gray-600">
            Find new SMS tasks to complete and earn money
          </p>
        </motion.a>

        <motion.a
          href="/referrals"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow"
        >
          <div className="text-4xl mb-3">👥</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Refer & Earn
          </h3>
          <p className="text-sm text-gray-600">
            Invite friends and earn ₹50 for each referral
          </p>
        </motion.a>

        <motion.a
          href="/earnings"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow"
        >
          <div className="text-4xl mb-3">💰</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Withdraw Money
          </h3>
          <p className="text-sm text-gray-600">
            Transfer your earnings to your bank account
          </p>
        </motion.a>
      </div>
    </div>
  );
};

export default Dashboard;


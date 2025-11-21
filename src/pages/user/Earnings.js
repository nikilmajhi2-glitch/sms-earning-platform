import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import {
  getUserBalance,
  getTransactionHistory,
  requestWithdrawal
} from '../../firebase/earningsService';
import {
  FiDollarSign,
  FiTrendingUp,
  FiCreditCard,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiAlertCircle
} from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { WITHDRAWAL_METHODS, MIN_WITHDRAWAL } from '../../utils/constants';

const Earnings = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('upi');
  const [withdrawDetails, setWithdrawDetails] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadEarningsData();
  }, [user.uid]);

  const loadEarningsData = async () => {
    try {
      const [balanceData, transactionData] = await Promise.all([
        getUserBalance(user.uid),
        getTransactionHistory(user.uid)
      ]);

      setBalance(balanceData);
      setTransactions(transactionData);
    } catch (error) {
      console.error('Error loading earnings:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load earnings data'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);

    if (!amount || amount < MIN_WITHDRAWAL) {
      addNotification({
        type: 'error',
        message: `Minimum withdrawal amount is ${formatCurrency(MIN_WITHDRAWAL)}`
      });
      return;
    }

    if (amount > balance.available) {
      addNotification({
        type: 'error',
        message: 'Insufficient balance'
      });
      return;
    }

    if (!withdrawDetails.trim()) {
      addNotification({
        type: 'error',
        message: 'Please enter your payment details'
      });
      return;
    }

    try {
      setProcessing(true);
      await requestWithdrawal(user.uid, {
        amount,
        method: withdrawMethod,
        details: withdrawDetails
      });

      addNotification({
        type: 'success',
        message: 'Withdrawal request submitted successfully! 🎉'
      });

      setShowWithdraw(false);
      setWithdrawAmount('');
      setWithdrawDetails('');
      loadEarningsData();
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Failed to process withdrawal'
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading earnings..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Earnings</h1>
            <p className="text-green-100">Manage your balance and withdrawals</p>
          </div>
          <div className="text-6xl">💰</div>
        </div>
      </motion.div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Available Balance */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white rounded-xl shadow-lg p-6 border-2 border-green-200"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <FiDollarSign className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
              AVAILABLE
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-1">Available Balance</p>
          <p className="text-4xl font-bold text-green-600 mb-4">
            {formatCurrency(balance?.available || 0)}
          </p>
          <button
            onClick={() => setShowWithdraw(true)}
            disabled={balance?.available < MIN_WITHDRAWAL}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Withdraw
          </button>
        </motion.div>

        {/* Pending Balance */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-50 rounded-lg">
              <FiTrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              PENDING
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-1">Pending Balance</p>
          <p className="text-4xl font-bold text-orange-600 mb-4">
            {formatCurrency(balance?.pending || 0)}
          </p>
          <p className="text-xs text-gray-500">
            From tasks in progress
          </p>
        </motion.div>

        {/* Total Earned */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <FiCreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              LIFETIME
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-1">Total Earned</p>
          <p className="text-4xl font-bold text-blue-600 mb-4">
            {formatCurrency(balance?.totalEarned || 0)}
          </p>
          <p className="text-xs text-gray-500">
            All time earnings
          </p>
        </motion.div>
      </div>

      {/* Withdrawal Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-lg"
      >
        <div className="flex items-start gap-3">
          <FiAlertCircle className="text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-blue-900 mb-1">Withdrawal Information</p>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Minimum withdrawal: {formatCurrency(MIN_WITHDRAWAL)}</li>
              <li>• Processing time: 2-3 business days</li>
              <li>• No processing fees</li>
              <li>• Available methods: UPI, Bank Transfer, Paytm</li>
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Transaction History */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Transaction History</h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              No Transactions Yet
            </h3>
            <p className="text-gray-600">
              Complete tasks to start earning and see your transactions here
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {transactions.map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-3 rounded-lg ${
                        transaction.type === 'credit'
                          ? 'bg-green-50'
                          : 'bg-red-50'
                      }`}
                    >
                      {transaction.type === 'credit' ? (
                        <FiArrowDownLeft className="text-green-600 w-5 h-5" />
                      ) : (
                        <FiArrowUpRight className="text-red-600 w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-gray-900">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(transaction.timestamp)}
                      </p>
                      {transaction.status && (
                        <span
                          className={`inline-block text-xs px-2 py-1 rounded mt-1 ${
                            transaction.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : transaction.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {transaction.status}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-xl font-bold ${
                        transaction.type === 'credit'
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {transaction.type === 'credit' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </p>
                    {transaction.method && (
                      <p className="text-xs text-gray-500 mt-1">
                        via {transaction.method.toUpperCase()}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Withdrawal Modal */}
      <ConfirmDialog
        isOpen={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        onConfirm={handleWithdraw}
        title="Withdraw Money"
        confirmText={processing ? 'Processing...' : 'Submit Request'}
        type="success"
        message={
          <div className="space-y-4 mt-4">
            {/* Amount Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Withdrawal Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  ₹
                </span>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Enter amount"
                  min={MIN_WITHDRAWAL}
                  max={balance?.available}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Available: {formatCurrency(balance?.available || 0)}
              </p>
            </div>

            {/* Withdrawal Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Withdrawal Method
              </label>
              <select
                value={withdrawMethod}
                onChange={(e) => setWithdrawMethod(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {WITHDRAWAL_METHODS.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {withdrawMethod === 'upi'
                  ? 'UPI ID'
                  : withdrawMethod === 'bank'
                  ? 'Account Number'
                  : 'Mobile Number'}
              </label>
              <input
                type="text"
                value={withdrawDetails}
                onChange={(e) => setWithdrawDetails(e.target.value)}
                placeholder={
                  withdrawMethod === 'upi'
                    ? 'your@upi'
                    : withdrawMethod === 'bank'
                    ? '1234567890'
                    : '9876543210'
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Summary */}
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">
                  {formatCurrency(parseFloat(withdrawAmount) || 0)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Processing Fee:</span>
                <span className="font-semibold text-green-600">FREE</span>
              </div>
              <div className="border-t border-gray-300 pt-2 flex justify-between">
                <span className="font-semibold">You'll Receive:</span>
                <span className="font-bold text-green-600 text-lg">
                  {formatCurrency(parseFloat(withdrawAmount) || 0)}
                </span>
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
};

export default Earnings;


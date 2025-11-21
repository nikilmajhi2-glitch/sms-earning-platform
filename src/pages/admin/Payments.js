import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiDollarSign,
  FiCheck,
  FiX,
  FiClock,
  FiDownload,
  FiFilter,
  FiSearch
} from 'react-icons/fi';
import {
  getPaymentRequests,
  approvePayment,
  rejectPayment
} from '../../firebase/adminService';
import { useNotification } from '../../contexts/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency, formatDate, exportToCSV } from '../../utils/helpers';

const AdminPayments = () => {
  const { addNotification } = useNotification();
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadPayments();
  }, []);

  useEffect(() => {
    filterPayments();
  }, [payments, searchTerm, filterStatus]);

  const loadPayments = async () => {
    try {
      const data = await getPaymentRequests();
      setPayments(data);
    } catch (error) {
      console.error('Error loading payments:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load payments'
      });
    } finally {
      setLoading(false);
    }
  };

  const filterPayments = () => {
    let filtered = payments;

    if (searchTerm) {
      filtered = filtered.filter(
        (payment) =>
          payment.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter((payment) => payment.status === filterStatus);
    }

    setFilteredPayments(filtered);
  };

  const handleApprove = async () => {
    try {
      await approvePayment(selectedPayment.id);
      
      addNotification({
        type: 'success',
        message: 'Payment approved successfully! ✅'
      });
      
      setShowApproveDialog(false);
      setSelectedPayment(null);
      loadPayments();
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to approve payment'
      });
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      addNotification({
        type: 'error',
        message: 'Please provide a reason for rejection'
      });
      return;
    }

    try {
      await rejectPayment(selectedPayment.id, rejectReason);
      
      addNotification({
        type: 'success',
        message: 'Payment rejected'
      });
      
      setShowRejectDialog(false);
      setSelectedPayment(null);
      setRejectReason('');
      loadPayments();
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to reject payment'
      });
    }
  };

  const exportPayments = () => {
    const data = filteredPayments.map((payment) => ({
      User: payment.userName,
      Email: payment.userEmail,
      Amount: payment.amount,
      Method: payment.paymentMethod,
      Details: payment.paymentDetails,
      Status: payment.status,
      'Request Date': formatDate(payment.createdAt),
      'Processed Date': payment.processedAt
        ? formatDate(payment.processedAt)
        : '-'
    }));

    exportToCSV(data, `payments_${Date.now()}.csv`);
    
    addNotification({
      type: 'success',
      message: 'Payments exported successfully! 📊'
    });
  };

  if (loading) {
    return <LoadingSpinner text="Loading payments..." />;
  }

  const totalPending = payments.filter((p) => p.status === 'pending').length;
  const totalApproved = payments.filter((p) => p.status === 'approved').length;
  const totalRejected = payments.filter((p) => p.status === 'rejected').length;
  const totalAmount = payments
    .filter((p) => p.status === 'approved')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment Management</h1>
          <p className="text-gray-600 mt-1">Review and process payment requests</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={exportPayments}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
        >
          <FiDownload />
          Export Data
        </motion.button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-2xl font-bold text-orange-600">{totalPending}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Approved</p>
          <p className="text-2xl font-bold text-green-600">{totalApproved}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Rejected</p>
          <p className="text-2xl font-bold text-red-600">{totalRejected}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Paid</p>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(totalAmount)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search payments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Method
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Payment Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Request Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((payment, index) => (
                <motion.tr
                  key={payment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                  {/* User */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="font-medium text-gray-900">
                        {payment.userName}
                      </p>
                      <p className="text-sm text-gray-500">{payment.userEmail}</p>
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(payment.amount)}
                    </p>
                  </td>

                  {/* Method */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full capitalize">
                      {payment.paymentMethod}
                    </span>
                  </td>

                  {/* Payment Details */}
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900 max-w-xs truncate">
                      {payment.paymentDetails}
                    </p>
                  </td>

                  {/* Request Date */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm text-gray-600">
                      {formatDate(payment.createdAt)}
                    </p>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        payment.status === 'pending'
                          ? 'bg-orange-100 text-orange-800'
                          : payment.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {payment.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedPayment(payment);
                            setShowApproveDialog(true);
                          }}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Approve Payment"
                        >
                          <FiCheck />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPayment(payment);
                            setShowRejectDialog(true);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Reject Payment"
                        >
                          <FiX />
                        </button>
                      </div>
                    )}
                    {payment.status !== 'pending' && (
                      <span className="text-sm text-gray-500">
                        {payment.status === 'approved' ? '✓ Processed' : '✕ Rejected'}
                      </span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredPayments.length === 0 && (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              No Payments Found
            </h3>
            <p className="text-gray-600">
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your filters'
                : 'No payment requests yet'}
            </p>
          </div>
        )}
      </div>

      {/* Approve Dialog */}
      <ConfirmDialog
        isOpen={showApproveDialog}
        onClose={() => setShowApproveDialog(false)}
        onConfirm={handleApprove}
        title="Approve Payment"
        message={`Are you sure you want to approve payment of ${formatCurrency(
          selectedPayment?.amount || 0
        )} to ${selectedPayment?.userName}?`}
        type="success"
      />

      {/* Reject Dialog */}
      <ConfirmDialog
        isOpen={showRejectDialog}
        onClose={() => {
          setShowRejectDialog(false);
          setRejectReason('');
        }}
        onConfirm={handleReject}
        title="Reject Payment"
        message={
          <div className="space-y-4">
            <p>
              Are you sure you want to reject payment of{' '}
              {formatCurrency(selectedPayment?.amount || 0)} to{' '}
              {selectedPayment?.userName}?
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Rejection *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Please provide a reason..."
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        }
        type="danger"
      />
    </div>
  );
};

export default AdminPayments;

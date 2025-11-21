import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSmartphone, FiWifi, FiWifiOff, FiPlus, FiX } from 'react-icons/fi';

const DeviceManager = ({ devices = [], onAddDevice, onRemoveDevice }) => {
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [deviceName, setDeviceName] = useState('');

  const handleAdd = () => {
    if (deviceName.trim()) {
      onAddDevice({ name: deviceName, id: Date.now().toString() });
      setDeviceName('');
      setShowAddDevice(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Connected Devices</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddDevice(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <FiPlus size={18} />
          <span>Add Device</span>
        </motion.button>
      </div>

      {/* Device List */}
      <div className="space-y-3">
        {devices.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FiSmartphone size={48} className="mx-auto mb-3 opacity-50" />
            <p>No devices connected yet</p>
            <p className="text-sm">Add your device to start sending SMS</p>
          </div>
        ) : (
          devices.map((device) => (
            <motion.div
              key={device.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <FiSmartphone className="text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{device.name}</p>
                  <p className="text-xs text-gray-500">ID: {device.id}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {device.connected ? (
                    <>
                      <FiWifi className="text-green-600" />
                      <span className="text-sm text-green-600 font-medium">Connected</span>
                    </>
                  ) : (
                    <>
                      <FiWifiOff className="text-red-600" />
                      <span className="text-sm text-red-600 font-medium">Disconnected</span>
                    </>
                  )}
                </div>

                <button
                  onClick={() => onRemoveDevice(device.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <FiX size={18} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Device Modal */}
      {showAddDevice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Device</h3>
            
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="Enter device name (e.g., My Phone)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
              autoFocus
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddDevice(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Device
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DeviceManager;


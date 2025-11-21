import React from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout = ({ children, user, userProfile, onLogout }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} userProfile={userProfile} onLogout={onLogout} />
      
      <div className="flex">
        <Sidebar userProfile={userProfile} />
        
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 p-6 ml-64"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};

export default Layout;


import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from './config';

export const getUserAnalytics = async (userId, days = 30) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const tasksQuery = query(
      collection(db, 'userTasks'),
      where('userId', '==', userId),
      where('status', '==', 'completed'),
      where('completedAt', '>=', startDate),
      orderBy('completedAt', 'desc')
    );
    
    const snapshot = await getDocs(tasksQuery);
    const tasks = snapshot.docs.map(doc => doc.data());
    
    const dailyData = {};
    
    tasks.forEach(task => {
      const date = task.completedAt.toDate().toDateString();
      if (!dailyData[date]) {
        dailyData[date] = {
          date,
          tasks: 0,
          sms: 0,
          earnings: 0
        };
      }
      
      dailyData[date].tasks += 1;
      dailyData[date].sms += task.progress?.deliveredCount || 0;
      dailyData[date].earnings += task.earnings?.earned || 0;
    });
    
    return Object.values(dailyData).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );
  } catch (error) {
    console.error('Error fetching user analytics:', error);
    return [];
  }
};

export const getTopPerformers = async (limitCount = 10) => {
  try {
    const usersQuery = query(
      collection(db, 'users'),
      orderBy('stats.totalEarnings', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(usersQuery);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching top performers:', error);
    return [];
  }
};


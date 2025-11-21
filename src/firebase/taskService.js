import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  increment,
  runTransaction
} from 'firebase/firestore';
import { db } from './config';

export const createTaskInventory = async (taskData, adminId) => {
  try {
    const docRef = await addDoc(collection(db, 'smsTaskInventory'), {
      ...taskData,
      status: 'available',
      assignedTo: null,
      progress: {
        totalContacts: taskData.contacts.length,
        sentCount: 0,
        deliveredCount: 0,
        failedCount: 0,
        pendingCount: taskData.contacts.length
      },
      createdBy: adminId,
      createdAt: serverTimestamp(),
      expiresAt: taskData.expiresAt || null
    });

    return { id: docRef.id, ...taskData };
  } catch (error) {
    console.error('Error creating task:', error);
    throw new Error('Failed to create task');
  }
};

export const getAvailableTasks = async (userId = null) => {
  try {
    let q = query(
      collection(db, 'smsTaskInventory'),
      where('status', '==', 'available'),
      orderBy('priority', 'desc'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    let tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    if (userId) {
      const userDoc = await getDoc(doc(db, 'users', userId));
      const userData = userDoc.data();
      
      tasks = tasks.filter(task => {
        if (task.requirements) {
          return (
            (userData.stats?.successRate || 0) >= (task.requirements.minSuccessRate || 0) &&
            (userData.stats?.tasksCompleted || 0) >= (task.requirements.minTasksCompleted || 0)
          );
        }
        return true;
      });
    }

    return tasks;
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw new Error('Failed to fetch available tasks');
  }
};

export const pickTask = async (userId, taskId) => {
  try {
    return await runTransaction(db, async (transaction) => {
      const taskRef = doc(db, 'smsTaskInventory', taskId);
      const taskDoc = await transaction.get(taskRef);
      
      if (!taskDoc.exists()) {
        throw new Error('Task not found');
      }
      
      const taskData = taskDoc.data();
      
      if (taskData.status !== 'available') {
        throw new Error('Task is no longer available');
      }

      const activeTasksQuery = query(
        collection(db, 'userTasks'),
        where('userId', '==', userId),
        where('status', 'in', ['picked', 'processing'])
      );
      const activeTasksSnapshot = await getDocs(activeTasksQuery);
      
      if (activeTasksSnapshot.size >= 3) {
        throw new Error('You can only have 3 active tasks at a time');
      }

      transaction.update(taskRef, {
        status: 'assigned',
        assignedTo: userId,
        assignedAt: serverTimestamp()
      });

      const userTaskRef = doc(collection(db, 'userTasks'));
      const userTaskData = {
        taskId,
        userId,
        deviceId: null,
        status: 'picked',
        progress: {
          totalContacts: taskData.totalContacts || taskData.contacts.length,
          sentCount: 0,
          deliveredCount: 0,
          failedCount: 0,
          pendingCount: taskData.totalContacts || taskData.contacts.length
        },
        earnings: {
          expected: (taskData.totalContacts || taskData.contacts.length) * taskData.commissionPerSMS,
          earned: 0,
          pending: (taskData.totalContacts || taskData.contacts.length) * taskData.commissionPerSMS
        },
        pickedAt: serverTimestamp(),
        estimatedTime: Math.ceil((taskData.totalContacts || taskData.contacts.length) / 50) + ' minutes'
      };

      transaction.set(userTaskRef, userTaskData);

      return { id: userTaskRef.id, ...userTaskData };
    });
  } catch (error) {
    console.error('Error picking task:', error);
    throw error;
  }
};

export const getUserActiveTasks = (userId, callback) => {
  const q = query(
    collection(db, 'userTasks'),
    where('userId', '==', userId),
    where('status', 'in', ['picked', 'processing']),
    orderBy('pickedAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(tasks);
  });
};

export const updateTaskProgress = async (userTaskId, progressData) => {
  try {
    const userTaskRef = doc(db, 'userTasks', userTaskId);
    const earnings = progressData.deliveredCount * 0.10;
    
    await updateDoc(userTaskRef, {
      progress: progressData,
      'earnings.earned': earnings,
      'earnings.pending': progressData.pendingCount * 0.10,
      lastUpdated: serverTimestamp(),
      ...(progressData.pendingCount === 0 && {
        status: 'completed',
        completedAt: serverTimestamp()
      })
    });

    if (progressData.pendingCount === 0) {
      const userTaskDoc = await getDoc(userTaskRef);
      const taskData = userTaskDoc.data();
      
      const userRef = doc(db, 'users', taskData.userId);
      await updateDoc(userRef, {
        balance: increment(earnings),
        'stats.totalEarnings': increment(earnings),
        'stats.tasksCompleted': increment(1),
        'stats.totalSMSSent': increment(progressData.deliveredCount)
      });

      const originalTaskRef = doc(db, 'smsTaskInventory', taskData.taskId);
      await updateDoc(originalTaskRef, {
        status: 'completed',
        completedAt: serverTimestamp()
      });
    }

  } catch (error) {
    console.error('Error updating task progress:', error);
    throw new Error('Failed to update progress');
  }
};

export const getTaskHistory = async (userId, limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'userTasks'),
      where('userId', '==', userId),
      where('status', '==', 'completed'),
      orderBy('completedAt', 'desc'),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const enrichedTasks = await Promise.all(
      tasks.map(async (userTask) => {
        const originalTaskDoc = await getDoc(doc(db, 'smsTaskInventory', userTask.taskId));
        return {
          ...userTask,
          originalTask: originalTaskDoc.exists() ? originalTaskDoc.data() : null
        };
      })
    );

    return enrichedTasks;
  } catch (error) {
    console.error('Error fetching task history:', error);
    throw new Error('Failed to fetch task history');
  }
};

export const subscribeToTaskProgress = (userTaskId, callback) => {
  const taskRef = doc(db, 'userTasks', userTaskId);
  
  return onSnapshot(taskRef, (doc) => {
    if (doc.exists()) {
      callback({ id: doc.id, ...doc.data() });
    }
  });
};

export const getTaskAnalytics = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    const userData = userDoc.data();

    const recentTasks = await getTaskHistory(userId, 10);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayTasks = recentTasks.filter(task => 
      task.completedAt?.toDate() >= today
    );
    
    const todayEarnings = todayTasks.reduce((sum, task) => 
      sum + (task.earnings?.earned || 0), 0
    );

    return {
      totalEarnings: userData.stats?.totalEarnings || 0,
      totalTasks: userData.stats?.tasksCompleted || 0,
      totalSMS: userData.stats?.totalSMSSent || 0,
      successRate: userData.stats?.successRate || 0,
      balance: userData.balance || 0,
      todayEarnings,
      todayTasks: todayTasks.length,
      recentTasks: recentTasks.slice(0, 5),
      tier: userData.tier || 'bronze'
    };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw new Error('Failed to fetch analytics');
  }
};

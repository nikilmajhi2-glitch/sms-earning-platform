import { useState, useEffect } from 'react';
import { subscribeToTaskProgress } from '../firebase/taskService';

export const useTaskProgress = (taskId) => {
  const [taskData, setTaskData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!taskId) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToTaskProgress(taskId, (data) => {
      setTaskData(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [taskId]);

  return { taskData, loading };
};

export default useTaskProgress;


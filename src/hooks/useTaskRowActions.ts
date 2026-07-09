import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

import { useDeleteTask, useUpdateTask } from '@/hooks/queries';
import type { Task } from '@/types/entities';

export function useTaskRowActions() {
  const router = useRouter();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const toggleComplete = (task: Pick<Task, 'id' | 'status'>) => {
    const completing = task.status !== 'completed';
    void updateTask.mutateAsync({
      id: task.id,
      input: completing
        ? { status: 'completed', completed_at: new Date().toISOString() }
        : { status: 'scheduled', completed_at: null },
    });
  };

  const editTask = (taskId: string) => {
    router.push(`/task/${taskId}`);
  };

  const confirmDeleteTask = (task: Pick<Task, 'id' | 'title'>) => {
    Alert.alert('Delete this task?', `"${task.title}" will be removed from your tasks.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void deleteTask.mutateAsync(task.id),
      },
    ]);
  };

  return {
    toggleComplete,
    editTask,
    confirmDeleteTask,
    isDeleting: deleteTask.isPending,
    isUpdating: updateTask.isPending,
  };
}

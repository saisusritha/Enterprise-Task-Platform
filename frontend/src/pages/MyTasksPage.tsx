import { useQuery } from '@tanstack/react-query';
import { CheckSquare, Calendar, Flag } from 'lucide-react';
import { taskApi } from '../api/services';
import { format } from 'date-fns';
import clsx from 'clsx';
import type { Task } from '../types';

const priorityColors = {
  LOW: 'text-emerald-400 bg-emerald-400/10',
  MEDIUM: 'text-amber-400 bg-amber-400/10',
  HIGH: 'text-orange-400 bg-orange-400/10',
  CRITICAL: 'text-red-400 bg-red-400/10',
};

const statusColors = {
  TODO: 'text-slate-400 bg-slate-400/10',
  IN_PROGRESS: 'text-blue-400 bg-blue-400/10',
  IN_REVIEW: 'text-amber-400 bg-amber-400/10',
  DONE: 'text-emerald-400 bg-emerald-400/10',
  CANCELLED: 'text-red-400 bg-red-400/10',
};

export default function MyTasksPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: () => taskApi.getMyTasks(),
  });

  const tasks: Task[] = data?.data?.data || [];

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">My Tasks</h1>
        <p className="text-slate-400 text-sm mt-1">{tasks.length} open task{tasks.length !== 1 ? 's' : ''} assigned to you</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-4 bg-slate-800 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-20">
          <CheckSquare className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-400">No open tasks</h3>
          <p className="text-slate-500 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="card divide-y divide-slate-800">
          {tasks.map((task) => (
            <div key={task.id} className="p-4 hover:bg-slate-800/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-mono text-slate-500">{task.taskKey}</span>
                    <span className={clsx('badge text-xs', priorityColors[task.priority])}>
                      <Flag size={10} className="mr-0.5" /> {task.priority}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-200 truncate">{task.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {task.columnName} · Project #{task.projectId}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {task.dueDate && (
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <Calendar size={11} />
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  )}
                  <span className={clsx('badge text-xs', statusColors[task.status])}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

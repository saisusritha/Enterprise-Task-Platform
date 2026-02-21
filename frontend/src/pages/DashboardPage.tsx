import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FolderKanban, CheckSquare, Clock, TrendingUp, ArrowRight, Plus } from 'lucide-react';
import { projectApi, taskApi } from '../api/services';
import { useAuthStore } from '../context/authStore';
import { format } from 'date-fns';
import type { Task } from '../types';
import clsx from 'clsx';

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

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectApi.getAll(),
  });

  const { data: myTasksData } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: () => taskApi.getMyTasks(),
  });

  const projects = projectsData?.data?.data || [];
  const myTasks = myTasksData?.data?.data || [];

  const stats = [
    { label: 'Active Projects', value: projects.filter((p: any) => p.status === 'ACTIVE').length, icon: FolderKanban, color: 'text-primary-400', bg: 'bg-primary-400/10' },
    { label: 'My Open Tasks', value: myTasks.length, icon: CheckSquare, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Due This Week', value: myTasks.filter((t: Task) => {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      const now = new Date();
      const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 7;
    }).length, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Total Tasks', value: projects.reduce((sum: number, p: any) => sum + (p.taskCount || 0), 0), icon: TrendingUp, color: 'text-violet-400', bg: 'bg-violet-400/10' },
  ];

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          {greeting()}, {user?.firstName || user?.username}! 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's what's happening with your projects today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={clsx('p-2 rounded-lg', stat.bg)}>
                <stat.icon size={18} className={stat.color} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-slate-400 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-slate-800">
            <h2 className="font-semibold text-white">Recent Projects</h2>
            <Link to="/projects" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {projects.slice(0, 5).map((project: any) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="flex items-center gap-3 p-4 hover:bg-slate-800/50 transition-colors group"
              >
                <div
                  className="w-8 h-8 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: project.color + '20', border: `1px solid ${project.color}40` }}
                >
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold"
                    style={{ color: project.color }}>
                    {project.keyPrefix?.slice(0, 2)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate group-hover:text-white">{project.name}</p>
                  <p className="text-xs text-slate-500">{project.taskCount || 0} tasks • {project.memberCount || 1} members</p>
                </div>
                <span className={clsx('badge text-xs', project.status === 'ACTIVE' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-slate-400/10 text-slate-400')}>
                  {project.status}
                </span>
              </Link>
            ))}
            {projects.length === 0 && (
              <div className="p-8 text-center">
                <FolderKanban className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No projects yet</p>
                <Link to="/projects" className="text-primary-400 text-sm hover:text-primary-300 mt-1 inline-block">Create your first project</Link>
              </div>
            )}
          </div>
        </div>

        {/* My Tasks */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-slate-800">
            <h2 className="font-semibold text-white">My Open Tasks</h2>
            <Link to="/my-tasks" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {myTasks.slice(0, 5).map((task: Task) => (
              <div key={task.id} className="p-4 hover:bg-slate-800/50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-slate-500">{task.taskKey}</span>
                      <span className={clsx('badge text-xs', priorityColors[task.priority])}>
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 truncate">{task.title}</p>
                    {task.dueDate && (
                      <p className="text-xs text-slate-500 mt-1">
                        Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                  <span className={clsx('badge text-xs flex-shrink-0', statusColors[task.status])}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
            {myTasks.length === 0 && (
              <div className="p-8 text-center">
                <CheckSquare className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No open tasks assigned to you</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

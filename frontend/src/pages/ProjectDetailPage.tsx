import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LayoutDashboard, Users, Settings, ArrowLeft, Plus, ExternalLink } from 'lucide-react';
import { projectApi, boardApi } from '../api/services';
import type { Board } from '../types';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);

  const { data: projectData, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectApi.getById(projectId),
    enabled: !!projectId,
  });

  const { data: boardsData } = useQuery({
    queryKey: ['boards', projectId],
    queryFn: () => boardApi.getByProject(projectId),
    enabled: !!projectId,
  });

  const project = projectData?.data?.data;
  const boards: Board[] = boardsData?.data?.data || [];

  if (projectLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-800 rounded w-1/4" />
          <div className="h-4 bg-slate-800 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (!project) return <div className="p-6 text-slate-400">Project not found</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-sm mb-4 transition-colors">
          <ArrowLeft size={14} /> Back to Projects
        </Link>
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold"
            style={{ backgroundColor: project.color + '20', color: project.color, border: `1px solid ${project.color}30` }}
          >
            {project.keyPrefix?.slice(0, 2)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{project.name}</h1>
            <p className="text-slate-400 text-sm">{project.description || 'No description'}</p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-white">{boards.length}</p>
          <p className="text-sm text-slate-400 mt-0.5">Boards</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-white">{project.taskCount || 0}</p>
          <p className="text-sm text-slate-400 mt-0.5">Total Tasks</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-white">{(project.members?.length || 0) + 1}</p>
          <p className="text-sm text-slate-400 mt-0.5">Members</p>
        </div>
      </div>

      {/* Boards */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <LayoutDashboard size={18} className="text-primary-400" /> Boards
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {boards.map((board) => (
            <Link
              key={board.id}
              to={`/projects/${projectId}/boards/${board.id}`}
              className="card-hover p-5 group"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-white group-hover:text-primary-400 transition-colors">{board.name}</h3>
                <ExternalLink size={14} className="text-slate-600 group-hover:text-primary-400 transition-colors" />
              </div>
              {board.description && (
                <p className="text-sm text-slate-500 mb-3 line-clamp-2">{board.description}</p>
              )}
              <div className="flex gap-2 flex-wrap">
                {board.columns?.slice(0, 4).map(col => (
                  <span key={col.id} className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                    {col.name} ({col.tasks?.length || 0})
                  </span>
                ))}
              </div>
            </Link>
          ))}
          {boards.length === 0 && (
            <div className="card p-8 text-center col-span-3">
              <LayoutDashboard className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">No boards yet. Boards are created automatically with new projects.</p>
            </div>
          )}
        </div>
      </div>

      {/* Team Members */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Users size={18} className="text-primary-400" /> Team Members
        </h2>
        <div className="card divide-y divide-slate-800">
          {/* Owner */}
          <div className="flex items-center gap-3 p-4">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
              {project.owner?.fullName?.split(' ').map((n: string) => n[0]).join('') || 'O'}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">{project.owner?.fullName || project.owner?.username}</p>
              <p className="text-xs text-slate-500">{project.owner?.email}</p>
            </div>
            <span className="ml-auto badge bg-primary-400/10 text-primary-400">Owner</span>
          </div>
          {project.members?.map((member: any) => (
            <div key={member.id} className="flex items-center gap-3 p-4">
              <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                {member.fullName?.split(' ').map((n: string) => n[0]).join('') || member.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">{member.fullName || member.username}</p>
                <p className="text-xs text-slate-500">{member.email}</p>
              </div>
              <span className="ml-auto badge bg-slate-400/10 text-slate-400">Member</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

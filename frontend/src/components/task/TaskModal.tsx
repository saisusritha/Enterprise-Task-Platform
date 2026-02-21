import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Edit2, Trash2, MessageCircle, Send, Calendar, Flag, User, Tag } from 'lucide-react';
import { taskApi, commentApi } from '../../api/services';
import { useAuthStore } from '../../context/authStore';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { format } from 'date-fns';
import type { Task, Comment } from '../../types';

const priorityColors = {
  LOW: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  MEDIUM: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  HIGH: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  CRITICAL: 'text-red-400 bg-red-400/10 border-red-400/20',
};

const statusOptions = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'] as const;

interface Props {
  task: Task;
  onClose: () => void;
  onUpdate: () => void;
}

export default function TaskModal({ task, onClose, onUpdate }: Props) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || '');

  const { data: commentsData, refetch: refetchComments } = useQuery({
    queryKey: ['comments', task.id],
    queryFn: () => commentApi.getByTask(task.id),
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => taskApi.update(task.id, data),
    onSuccess: () => { toast.success('Task updated'); onUpdate(); },
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskApi.delete(task.id),
    onSuccess: () => { toast.success('Task deleted'); onUpdate(); },
  });

  const addCommentMutation = useMutation({
    mutationFn: () => commentApi.add(task.id, newComment),
    onSuccess: () => { setNewComment(''); refetchComments(); },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (id: number) => commentApi.delete(id),
    onSuccess: () => refetchComments(),
  });

  const comments: Comment[] = commentsData?.data?.data || [];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-slate-800">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-mono text-slate-500">{task.taskKey}</span>
              <span className={clsx('badge text-xs border', priorityColors[task.priority])}>
                <Flag size={10} className="mr-1" /> {task.priority}
              </span>
            </div>
            {isEditing ? (
              <input
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                className="input-field text-lg font-semibold"
                autoFocus
              />
            ) : (
              <h2 className="text-lg font-semibold text-white">{task.title}</h2>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => {
                if (isEditing) {
                  updateMutation.mutate({ title: editTitle, description: editDesc });
                  setIsEditing(false);
                } else {
                  setIsEditing(true);
                }
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <Edit2 size={15} />
            </button>
            <button
              onClick={() => { if (confirm('Delete this task?')) deleteMutation.mutate(); }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <Trash2 size={15} />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Main content */}
          <div className="flex-1 p-5 overflow-y-auto">
            {/* Description */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Description</label>
              {isEditing ? (
                <textarea
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  rows={4}
                  className="input-field resize-none text-sm"
                  placeholder="Add a description..."
                />
              ) : (
                <p className="text-sm text-slate-300 whitespace-pre-wrap">
                  {task.description || <span className="text-slate-600 italic">No description</span>}
                </p>
              )}
            </div>

            {/* Status */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Status</label>
              <div className="flex gap-2 flex-wrap">
                {statusOptions.map(status => (
                  <button
                    key={status}
                    onClick={() => updateMutation.mutate({ status })}
                    className={clsx(
                      'text-xs px-3 py-1.5 rounded-lg border transition-colors',
                      task.status === status
                        ? 'bg-primary-600/20 border-primary-600/40 text-primary-400'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                    )}
                  >
                    {status.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Labels */}
            {task.labels?.length > 0 && (
              <div className="mb-5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
                  <Tag size={11} className="inline mr-1" /> Labels
                </label>
                <div className="flex gap-1.5 flex-wrap">
                  {task.labels.map(label => (
                    <span key={label} className="badge bg-slate-800 text-slate-300 text-xs">{label}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Comments */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <MessageCircle size={11} /> Comments ({comments.length})
              </label>
              <div className="space-y-3 mb-3">
                {comments.map((comment) => (
                  <div key={comment.id} className="group flex gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                      {comment.author.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                    </div>
                    <div className="flex-1 bg-slate-800 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-slate-300">{comment.author.fullName || comment.author.username}</span>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-xs text-slate-600">{format(new Date(comment.createdAt), 'MMM d')}</span>
                          {comment.author.email === user?.email && (
                            <button
                              onClick={() => deleteCommentMutation.mutate(comment.id)}
                              className="text-slate-600 hover:text-red-400 transition-colors"
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-slate-300">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && newComment.trim() && addCommentMutation.mutate()}
                  placeholder="Add a comment..."
                  className="input-field text-sm flex-1"
                />
                <button
                  onClick={() => newComment.trim() && addCommentMutation.mutate()}
                  disabled={!newComment.trim() || addCommentMutation.isPending}
                  className="btn-primary px-3"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-52 flex-shrink-0 border-l border-slate-800 p-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Assignee</label>
              {task.assignee ? (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
                    {task.assignee.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <span className="text-sm text-slate-300 truncate">{task.assignee.fullName || task.assignee.username}</span>
                </div>
              ) : (
                <span className="text-sm text-slate-600 italic">Unassigned</span>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Reporter</label>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                  {task.reporter?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <span className="text-sm text-slate-300 truncate">{task.reporter?.fullName || task.reporter?.username}</span>
              </div>
            </div>

            {task.dueDate && (
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Due Date</label>
                <div className="flex items-center gap-1.5 text-sm text-slate-300">
                  <Calendar size={13} />
                  {format(new Date(task.dueDate), 'MMM d, yyyy')}
                </div>
              </div>
            )}

            {task.storyPoints && (
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Story Points</label>
                <span className="text-sm text-slate-300 font-mono">{task.storyPoints}</span>
              </div>
            )}

            {task.createdAt && (
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Created</label>
                <span className="text-xs text-slate-400">{format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

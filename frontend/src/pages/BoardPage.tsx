import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { ArrowLeft, Plus, X, MessageCircle, User, Calendar, Flag, MoreHorizontal } from 'lucide-react';
import { boardApi, taskApi } from '../api/services';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { format } from 'date-fns';
import type { Task, Column, Board } from '../types';
import TaskModal from '../components/task/TaskModal';

const priorityConfig = {
  LOW: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', dot: 'bg-emerald-400' },
  MEDIUM: { color: 'text-amber-400', bg: 'bg-amber-400/10', dot: 'bg-amber-400' },
  HIGH: { color: 'text-orange-400', bg: 'bg-orange-400/10', dot: 'bg-orange-400' },
  CRITICAL: { color: 'text-red-400', bg: 'bg-red-400/10', dot: 'bg-red-400' },
};

function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const priority = priorityConfig[task.priority];

  return (
    <div
      onClick={onClick}
      className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 cursor-pointer 
                 hover:border-slate-700 hover:shadow-lg transition-all duration-150 group"
    >
      {/* Priority + key */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-mono text-slate-500">{task.taskKey}</span>
        <div className={clsx('flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full', priority.bg, priority.color)}>
          <div className={clsx('w-1.5 h-1.5 rounded-full', priority.dot)} />
          {task.priority}
        </div>
      </div>

      {/* Title */}
      <h4 className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors line-clamp-2 mb-2">
        {task.title}
      </h4>

      {/* Labels */}
      {task.labels?.length > 0 && (
        <div className="flex gap-1 flex-wrap mb-2">
          {task.labels.slice(0, 3).map(label => (
            <span key={label} className="text-xs px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded-full">
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800">
        <div className="flex items-center gap-3 text-slate-500">
          {task.commentCount > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <MessageCircle size={11} /> {task.commentCount}
            </span>
          )}
          {task.dueDate && (
            <span className="flex items-center gap-1 text-xs">
              <Calendar size={11} /> {format(new Date(task.dueDate), 'MMM d')}
            </span>
          )}
          {task.storyPoints && (
            <span className="text-xs bg-slate-800 px-1.5 py-0.5 rounded-full">{task.storyPoints}sp</span>
          )}
        </div>
        {task.assignee && (
          <div
            className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white"
            title={task.assignee.fullName}
          >
            {task.assignee.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BoardPage() {
  const { projectId, boardId } = useParams<{ projectId: string; boardId: string }>();
  const queryClient = useQueryClient();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [addingTaskColumn, setAddingTaskColumn] = useState<number | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [localBoard, setLocalBoard] = useState<Board | null>(null);

  const { data: boardData, isLoading } = useQuery({
    queryKey: ['board', boardId],
    queryFn: async () => {
      const res = await boardApi.getById(Number(boardId));
      setLocalBoard(res.data.data);
      return res;
    },
    enabled: !!boardId,
  });

  const moveMutation = useMutation({
    mutationFn: ({ taskId, targetColumnId, position }: any) =>
      taskApi.move(taskId, { targetColumnId, position }),
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: any) => taskApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', boardId] });
      setAddingTaskColumn(null);
      setNewTaskTitle('');
      toast.success('Task created!');
    },
    onError: () => toast.error('Failed to create task'),
  });

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = Number(draggableId);
    const targetColumnId = Number(destination.droppableId);

    // Optimistic update
    if (localBoard) {
      const newBoard = { ...localBoard };
      newBoard.columns = newBoard.columns.map(col => ({ ...col, tasks: [...col.tasks] }));

      let movedTask: Task | undefined;
      newBoard.columns = newBoard.columns.map(col => {
        if (col.id === Number(source.droppableId)) {
          const tasks = [...col.tasks];
          [movedTask] = tasks.splice(source.index, 1);
          return { ...col, tasks };
        }
        return col;
      });

      if (movedTask) {
        newBoard.columns = newBoard.columns.map(col => {
          if (col.id === targetColumnId) {
            const tasks = [...col.tasks];
            tasks.splice(destination.index, 0, movedTask!);
            return { ...col, tasks };
          }
          return col;
        });
        setLocalBoard(newBoard);
      }
    }

    moveMutation.mutate(
      { taskId, targetColumnId, position: destination.index },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['board', boardId] }) }
    );
  };

  const handleAddTask = (columnId: number) => {
    if (!newTaskTitle.trim()) return;
    createTaskMutation.mutate({ title: newTaskTitle, columnId });
  };

  const board = localBoard || boardData?.data?.data;

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse flex gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="w-72 flex-shrink-0">
              <div className="h-8 bg-slate-800 rounded mb-3" />
              {[...Array(3)].map((_, j) => (
                <div key={j} className="h-24 bg-slate-800 rounded mb-2" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!board) return <div className="p-6 text-slate-400">Board not found</div>;

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-800 flex-shrink-0 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <Link to={`/projects/${projectId}`} className="text-slate-400 hover:text-slate-200 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-white">{board.name}</h1>
              <span className="text-slate-600">·</span>
              <span className="text-sm text-slate-400">{board.projectName}</span>
            </div>
            <p className="text-xs text-slate-500">
              {board.columns?.reduce((sum, col) => sum + (col.tasks?.length || 0), 0)} total tasks
            </p>
          </div>
        </div>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 h-full">
            {board.columns?.map((column: Column) => (
              <div key={column.id} className="flex-shrink-0 w-72 flex flex-col">
                {/* Column header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: column.color }} />
                    <span className="font-medium text-slate-200 text-sm">{column.name}</span>
                    <span className="text-xs text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded-full">
                      {column.tasks?.length || 0}
                    </span>
                  </div>
                  <button
                    onClick={() => setAddingTaskColumn(column.id)}
                    className="text-slate-500 hover:text-slate-300 p-1 rounded transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Tasks droppable */}
                <Droppable droppableId={String(column.id)}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={clsx(
                        'flex-1 space-y-2 overflow-y-auto rounded-xl p-2 min-h-[100px] transition-colors',
                        snapshot.isDraggingOver ? 'bg-primary-600/5 border border-primary-600/20' : 'bg-slate-900/30'
                      )}
                    >
                      {column.tasks?.map((task: Task, index: number) => (
                        <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={clsx('transition-opacity', snapshot.isDragging && 'opacity-80 rotate-1')}
                            >
                              <TaskCard task={task} onClick={() => setSelectedTask(task)} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}

                      {/* Add task inline */}
                      {addingTaskColumn === column.id ? (
                        <div className="bg-slate-900 border border-slate-700 rounded-lg p-2.5">
                          <input
                            autoFocus
                            value={newTaskTitle}
                            onChange={e => setNewTaskTitle(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleAddTask(column.id);
                              if (e.key === 'Escape') { setAddingTaskColumn(null); setNewTaskTitle(''); }
                            }}
                            placeholder="Task title..."
                            className="w-full bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none mb-2"
                          />
                          <div className="flex gap-2">
                            <button onClick={() => handleAddTask(column.id)} className="btn-primary text-xs py-1 px-3">Add</button>
                            <button onClick={() => { setAddingTaskColumn(null); setNewTaskTitle(''); }} className="text-slate-500 hover:text-slate-300">
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setAddingTaskColumn(column.id)}
                          className="w-full text-sm text-slate-600 hover:text-slate-400 py-2 flex items-center gap-1.5 justify-center transition-colors"
                        >
                          <Plus size={14} /> Add task
                        </button>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>

      {/* Task modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={() => {
            queryClient.invalidateQueries({ queryKey: ['board', boardId] });
            setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}

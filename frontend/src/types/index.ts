export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  avatarUrl?: string;
  role: 'USER' | 'ADMIN' | 'MANAGER';
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  keyPrefix: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
  color: string;
  owner: User;
  members: User[];
  boardCount?: number;
  taskCount?: number;
  memberCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Board {
  id: number;
  name: string;
  description?: string;
  position: number;
  projectId: number;
  projectName: string;
  columns: Column[];
  createdAt?: string;
}

export interface Column {
  id: number;
  name: string;
  position: number;
  color: string;
  wipLimit?: number;
  tasks: Task[];
  createdAt?: string;
}

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'CANCELLED';

export interface Task {
  id: number;
  taskKey: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  position: number;
  dueDate?: string;
  storyPoints?: number;
  assignee?: User;
  reporter: User;
  labels: string[];
  commentCount: number;
  subTaskCount: number;
  columnId: number;
  columnName: string;
  projectId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Comment {
  id: number;
  content: string;
  author: User;
  isEdited: boolean;
  taskId: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: string;
  timestamp?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: Priority;
  columnId: number;
  assigneeId?: number;
  dueDate?: string;
  storyPoints?: number;
  labels?: string[];
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: TaskStatus;
  assigneeId?: number;
  dueDate?: string;
  storyPoints?: number;
  labels?: string[];
}

export interface MoveTaskRequest {
  targetColumnId: number;
  position: number;
}

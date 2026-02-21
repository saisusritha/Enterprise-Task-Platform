import apiClient from './client';
import type {
  AuthResponse, LoginRequest, RegisterRequest,
  Project, Board, Task, Comment, User,
  CreateTaskRequest, UpdateTaskRequest, MoveTaskRequest,
  ApiResponse
} from '../types';

// Auth
export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data),
  register: (data: RegisterRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data),
  logout: () => apiClient.post('/auth/logout'),
  refresh: (refreshToken: string) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken }),
};

// Users
export const userApi = {
  getMe: () => apiClient.get<ApiResponse<User>>('/users/me'),
  updateProfile: (data: Partial<User>) =>
    apiClient.put<ApiResponse<User>>('/users/me', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.patch('/users/me/password', data),
  searchUsers: (q: string) =>
    apiClient.get<ApiResponse<User[]>>(`/users/search?q=${q}`),
};

// Projects
export const projectApi = {
  getAll: () => apiClient.get<ApiResponse<Project[]>>('/projects'),
  getById: (id: number) => apiClient.get<ApiResponse<Project>>(`/projects/${id}`),
  create: (data: { name: string; description?: string; keyPrefix?: string; color?: string }) =>
    apiClient.post<ApiResponse<Project>>('/projects', data),
  update: (id: number, data: Partial<Project>) =>
    apiClient.put<ApiResponse<Project>>(`/projects/${id}`, data),
  delete: (id: number) => apiClient.delete(`/projects/${id}`),
  addMember: (id: number, email: string) =>
    apiClient.post<ApiResponse<Project>>(`/projects/${id}/members?email=${email}`),
  removeMember: (id: number, memberId: number) =>
    apiClient.delete<ApiResponse<Project>>(`/projects/${id}/members/${memberId}`),
};

// Boards
export const boardApi = {
  getByProject: (projectId: number) =>
    apiClient.get<ApiResponse<Board[]>>(`/boards/project/${projectId}`),
  getById: (id: number) => apiClient.get<ApiResponse<Board>>(`/boards/${id}`),
  create: (data: { name: string; description?: string; projectId: number }) =>
    apiClient.post<ApiResponse<Board>>('/boards', data),
  delete: (id: number) => apiClient.delete(`/boards/${id}`),
  createColumn: (data: { name: string; color?: string; wipLimit?: number; boardId: number }) =>
    apiClient.post<ApiResponse<any>>('/boards/columns', data),
  deleteColumn: (columnId: number) => apiClient.delete(`/boards/columns/${columnId}`),
};

// Tasks
export const taskApi = {
  create: (data: CreateTaskRequest) =>
    apiClient.post<ApiResponse<Task>>('/tasks', data),
  getById: (id: number) => apiClient.get<ApiResponse<Task>>(`/tasks/${id}`),
  getMyTasks: () => apiClient.get<ApiResponse<Task[]>>('/tasks/my-tasks'),
  getByProject: (projectId: number) =>
    apiClient.get<ApiResponse<Task[]>>(`/tasks/project/${projectId}`),
  update: (id: number, data: UpdateTaskRequest) =>
    apiClient.put<ApiResponse<Task>>(`/tasks/${id}`, data),
  move: (id: number, data: MoveTaskRequest) =>
    apiClient.patch<ApiResponse<Task>>(`/tasks/${id}/move`, data),
  delete: (id: number) => apiClient.delete(`/tasks/${id}`),
};

// Comments
export const commentApi = {
  getByTask: (taskId: number) =>
    apiClient.get<ApiResponse<Comment[]>>(`/comments/task/${taskId}`),
  add: (taskId: number, content: string) =>
    apiClient.post<ApiResponse<Comment>>(`/comments/task/${taskId}`, { content }),
  update: (id: number, content: string) =>
    apiClient.put<ApiResponse<Comment>>(`/comments/${id}`, { content }),
  delete: (id: number) => apiClient.delete(`/comments/${id}`),
};

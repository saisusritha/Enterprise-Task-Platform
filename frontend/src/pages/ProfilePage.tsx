import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Lock, Save, Shield } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { userApi } from '../api/services';
import { useAuthStore } from '../context/authStore';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  username: z.string().min(3, 'Min 3 characters'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Min 8 characters'),
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      username: user?.username || '',
    },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: ProfileForm) => userApi.updateProfile(data),
    onSuccess: (res) => {
      setUser(res.data.data);
      toast.success('Profile updated!');
    },
    onError: (error: any) => toast.error(error.response?.data?.error || 'Update failed'),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: PasswordForm) => userApi.changePassword(data),
    onSuccess: () => {
      passwordForm.reset();
      toast.success('Password changed!');
    },
    onError: (error: any) => toast.error(error.response?.data?.error || 'Failed to change password'),
  });

  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="p-6 max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-6">Profile Settings</h1>

      {/* Avatar */}
      <div className="card p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-primary-600/20">
          {initials}
        </div>
        <div>
          <p className="font-semibold text-white text-lg">{user?.fullName || user?.username}</p>
          <p className="text-slate-400 text-sm">{user?.email}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <Shield size={12} className="text-primary-400" />
            <span className="text-xs text-primary-400 font-medium">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900 p-1 rounded-xl mb-6 border border-slate-800">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'security', label: 'Security', icon: Lock },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-slate-800 text-white shadow'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="card p-6 animate-fade-in">
          <form onSubmit={profileForm.handleSubmit(d => updateProfileMutation.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">First Name</label>
                <input {...profileForm.register('firstName')} className="input-field" />
                {profileForm.formState.errors.firstName && (
                  <p className="text-red-400 text-xs mt-1">{profileForm.formState.errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Last Name</label>
                <input {...profileForm.register('lastName')} className="input-field" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Username</label>
              <input {...profileForm.register('username')} className="input-field" />
              {profileForm.formState.errors.username && (
                <p className="text-red-400 text-xs mt-1">{profileForm.formState.errors.username.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input value={user?.email} disabled className="input-field opacity-50 cursor-not-allowed" />
              <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
            </div>
            <button type="submit" disabled={updateProfileMutation.isPending} className="btn-primary flex items-center gap-2">
              <Save size={15} />
              {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="card p-6 animate-fade-in">
          <h3 className="font-semibold text-white mb-4">Change Password</h3>
          <form onSubmit={passwordForm.handleSubmit(d => changePasswordMutation.mutate(d))} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Current Password</label>
              <input {...passwordForm.register('currentPassword')} type="password" className="input-field" />
              {passwordForm.formState.errors.currentPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordForm.formState.errors.currentPassword.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">New Password</label>
              <input {...passwordForm.register('newPassword')} type="password" className="input-field" />
              {passwordForm.formState.errors.newPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordForm.formState.errors.newPassword.message}</p>
              )}
            </div>
            <button type="submit" disabled={changePasswordMutation.isPending} className="btn-primary flex items-center gap-2">
              <Lock size={15} />
              {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type TabId = 'profile' | 'notifications' | 'account';

interface NotificationSettings {
  expiryReminders: boolean;
  recipeSuggestions: boolean;
  sustainabilityTips: boolean;
}

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [profileData, setProfileData] = useState<ProfileData>({
    firstName: '',
    lastName: '',
    email: '',
  });
  const [notifications, setNotifications] = useState<NotificationSettings>({
    expiryReminders: true,
    recipeSuggestions: true,
    sustainabilityTips: false,
  });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [notificationsSaved, setNotificationsSaved] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setProfileData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
        });
        setNotifications({
          expiryReminders: data.expiryReminders ?? true,
          recipeSuggestions: data.recipeSuggestions ?? true,
          sustainabilityTips: data.sustainabilityTips ?? false,
        });
      } else if (response.status === 401) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleNotificationChange = (key: keyof NotificationSettings) => {
    const newValue = !notifications[key];
    setNotifications({ ...notifications, [key]: newValue });
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      if (response.ok) {
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 3000);
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setSavingProfile(false);
    }
  };

  const saveNotifications = async () => {
    setSavingNotifications(true);
    setNotificationsSaved(false);
    try {
      const response = await fetch('/api/settings/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifications),
      });
      if (response.ok) {
        setNotificationsSaved(true);
        setTimeout(() => setNotificationsSaved(false), 3000);
      }
    } catch (error) {
      console.error('Failed to save notifications:', error);
    } finally {
      setSavingNotifications(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    setChangingPassword(true);
    setPasswordError('');
    try {
      const response = await fetch('/api/settings/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });
      if (response.ok) {
        setShowPasswordModal(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        const data = await response.json();
        setPasswordError(data.error || 'Failed to change password');
      }
    } catch (error) {
      setPasswordError('Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const response = await fetch('/api/settings/account', {
        method: 'DELETE',
      });
      if (response.ok) {
        router.push('/login');
      }
    } catch (error) {
      console.error('Failed to delete account:', error);
    } finally {
      setDeleting(false);
    }
  };

  const tabs = [
    { id: 'profile' as TabId, label: 'Profile', icon: 'person' },
    { id: 'notifications' as TabId, label: 'Notifications', icon: 'notifications' },
    { id: 'account' as TabId, label: 'Account', icon: 'manage_accounts' },
  ];

  if (loading) {
    return (
      <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen flex items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-[#0d631b] animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] font-sans min-h-screen selection:bg-[#a3f69c]">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      <style>{`
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>

      <header className="fixed top-0 w-full z-50 flex justify-end items-center px-6 md:px-12 h-16 bg-[#f9f9f9] border-b border-[#ECEFF1] shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <button className="material-symbols-outlined p-1 hover:bg-[#eeeeee] rounded-full transition-all text-xl text-[#40493d]">notifications</button>
            <button className="material-symbols-outlined p-1 hover:bg-[#eeeeee] rounded-full transition-all text-xl text-[#40493d]">help</button>
          </div>
          <img 
            alt="User Profile" 
            className="w-8 h-8 rounded-full border border-[#ECEFF1] object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQSQvfxzL_tx1zFILdeYMqTduksLI1WuJOSHESpa4xhgZusldtYdFIt5RESjzykgAellu9hAkKDRUdZgVuK6_Q4TZ-zyi16xr5PQPmY0DJxXoRuApUvKETn1AVO-uSSiyra0ClanaRnywYPg8zSS9DtoRbo5J8p6JOAapZ6S4su9H4KTO2lQxEMj6rWGVgpmI9Bh7azDZrfJMRt8qReMAP931eVG_lTFS3gPdZ1p390NkyMeFF3zHxa49oACro2t5TYonhrIUqLGc"
          />
        </div>
      </header>

      <main className="pt-24 px-5 md:px-12 pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">Settings</h1>
            <p className="text-[#40493d] text-sm mt-1">Manage your account preferences and profile settings.</p>
          </div>

          <div className="bg-white border border-[#ECEFF1] rounded-xl shadow-sm overflow-hidden">
            <div className="flex border-b border-[#ECEFF1]">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'text-[#0d631b] border-b-2 border-[#0d631b] bg-[#f9f9f9]'
                      : 'text-[#40493d] hover:bg-[#eeeeee]'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-[#1a1c1c] mb-4">Personal Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-[#707a6c] block mb-2">First Name</label>
                        <input
                          type="text"
                          name="firstName"
                          value={profileData.firstName}
                          onChange={handleProfileChange}
                          className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] px-4 outline-none text-sm border"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-[#707a6c] block mb-2">Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          value={profileData.lastName}
                          onChange={handleProfileChange}
                          className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] px-4 outline-none text-sm border"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#707a6c] block mb-2">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] px-4 outline-none text-sm border"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={saveProfile}
                      disabled={savingProfile}
                      className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        profileSaved 
                          ? 'bg-green-600 text-white' 
                          : 'bg-[#0d631b] text-white hover:bg-[#2e7d32]'
                      }`}
                    >
                      {savingProfile ? 'Saving...' : profileSaved ? 'Saved!' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-[#1a1c1c] mb-4">Notification Preferences</h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-[#f9f9f9] rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-[#1a1c1c]">Expiry Reminders</p>
                        <p className="text-xs text-[#40493d]">Get notified when items are about to expire</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('expiryReminders')}
                        className={`w-12 h-6 rounded-full transition-all ${
                          notifications.expiryReminders ? 'bg-[#0d631b]' : 'bg-[#cccccc]'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                          notifications.expiryReminders ? 'translate-x-6' : 'translate-x-1'
                        }`}></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-[#f9f9f9] rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-[#1a1c1c]">Recipe Suggestions</p>
                        <p className="text-xs text-[#40493d]">Receive personalized recipe recommendations</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('recipeSuggestions')}
                        className={`w-12 h-6 rounded-full transition-all ${
                          notifications.recipeSuggestions ? 'bg-[#0d631b]' : 'bg-[#cccccc]'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                          notifications.recipeSuggestions ? 'translate-x-6' : 'translate-x-1'
                        }`}></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-[#f9f9f9] rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-[#1a1c1c]">Sustainability Tips</p>
                        <p className="text-xs text-[#40493d]">Weekly tips to reduce food waste</p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('sustainabilityTips')}
                        className={`w-12 h-6 rounded-full transition-all ${
                          notifications.sustainabilityTips ? 'bg-[#0d631b]' : 'bg-[#cccccc]'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                          notifications.sustainabilityTips ? 'translate-x-6' : 'translate-x-1'
                        }`}></div>
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={saveNotifications}
                    disabled={savingNotifications}
                    className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      notificationsSaved 
                        ? 'bg-green-600 text-white' 
                        : 'bg-[#0d631b] text-white hover:bg-[#2e7d32]'
                    }`}
                  >
                    {savingNotifications ? 'Saving...' : notificationsSaved ? 'Saved!' : 'Save Preferences'}
                  </button>
                </div>
              )}

              {activeTab === 'account' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-[#1a1c1c] mb-4">Account Settings</h2>
                  <div className="space-y-4">
                    <button 
                      onClick={() => setShowPasswordModal(true)}
                      className="w-full flex items-center justify-between p-4 bg-[#f9f9f9] rounded-lg hover:bg-[#eeeeee] transition-all"
                    >
                      <div className="text-left">
                        <p className="text-sm font-medium text-[#1a1c1c]">Change Password</p>
                        <p className="text-xs text-[#40493d]">Update your account password</p>
                      </div>
                      <span className="material-symbols-outlined text-[#40493d]">chevron_right</span>
                    </button>
                    <button 
                      onClick={() => setShowDeleteModal(true)}
                      className="w-full flex items-center justify-between p-4 bg-white border border-[#ECEFF1] rounded-lg hover:bg-[#fff5f5] transition-all"
                    >
                      <div className="text-left">
                        <p className="text-sm font-medium text-[#ba1a1a]">Delete Account</p>
                        <p className="text-xs text-[#40493d]">Permanently delete your account and data</p>
                      </div>
                      <span className="material-symbols-outlined text-[#ba1a1a]">delete</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-[#0d631b] mb-4">Change Password</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#707a6c] block mb-2">Current Password</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] px-4 outline-none text-sm border"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#707a6c] block mb-2">New Password</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] px-4 outline-none text-sm border"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#707a6c] block mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  className="w-full h-12 border-[#bfcaba] bg-white rounded-lg focus:ring-2 focus:ring-[#0d631b] px-4 outline-none text-sm border"
                />
              </div>
              {passwordError && <p className="text-xs text-[#ba1a1a]">{passwordError}</p>}
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setShowPasswordModal(false)}
                disabled={changingPassword}
                className="px-4 py-2 text-[#40493d] hover:bg-[#e8e8e8] rounded-lg transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePassword}
                disabled={changingPassword}
                className="px-4 py-2 bg-[#0d631b] text-white rounded-lg hover:bg-[#0a4a14] transition-all disabled:opacity-50"
              >
                {changingPassword ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-[#ba1a1a] mb-2">Delete Account</h2>
            <p className="text-[#40493d] mb-6">Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="px-4 py-2 text-[#40493d] hover:bg-[#e8e8e8] rounded-lg transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 bg-[#ba1a1a] text-white rounded-lg hover:bg-[#a31818] transition-all disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
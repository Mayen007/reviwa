import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { Leaf } from "lucide-react";
import {
  UserCircleIcon,
  MapPinIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";

const Profile = () => {
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [emailUpdates, setEmailUpdates] = useState(user?.notificationPreferences?.emailUpdates ?? true);
  const [reportUpdates, setReportUpdates] = useState(user?.notificationPreferences?.reportUpdates ?? true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const saveProfile = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await axios.patch(`/api/users/${user.id}`, {
        name,
        bio,
        notificationPreferences: { emailUpdates, reportUpdates }
      });
      await refreshUser();
      setMessage("Profile updated successfully");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update profile");
    }
  };

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("avatar", file);
    setError("");
    setMessage("");
    try {
      await axios.post("/api/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      await refreshUser();
      setMessage("Avatar updated successfully");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to upload avatar");
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const response = await axios.patch("/api/users/me/password", {
        currentPassword,
        newPassword
      });
      setCurrentPassword("");
      setNewPassword("");
      setMessage(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to change password");
    }
  };

  const deleteAccount = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!window.confirm("Delete your account permanently? This cannot be undone.")) return;
    try {
      await axios.delete("/api/users/me", { data: { password: deletePassword } });
      logout();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete account");
    }
  };

  const exportData = async () => {
    try {
      const response = await axios.get("/api/users/me/export");
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "reviwa-user-data.json";
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to export data");
    }
  };

  if (!user) return null;

  return (
    <>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">
            View your account details and environmental impact
          </p>
        </div>

        {/* Profile Header */}
        <div className="card mb-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 overflow-hidden bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                <UserCircleIcon className="w-16 h-16 text-white" />
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
              <p className="text-gray-600">{user.email}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="badge badge-verified">{user.role}</span>
                <span className="text-sm text-gray-500">
                  Member since {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {user.role !== "admin" && (
            <div className="card text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrophyIcon className="w-8 h-8 text-primary-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {user.ecoPoints}
              </p>
              <p className="text-gray-600">Eco Points</p>
            </div>
          )}

          <div
            className={`card text-center ${
              user.role === "admin" ? "md:col-span-2" : ""
            }`}
          >
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPinIcon className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {Math.max(0, user.reportsCount ?? 0)}
            </p>
            <p className="text-gray-600">Reports Submitted</p>
          </div>

          {user.role !== "admin" && (
            <div className="card text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {Math.floor((user.ecoPoints || 0) / 50)}
              </p>
              <p className="text-gray-600">Sites Resolved</p>
            </div>
          )}

          {user.role === "admin" && (
            <div className="card text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <p className="text-lg font-bold text-purple-600">Administrator</p>
              <p className="text-gray-600">Platform Manager</p>
            </div>
          )}
        </div>

        {message && <div className="mb-6 rounded-lg bg-green-50 p-3 text-green-700">{message}</div>}
        {error && <div className="mb-6 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>}

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <form onSubmit={saveProfile} className="card space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Account details</h3>
            <label className="block text-sm font-medium text-gray-700">
              Display name
              <input value={name} onChange={(event) => setName(event.target.value)} className="input mt-2" maxLength={50} />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Bio
              <textarea value={bio} onChange={(event) => setBio(event.target.value)} className="input mt-2 min-h-24" maxLength={300} />
            </label>
            <div className="space-y-2 text-sm text-gray-700">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={emailUpdates} onChange={(event) => setEmailUpdates(event.target.checked)} />
                Email updates
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={reportUpdates} onChange={(event) => setReportUpdates(event.target.checked)} />
                Report status notifications
              </label>
            </div>
            <label className="block text-sm font-medium text-gray-700">
              Avatar
              <input type="file" accept="image/*" onChange={uploadAvatar} className="mt-2 block w-full text-sm" />
            </label>
            <button type="submit" className="btn btn-primary w-full">Save profile</button>
          </form>

          <form onSubmit={changePassword} className="card space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Change password</h3>
            <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="input" placeholder="Current password" autoComplete="current-password" required />
            <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="input" placeholder="New password" autoComplete="new-password" minLength={6} required />
            <button type="submit" className="btn btn-primary w-full">Update password</button>
          </form>
        </div>

        <div className="card mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Privacy and account</h3>
          <div className="flex flex-wrap items-end gap-3">
            <button type="button" onClick={exportData} className="btn border border-gray-300">Export my data</button>
            <form onSubmit={deleteAccount} className="flex flex-wrap gap-3">
              <input type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} className="input" placeholder="Password" autoComplete="current-password" required />
              <button type="submit" className="btn bg-red-600 text-white hover:bg-red-700">Delete account</button>
            </form>
          </div>
        </div>

        {/* Impact Summary */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Your Environmental Impact
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-700">Points for Reporting</span>
              <span className="font-semibold text-primary-600">
                10 pts each
              </span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="text-gray-700">Points for Verification</span>
              <span className="font-semibold text-primary-600">
                20 pts each
              </span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-gray-700">Points for Resolution</span>
              <span className="font-semibold text-primary-600">
                50 pts each
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;

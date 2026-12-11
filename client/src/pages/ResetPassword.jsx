import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`/api/auth/reset-password/${token}`, { password });
      setMessage(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose a new password</h1>
        {message && <div className="mb-4 rounded-lg bg-green-50 p-3 text-green-700">{message}</div>}
        {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="input"
            placeholder="New password"
            autoComplete="new-password"
          />
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="input"
            placeholder="Confirm new password"
            autoComplete="new-password"
          />
          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? "Saving..." : "Reset password"}
          </button>
        </form>
        {message && (
          <div className="mt-6 text-center">
            <Link to="/login" className="text-primary-600 font-medium">Sign in</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;

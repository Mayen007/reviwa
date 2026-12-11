import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { EnvelopeIcon } from "@heroicons/react/24/outline";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await axios.post("/api/auth/forgot-password", { email });
      setMessage(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to request a reset");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Reset your password</h1>
        <p className="text-gray-600 mb-6">Enter your email and we’ll send you a reset link.</p>
        {message && <div className="mb-4 rounded-lg bg-green-50 p-3 text-green-700">{message}</div>}
        {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <EnvelopeIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input pl-11"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
        <div className="mt-6 text-center">
          <Link to="/login" className="text-primary-600 font-medium">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

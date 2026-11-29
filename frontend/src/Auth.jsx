import { useState } from "react";

function Auth({ mode, onClose, onSuccess, onSwitch }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
        mode === "signup"
          ? "http://localhost:5000/api/auth/signup"
          : "http://localhost:5000/api/auth/login";

      const body =
        mode === "signup"
          ? { name, email, password }
          : { email, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong");
        return;
      }

      onSuccess(data, mode);
    } catch (error) {
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-100 flex items-center justify-center p-4 md:p-8">

      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* Left Panel */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-800 p-12 text-white">

          <div>
            <h1 className="text-3xl font-bold">
              EduStore
            </h1>

            <p className="text-indigo-200 mt-2">
              Learn smarter. Achieve more.
            </p>
          </div>

          <div className="my-12">
            <div className="text-6xl mb-6">📚</div>

            <h2 className="text-4xl font-bold leading-tight">
              Your learning journey starts here.
            </h2>

            <p className="text-indigo-100 mt-5 leading-relaxed">
              Explore quality study materials, organized
              learning resources and flexible plans
              designed to help you succeed.
            </p>
          </div>

          <p className="text-indigo-200 text-sm">
            © 2026 EduStore
          </p>
        </div>

        {/* Right Panel */}
        <div className="p-7 sm:p-10 md:p-12 flex flex-col justify-center">

          <div className="flex justify-between items-center mb-8">

            <div className="md:hidden">
              <h1 className="text-2xl font-bold text-indigo-600">
                EduStore
              </h1>
            </div>

            <button
              onClick={onClose}
              className="ml-auto text-gray-400 hover:text-gray-700 text-2xl"
            >
              ×
            </button>

          </div>

          <div className="mb-8">

            <p className="text-indigo-600 font-semibold text-sm">
              {mode === "signup" ? "GET STARTED" : "WELCOME BACK"}
            </p>

            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              {mode === "signup"
                ? "Create your account"
                : "Welcome back!"}
            </h2>

            <p className="text-gray-500 mt-3">
              {mode === "signup"
                ? "Join EduStore and start learning today."
                : "Login to continue your learning journey."}
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {mode === "signup" && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                minLength={6}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {message && (
              <p className="text-red-500 text-sm">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white rounded-xl py-3 font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "signup"
                ? "Create Account"
                : "Login"}
            </button>

          </form>

          <div className="text-center mt-7 text-sm text-gray-500">

            {mode === "signup" ? (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => onSwitch("login")}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Login
                </button>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <button
                  onClick={() => onSwitch("signup")}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Sign Up
                </button>
              </>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}

export default Auth;
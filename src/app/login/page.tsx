"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";




const Page: React.FC = () => {
  const [user, setUser] = useState({ email: "", password: "" });
  const [buttonDisabled, setButtonDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
   const [showPassword, setShowPassword] = useState(false); 

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Login failed");
      }

      setSuccess(data.message);
      toast.success("Login Successful");

      if (data.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (err: any) {
      const message = err.message || "Something went wrong";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const isFormFilled = user.email.length > 0 && user.password.length > 0;
    setButtonDisabled(!isFormFilled);
  }, [user]);

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  useEffect(() => {
    const errorParam = searchParams.get("error");

    if (errorParam === "sessionExpired") {
      setMessage("Session expired. Please login again.");
    } else if (errorParam === "unauthorized") {
      setMessage("You must be logged in to continue.");
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Left Image Section */}
      <div className="hidden md:flex w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1557804506-669a67965ba0"
          alt="Login"
          className="object-cover w-full h-full"
        />
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-center items-center text-white p-10">
          <h1 className="text-4xl font-bold mb-4">Welcome Back 👋</h1>
          <p className="text-lg text-center max-w-md">
            Login to continue accessing your dashboard and features.
          </p>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="flex w-full md:w-1/2 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl">
          <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">
            {loading ? "Loading..." : "Login"}
          </h2>

          <form className="space-y-6" onSubmit={handle}>
            {/* Email */}
            <div>
              <label className="text-gray-700 text-sm font-medium mb-2 block">
                Email
              </label>
              <input
                type="text"
                required
                placeholder="Enter your email"
                value={user.email}
                onChange={(e) =>
                  setUser({ ...user, email: e.target.value })
                }
                className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 outline-none transition"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-gray-700 text-sm font-medium mb-2 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  value={user.password}
                  onChange={(e) =>
                    setUser({ ...user, password: e.target.value })
                  }
                  className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 pr-12 outline-none transition"
                />

                {/* Toggle Password */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9-4-9-7 0-1.38.7-2.74 1.94-3.94M6.53 6.53A9.953 9.953 0 0112 5c5 0 9 4 9 7 0 1.38-.7 2.74-1.94 3.94M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  )}
                </svg>
              </div>

              <p className="text-right text-sm mt-2">
                <Link
                  href="/forgotpassword"
                  className="text-blue-600 hover:underline font-medium"
                >
                  Forgot Password?
                </Link>
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={buttonDisabled || loading}
              className={`w-full py-3 rounded-lg text-white font-semibold transition ${
                buttonDisabled || loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {error && (
              <p className="text-red-600 text-sm text-center mt-2">
                {error}
              </p>
            )}
            {success && (
              <p className="text-green-600 text-sm text-center mt-2">
                {success}
              </p>
            )}
          </form>

          {message && (
            <p className="text-green-600 text-sm text-center mt-4">
              {message}
            </p>
          )}

          <p className="text-center text-sm mt-6 text-gray-600">
            Don’t have an account?{" "}
            <Link href="/signup" className="text-blue-600 hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Page;

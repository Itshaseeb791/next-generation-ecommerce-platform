"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const Page = () => {
  const [user, setUser] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    confirmpassword: "",
    // role: "user",
    // isActive: true,
  });
  const [berror,bsetError]=useState("");
  const [errors, setErrors] = useState<any>({});
  const router = useRouter();
  const [buttonDisable, setButtonDisable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (berror) {
      const timer = setTimeout(() => {
        bsetError('');
      }, 2000);
      return () => clearTimeout(timer); 
    }
  }, [berror]);

 
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess('');
      }, 2000);
      return () => clearTimeout(timer); 
    }
  }, [success]);
  const validateForm = () => {
    const newErrors: any = {};

    const nameRegex = /^[A-Za-z]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{6,}$/;

    if (!nameRegex.test(user.firstname)) {
      newErrors.firstname = "First name must contain only letters.";
    }

    if (!nameRegex.test(user.lastname)) {
      newErrors.lastname = "Last name must contain only letters.";
    }

    if (!emailRegex.test(user.email)) {
      newErrors.email = "Invalid email address.";
    }

    if (!passwordRegex.test(user.password)) {
      newErrors.password =
        "Password must be at least 6 characters, include 1 uppercase, 1 lowercase, and 1 special character.";
    }

    if (user.password !== user.confirmpassword) {
      newErrors.confirmpassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          password: user.password,
          // role: user.role,
          // isActive: user.isActive,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
       
        toast.error("Signup failed: " + (data.error || "Unknown error"));
        bsetError(data.error);
        setSuccess("");
      } else {
      setSuccess(data.message);
      bsetError("");
        toast.success("Signed up successfully!");

        router.push("/login");

      }
    } catch (err: any) {
      toast.error("Signup failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const isFormFilled =
      user.firstname &&
      user.lastname &&
      user.email &&
      user.password &&
      user.confirmpassword;
    setButtonDisable(!isFormFilled);
  }, [user]);

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Left Image Section */}
      <div className="hidden md:flex w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
          alt="Signup"
          className="object-cover w-full h-full"
        />
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-center items-center text-white p-10">
          <h1 className="text-4xl font-bold mb-4">Welcome Back!</h1>
          <p className="text-lg text-center max-w-md">
            Join our community and start your journey with us today.
          </p>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="flex w-full md:w-1/2 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl">
          <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">
            {loading ? "Loading..." : "Create Account"}
          </h2>

          <form className="space-y-5" onSubmit={handle}>
            {/* First Name */}
            <div>
              <input
                type="text"
                placeholder="First Name"
                value={user.firstname}
                onChange={(e) => setUser({ ...user, firstname: e.target.value })}
                className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 outline-none transition"
              />
              {errors.firstname && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.firstname}
                </p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <input
                type="text"
                placeholder="Last Name"
                value={user.lastname}
                onChange={(e) => setUser({ ...user, lastname: e.target.value })}
                className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 outline-none transition"
              />
              {errors.lastname && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.lastname}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <input
                type="text"
                placeholder="Email Address"
                value={user.email}
                onChange={(e) => setUser({ ...user, email: e.target.value })}
                className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 outline-none transition"
              />
              {errors.email && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={user.password}
                onChange={(e) => setUser({ ...user, password: e.target.value })}
                className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 outline-none transition"
              />
              {errors.password && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <input
                type="password"
                placeholder="Confirm Password"
                value={user.confirmpassword}
                onChange={(e) =>
                  setUser({ ...user, confirmpassword: e.target.value })
                }
                className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg px-4 py-3 outline-none transition"
              />
              {errors.confirmpassword && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.confirmpassword}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={buttonDisable || loading}
              className={`w-full py-3 rounded-lg text-white font-semibold transition ${
                loading || buttonDisable
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading ? "Signing Up..." : "Sign Up"}
            </button>
          </form>

          {berror && (
            <p className="text-red-600 text-center mt-4 text-sm font-semibold">
              {berror}
            </p>
          )}
          {success && (
            <p className="text-green-600 text-center mt-4 text-sm font-semibold">
              {success}
            </p>
          )}

          <p className="text-center text-sm mt-6 text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Page;

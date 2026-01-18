import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      let result = await fetch('http://localhost:5000/login', {
        method: "post",
        body: JSON.stringify({ email, password }),
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: "include" 
      });

      const data = await result.json();

      if (result.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        
        alert("Login successful!");
        if (data.user.role === "doctor") {
          navigate('/upload');
        } else {
          navigate('/files');
        }
      } else {
        alert(data.message || "Invalid credentials. Please try again.");
      }
    } catch (error) {
      console.error("Login Error:", error);
      alert("Something went wrong. Is the server running?");
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-emerald-100">
        
        <div className="bg-emerald-900 p-8 text-center">
          <h1 className="text-white text-3xl font-bold tracking-tight">Health Helper</h1>
          <p className="text-emerald-200 mt-2">Welcome back! Please login to your account.</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-emerald-900 mb-2">
              Email Address
            </label>
            <input 
              type="email" 
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-600 outline-none transition"
              placeholder="name@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-emerald-900 mb-2">
              Password
            </label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-600 outline-none transition"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-900 text-white py-3 rounded-lg font-bold hover:bg-emerald-800 transition shadow-lg active:scale-95"
          >
            Login
          </button>

          <p className="text-center text-gray-600 text-sm mt-4">
            Don't have an account?{' '}
            <Link to="/signup" className="text-emerald-700 font-bold hover:underline">
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
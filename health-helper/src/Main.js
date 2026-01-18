import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AboutPage = () => {
  const navigate = useNavigate();
    const auth = localStorage.getItem("user");
  const user = auth ? JSON.parse(auth) : null;
  const handleLogout = async() => {
    await fetch("http://localhost:5000/logout", { 
        method: "POST", 
        credentials: "include" 
    });
    localStorage.clear(); 
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <nav className="flex justify-between items-center px-8 py-6 bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="text-2xl font-bold text-emerald-900 tracking-tight">
          Health<span className="text-emerald-600">Helper</span>
        </div>
        
        <div className="space-x-4 flex items-center">
          {auth ? (
            <>
              <Link 
                to={user.role === 'doctor' ? "/upload" : "/files"} 
                className="px-5 py-2 text-emerald-900 font-medium hover:text-emerald-700 transition"
              >
                Go to Dashboard
              </Link>
              <button 
                onClick={handleLogout}
                className="px-6 py-2 bg-red-50 text-red-600 rounded-full font-medium hover:bg-red-100 transition shadow-sm border border-red-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className="px-5 py-2 text-emerald-900 font-medium hover:text-emerald-700 transition"
              >
                Login
              </Link>
              <Link 
                to="/signup" 
                className="px-6 py-2 bg-emerald-900 text-white rounded-full font-medium hover:bg-emerald-800 transition shadow-md"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      <header className="px-8 py-20 max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="md:w-1/2 space-y-6">
          <h1 className="text-5xl md:text-6xl font-extrabold text-emerald-900 leading-tight">
            Your Medical Records, <br />
            <span className="text-emerald-600">Simplified.</span>
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Health Helper bridges the gap between doctors and patients. Securely store, 
            share, and access your medical history with a single click. Our mission 
            is to make healthcare data accessible and organized for everyone.
          </p>
          <div className="flex gap-4">
            <Link 
              to={auth ? (user.role === 'doctor' ? "/upload" : "/files") : "/signup"}
              className="bg-emerald-900 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition text-center"
            >
              {auth ? "View My Dashboard" : "Get Started Now"}
            </Link>
          </div>
        </div>
        <div className="md:w-1/2 bg-emerald-100 rounded-3xl h-80 w-full flex items-center justify-center border-2 border-emerald-900/10">
           <span className="text-emerald-800 font-medium italic">Empowering Patient Care</span>
        </div>
      </header>

      <section className="bg-emerald-900 py-20 text-white">
        <div className="max-w-6xl mx-auto px-8">
          <h2 className="text-3xl font-bold mb-12 text-center">Why Choose Health Helper?</h2>
          <div className="grid md:grid-cols-3 gap-10">
            <div className="p-6 border border-emerald-700 rounded-xl hover:bg-emerald-800 transition">
              <h3 className="text-xl font-semibold mb-3">Secure Cloud Storage</h3>
              <p className="text-emerald-100">All medical reports are encrypted and stored safely using industry-standard cloud protocols.</p>
            </div>
            <div className="p-6 border border-emerald-700 rounded-xl hover:bg-emerald-800 transition">
              <h3 className="text-xl font-semibold mb-3">Doctor Verified</h3>
              <p className="text-emerald-100">Only verified healthcare professionals can upload and assign official reports to your profile.</p>
            </div>
            <div className="p-6 border border-emerald-700 rounded-xl hover:bg-emerald-800 transition">
              <h3 className="text-xl font-semibold mb-3">Instant Access</h3>
              <p className="text-emerald-100">View your lab results and prescriptions anytime, anywhere, directly from your patient dashboard.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-10 text-center text-gray-400 text-sm">
        &copy; 2026 Health Helper Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default AboutPage;
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import "./index.css";

const Signup = () => {
  const [stage, setStage] = useState(1);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    otp: '',
    password: '',
    role: 'user', 
    verificationNumber: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (formData.role === 'doctor') {
      setStage(2);
    } else {
      handleFinalSubmit();
    }
  };

  const handleFinalSubmit = async (e) => {
    if (e) e.preventDefault();

    try {
      const response = await fetch('http://localhost:5000/register', {
        method: "POST",
        body: JSON.stringify(formData),
        credentials:"include",
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (response.ok) {
        alert("Registration Successful! Please login.");
        navigate('/login'); // Redirect to login page
      } else {
        alert(result.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Could not connect to the server. Is it running on port 5000?");
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden border border-emerald-100">
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-2">
          <div 
            className={`bg-emerald-600 h-full transition-all duration-500 ${stage === 1 ? 'w-1/2' : 'w-full'}`}
          ></div>
        </div>

        <div className="p-8">
          <h2 className="text-3xl font-bold text-emerald-900 mb-2">
            {stage === 1 ? "Create Your Account" : "Doctor Verification"}
          </h2>
          <p className="text-gray-500 mb-8">
            {stage === 1 ? "Step 1 of 2: Basic Information" : "Step 2 of 2: Professional Details"}
          </p>

          <form onSubmit={stage === 1 ? handleNext : handleFinalSubmit} className="space-y-4">
            {stage === 1 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" name="name" placeholder="Full Name" required value={formData.name} onChange={handleChange} className="input-style" />
                  <input type="email" name="email" placeholder="Email Address" required value={formData.email} onChange={handleChange} className="input-style" />
                  <input type="text" name="phone" placeholder="Phone Number" required value={formData.phone} onChange={handleChange} className="input-style" />
                  <div className="relative">
                    <input type="text" name="otp" placeholder="Enter OTP" required value={formData.otp} onChange={handleChange} className="input-style" />
                    <button type="button" className="absolute right-2 top-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">Resend</button>
                  </div>
                  <input type="text" name="aadhar" placeholder="Aadhar Number" required value={formData.aadhar} onChange={handleChange} className="input-style" />
                  <input type="password" name="password" placeholder="Password" required value={formData.password} onChange={handleChange} className="input-style" />
                </div>

                <div className="py-4 border-t border-b border-gray-100">
                  <span className="block text-sm font-semibold text-emerald-900 mb-3">Register as:</span>
                  <div className="flex gap-6">
                    <label className="flex items-center cursor-pointer">
                      <input type="radio" name="role" value="user" checked={formData.role === 'user'} onChange={handleChange} className="text-emerald-600 focus:ring-emerald-500" />
                      <span className="ml-2 text-gray-700">Personal User</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input type="radio" name="role" value="doctor" checked={formData.role === 'doctor'} onChange={handleChange} className="text-emerald-600 focus:ring-emerald-500" />
                      <span className="ml-2 text-gray-700">Doctor</span>
                    </label>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200 mb-6">
                <label className="block text-sm font-semibold text-emerald-900 mb-2">
                  Medical Council Verification Number
                </label>
                <input 
                  type="text" 
                  name="verificationNumber" 
                  required 
                  placeholder="e.g. MCI-12345" 
                  value={formData.verificationNumber}
                  onChange={handleChange} 
                  className="input-style bg-white" 
                />
                <p className="text-xs text-gray-500 mt-2 italic">
                  This number will be used to verify your authority to upload medical records.
                </p>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              {stage === 2 && (
                <button 
                  type="button" 
                  onClick={() => setStage(1)}
                  className="w-1/3 bg-gray-100 text-gray-600 py-3 rounded-lg font-bold hover:bg-gray-200 transition"
                >
                  Back
                </button>
              )}
              <button 
                type="submit"
                className="flex-1 bg-emerald-900 text-white py-3 rounded-lg font-bold hover:bg-emerald-800 transition shadow-lg"
              >
                {formData.role === 'doctor' && stage === 1 ? "Next: Verification" : "Complete Signup"}
              </button>
            </div>
          </form>

          <p className="text-center text-gray-600 text-sm mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-700 font-bold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const UploadPage = () => {
  const [phone, setphone] = useState('');
  const [patients, setPatients] = useState([]); // Now starts as empty array
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (phone.length !== 10) {
        alert("Please enter the full 10-digit phone number for an exact match.");
        return;
    }

    try {
        let result = await fetch(`http://localhost:5000/search-patients/${phone}`, { credentials: "include" });
        let data = await result.json();

        if (Array.isArray(data) && data.length > 0) {
            setPatients(data);
        } else {
            setPatients([]);
            alert("No patient found with this exact number.");
        }
    } catch (error) {
        console.error("Search error:", error);
        alert("Error connecting to server");
    }
};
  const handleUploadClick = (patient) => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  const handleLogout = async() => {
    await fetch("http://localhost:5000/logout", { 
        method: "POST", 
        credentials: "include" 
    });
    localStorage.clear(); // Keep this to clear non-sensitive user profile data
    navigate('/login');
  };

  const handleFileSubmit = async (e) => {
  e.preventDefault();
  
  const fileInput = e.target.querySelector('input[type="file"]');
  const file = fileInput.files[0];

  if (!file) {
    alert("Please select a PDF file.");
    return;
  }

  const doctorData = JSON.parse(localStorage.getItem("user"));
  const formData = new FormData();
  formData.append("reportFile", file); 
  formData.append("patientId", selectedPatient._id);
  formData.append("doctorId", doctorData._id);
  formData.append("fileName", file.name);

  try {
    const response = await fetch("http://localhost:5000/upload-report", {
      method: "POST",
      body: formData, 
      credentials:"include"
    });

    const result = await response.json();

    if (response.ok) {
      alert("Report successfully uploaded and assigned to " + selectedPatient.name);
      setIsModalOpen(false);
      setphone("");      
      setPatients([]);  
    } else {
      alert("Error: " + result.message);
    }
  } catch (err) {
    console.error("Upload error:", err);
    alert("Could not connect to the server.");
  }
};

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <nav className="flex justify-between items-center px-8 py-6 bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="text-2xl font-bold text-emerald-900 tracking-tight">
          Health<span className="text-emerald-600">Helper</span>
        </div>
        <div className="space-x-4 flex items-center">
          <Link to="/" className="px-5 py-2 text-emerald-900 font-medium hover:text-emerald-700">Home</Link>
          <button onClick={handleLogout} className="px-6 py-2 bg-red-50 text-red-600 rounded-full font-medium hover:bg-red-100 border border-red-100">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto pt-7">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-emerald-900">Doctor Dashboard</h1>
          <p className="text-gray-600">Search for a patient to assign medical reports.</p>
        </header>

        {/* Search Bar with Button */}
        <div className="mb-8 flex gap-2">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Enter Patient Full Phone Number..." 
              className="w-full p-4 pl-12 border-2 border-emerald-100 rounded-xl focus:border-emerald-600 outline-none transition shadow-sm"
              value={phone}
              maxLength={10}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setphone(val)}}
            />
            <span className="absolute left-4 top-4 text-emerald-600">🔍</span>
          </div>
          <button 
            onClick={handleSearch}
            className="bg-emerald-900 text-white px-8 rounded-xl font-bold hover:bg-emerald-800 transition"
          >
            Search
          </button>
        </div>

        {/* Patient Table */}
        <div className="bg-white border border-emerald-100 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-emerald-900 text-white">
              <tr>
                <th className="p-4">Patient Name</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Email</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.length > 0 ? (
                patients.map(patient => (
                  <tr key={patient._id} className="border-b border-emerald-50 hover:bg-emerald-50 transition">
                    <td className="p-4 font-medium text-emerald-900">{patient.name}</td>
                    <td className="p-4 text-gray-600">{patient.phone}</td>
                    <td className="p-4 text-gray-600">{patient.email}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleUploadClick(patient)}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition"
                      >
                        Assign Report
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-10 text-center text-gray-400">
                    Search for a patient to see results here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-emerald-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
           <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
             <h2 className="text-2xl font-bold text-emerald-900 mb-2">Upload Report</h2>
             <p className="text-gray-500 mb-6">Assigning file to: <span className="font-bold text-emerald-700">{selectedPatient.name}</span></p>
             <form onSubmit={handleFileSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Medical Report (PDF)</label>
                  <input 
                        type="file" 
                        accept="application/pdf" 
                        required 
                        className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer" 
                      />
                  </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-900 text-white rounded-lg">Confirm</button>
                </div>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
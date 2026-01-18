import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const ViewFiles = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) {
        navigate("/login");
        return;
      }

      const response = await fetch(`http://localhost:5000/patient-reports/${user._id}`, {credentials:"include"});
      const data = await response.json();
      if (response.status === 401 || response.status === 403) {
        localStorage.clear();
        navigate("/login");
        return;
      }
      if (response.ok) {
        setFiles(data);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (url, fileName) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = "_blank"; 
    link.download = fileName; 
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

  const handleLogout = async() => {
    await fetch("http://localhost:5000/logout", { 
        method: "POST", 
        credentials: "include" 
    });
    localStorage.clear(); 
    navigate('/login');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading your records...</div>;
  }

  return (
    <div className="min-h-screen bg-emerald-50/30 font-sans text-slate-800">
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

      <div className="max-w-6xl mx-auto pt-7">
        <header className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-bold text-emerald-900">Your Health Records</h1>
            <p className="text-gray-600 mt-1">Securely access reports assigned to you.</p>
          </div>
          <div className="hidden md:block text-right">
            <span className="text-sm text-gray-500">Total Records</span>
            <p className="text-2xl font-bold text-emerald-700">{files.length}</p>
          </div>
        </header>

        <div className="grid gap-4">
          {files.map((file) => (
            <div key={file._id} className="bg-white border border-emerald-100 rounded-xl p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="bg-emerald-100 p-3 rounded-lg"><span className="text-2xl">📄</span></div>
                <div>
                  <h3 className="font-bold text-emerald-900 text-lg leading-tight">{file.fileName}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <span className="font-medium text-emerald-700">Doctor:</span> {file.doctorId?.name || "Unknown"}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="font-medium text-emerald-700">Date:</span> {new Date(file.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleView(file.fileUrl)}
                  className="px-6 py-2 bg-emerald-900 text-white rounded-lg font-semibold hover:bg-emerald-800 transition shadow-sm"
                >
                  View Report
                </button>
              </div>
            </div>
          ))}

          {files.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-emerald-100">
              <p className="text-gray-400 italic">No medical reports found.</p>
            </div>
          )}
        </div>

        <div className="mt-12 p-4 bg-emerald-900 rounded-xl text-white flex items-center gap-4">
          <div className="text-2xl">🛡️</div>
          <p className="text-sm text-emerald-100">
            <strong>Security Note:</strong> These links are temporary and private. Do not share the URL in your browser address bar.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ViewFiles;
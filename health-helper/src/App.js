import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import About from './Main';
import Login from './Login';
import Signup from './SignUp';
import UploadPage from './UploadPage';
import ViewFiles from './ViewFiles';
import DoctorRoute from './DoctorRoute';
import PatientRoute from './PatientRoute';
import LoginRoute from './LoginRoute';

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await fetch("http://localhost:5000/verify-session", {
          method: "GET",
          credentials: "include", 
        });

        if (response.ok) {
          const data = await response.json();
          localStorage.setItem("user", JSON.stringify(data.user));
        } else {
          localStorage.clear();
        }
      } catch (error) {
        console.error("Session verification failed:", error);
      } finally {
        setLoading(false); 
      }
    };

    verifySession();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-emerald-50">
        <div className="text-emerald-700 font-medium animate-pulse">
          Authenticating secure session...
        </div>
      </div>
    );
  }
  return (
    <Router>
      <Routes>
        <Route path="/" element={<About />} />
        <Route path="/login" element={<LoginRoute><Login /></LoginRoute>} />
        <Route path="/signup" element={<LoginRoute><Signup /></LoginRoute>} />
        <Route path="/upload" element={<DoctorRoute><UploadPage /></DoctorRoute>} />
        <Route path="/files" element={<PatientRoute><ViewFiles /></PatientRoute>} />
      </Routes>
    </Router>
  );
}
export default App;
import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import StudentForm from './components/StudentForm';
import AttendanceForm from './components/AttendanceForm';
import AttendanceReport from './components/AttendanceReport';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-blue-600 p-4 text-white shadow-md">
          <ul className="flex justify-around">
            <li>
              <Link to="/add-student" className="hover:underline">Add Student</Link>
            </li>
            <li>
              <Link to="/mark-attendance" className="hover:underline">Mark Attendance</Link>
            </li>
            <li>
              <Link to="/attendance-report" className="hover:underline">Attendance Report</Link>
            </li>
          </ul>
        </nav>
        <main className="p-4">
          <Routes>
            <Route path="/add-student" element={<StudentForm />} />
            <Route path="/mark-attendance" element={<AttendanceForm />} />
            <Route path="/attendance-report" element={<AttendanceReport />} />
            <Route path="/" element={<h1 className="text-3xl font-bold text-center">Welcome to Attendance System</h1>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

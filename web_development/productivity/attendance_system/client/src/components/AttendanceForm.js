import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSwipeable } from 'react-swipeable';
import API_BASE_URL from '../apiBase';

const AttendanceForm = () => {
  const [date, setDate] = useState('');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [students, setStudents] = useState([]);
  const [currentStudentIndex, setCurrentStudentIndex] = useState(0);
  const [attendanceRecords, setAttendanceRecords] = useState({});

  useEffect(() => {
    const fetchStudents = async () => {
      if (className) {
        const res = await axios.get(`${API_BASE_URL}/api/students/${className}`);
        setStudents(res.data);
        const initialRecords = {};
        res.data.forEach(student => {
          initialRecords[student.rollNo] = 'present';
        });
        setAttendanceRecords(initialRecords);
      }
    };
    fetchStudents();
  }, [className]);

  const handleSwipe = useSwipeable({
    onSwipedLeft: () => goToNextStudent('absent'),
    onSwipedRight: () => goToNextStudent('present'),
    preventScrollOnSwipe: true,
    trackMouse: true
  });

  const goToNextStudent = (status) => {
    if (students.length > 0) {
      setAttendanceRecords(prev => ({
        ...prev,
        [students[currentStudentIndex].rollNo]: status
      }));
      if (currentStudentIndex < students.length - 1) {
        setCurrentStudentIndex(prev => prev + 1);
      } else {
        alert('All students marked. Submit attendance.');
      }
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const records = Object.keys(attendanceRecords).map(rollNo => ({
      rollNo,
      status: attendanceRecords[rollNo]
    }));
    await axios.post(`${API_BASE_URL}/api/attendance/mark`, {
      date,
      class: className,
      subject,
      teacherId,
      records,
    });
    alert('Attendance Marked');
  };

  const currentStudent = students[currentStudentIndex];

  return (
    <div className="p-4 max-w-md mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Mark Attendance</h2>
      <form onSubmit={onSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Class</label>
          <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Subject</label>
          <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Teacher ID</label>
          <input type="text" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>

        {students.length > 0 && currentStudent ? (
          <div {...handleSwipe} className="border p-4 mb-4 text-center">
            <h3 className="text-xl font-semibold">{currentStudent.name} ({currentStudent.rollNo})</h3>
            {currentStudent.photoUrl && (
              <img
                src={`${API_BASE_URL}/${currentStudent.photoUrl}`}
                alt={currentStudent.name}
                className="w-32 h-32 mx-auto my-2 object-cover rounded-full"
              />
            )}
            <p>Swipe left for Absent, right for Present</p>
            <p>Current Status: {attendanceRecords[currentStudent.rollNo]}</p>
          </div>
        ) : (
          <p>Enter Class to load students.</p>
        )}

        <button type="submit" className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">Submit Attendance</button>
      </form>
    </div>
  );
};

export default AttendanceForm;

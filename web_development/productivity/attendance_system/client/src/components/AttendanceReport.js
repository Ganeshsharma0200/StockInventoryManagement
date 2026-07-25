import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiBase';

const AttendanceReport = () => {
  const [date, setDate] = useState('');
  const [className, setClassName] = useState('');
  const [attendanceRecord, setAttendanceRecord] = useState(null);

  const fetchReport = async (e) => {
    e.preventDefault();
    const res = await axios.get(`${API_BASE_URL}/api/attendance/${date}/${className}`);
    setAttendanceRecord(res.data);
  };

  return (
    <div className="p-4 max-w-md mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Attendance Report</h2>
      <form onSubmit={fetchReport} className="mb-4">
        <div className="mb-4">
          <label className="block text-gray-700">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Class</label>
          <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">Get Report</button>
      </form>

      {attendanceRecord && (
        <div>
          <h3 className="text-xl font-semibold mb-2">Report for {attendanceRecord.date} - Class {attendanceRecord.class}</h3>
          <table className="min-w-full bg-white">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Roll No</th>
                <th className="py-2 px-4 border-b">Status</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecord.records.map((record, index) => (
                <tr key={index}>
                  <td className="py-2 px-4 border-b">{record.rollNo}</td>
                  <td className="py-2 px-4 border-b">{record.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceReport;

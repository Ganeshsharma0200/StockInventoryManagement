import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiBase';

const StudentForm = () => {
  const [rollNo, setRollNo] = useState('');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [semester, setSemester] = useState('');
  const [photo, setPhoto] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('rollNo', rollNo);
    formData.append('name', name);
    formData.append('class', className);
    formData.append('semester', semester);
    formData.append('photo', photo);

    await axios.post(`${API_BASE_URL}/api/students/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    alert('Student Added');
  };

  return (
    <form onSubmit={onSubmit} className="p-4 max-w-md mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Add Student</h2>
      <div className="mb-4">
        <label className="block text-gray-700">Roll No</label>
        <input type="text" value={rollNo} onChange={(e) => setRollNo(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700">Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700">Class</label>
        <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700">Semester</label>
        <input type="number" value={semester} onChange={(e) => setSemester(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700">Photo</label>
        <input type="file" onChange={(e) => setPhoto(e.target.files[0])} className="w-full px-3 py-2 border rounded-lg" />
      </div>
      <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">Add Student</button>
    </form>
  );
};

export default StudentForm;

// Dashboard.js (Example)
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [students, setStudents] = useState([]);
  const [recentProblems, setRecentProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, problemsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/students'),
          axios.get('http://localhost:5000/api/problems')
        ]);
        
        setStudents(studentsRes.data);
        setRecentProblems(problemsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ display: 'flex', padding: '20px', gap: '20px' }}>
      {/* Names Table */}
      <div style={{ width: '300px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ 
                padding: '12px',
                backgroundColor: '#f8f9fa',
                borderBottom: '2px solid #dee2e6',
                textAlign: 'left'
              }}>Name</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.id}>
                <td style={{ 
                  padding: '12px',
                  borderBottom: '1px solid #dee2e6'
                }}>
                  {student.name}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recent Activity Table */}
      <div style={{ flex: 1 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '12px', backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6', textAlign: 'left' }}>Problem</th>
              <th style={{ padding: '12px', backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6', textAlign: 'left' }}>Platform</th>
              <th style={{ padding: '12px', backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6', textAlign: 'right' }}>Link</th>
            </tr>
          </thead>
          <tbody>
            {recentProblems.map(problem => (
              <tr key={problem.id || problem.url}>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                  {problem.title}
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                  {problem.platform}
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6', textAlign: 'right' }}>
                  <a href={problem.url} target="_blank" rel="noopener noreferrer" style={{ color: '#0066cc' }}>
                    Solve
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;

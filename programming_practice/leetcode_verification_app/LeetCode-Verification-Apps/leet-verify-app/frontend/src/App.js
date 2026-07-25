import React, { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernames: ['someuser1', 'someuser2'], // 🔁 Replace with your actual usernames
          problems: ['two-sum', 'valid-parentheses'] // 🔁 Replace with your assigned problems
        })
      });

      const json = await res.json();
      console.log(json);

      if (json && json.data) {
        setData(json.data);
      } else {
        setData({});
      }
    } catch (err) {
      console.error('Error fetching status:', err);
      setData({});
    }
    setLoading(false);
  };

  const getEmoji = (status) => {
    switch (status) {
      case 'success':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'not_submitted':
        return '❌';
      case 'error':
        return '❓';
      default:
        return '';
    }
  };

  const users = Object.keys(data);
  const allProblems = Array.from(new Set(
    users.flatMap(user => Object.keys(data[user] || {}))
  ));

  return (
    <div className="App">
      <h1>🧠 LeetCode Submission Matrix</h1>

      <button onClick={fetchStatus} disabled={loading}>
        {loading ? 'Checking...' : 'Check Submissions'}
      </button>

      <div style={{ marginTop: '20px' }}>
        {users.length === 0 ? (
          <p>No status data available</p>
        ) : (
          <table border="1" style={{ borderCollapse: 'collapse', margin: 'auto' }}>
            <thead>
              <tr>
                <th>User</th>
                {allProblems.map((title) => (
                  <th key={title}>{title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((username) => (
                <tr key={username}>
                  <td>{username}</td>
                  {allProblems.map((problem) => (
                    <td key={problem}>
                      {getEmoji(data[username][problem])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;

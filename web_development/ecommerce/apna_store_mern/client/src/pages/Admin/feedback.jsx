import React, { useEffect, useState } from 'react';

const Feedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const res = await fetch('/api/feedback');
        const data = await res.json();
        setFeedbackList(data);
      } catch (error) {
        console.error('Failed to fetch feedback:', error);
      }
    };

    fetchFeedback();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Customer Feedback</h2>
      <div className="space-y-4">
        {feedbackList.length === 0 && <p>No feedback found.</p>}
        {feedbackList.map((fb) => (
          <div key={fb._id} className="border border-gray-300 rounded p-4 shadow">
            <div className="flex justify-between">
              <h4 className="font-semibold text-lg">{fb.name}</h4>
              <span className="text-gray-500 text-sm">
                {new Date(fb.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-gray-700">{fb.message}</p>
            <p className="text-sm text-gray-500 mt-1">Email: {fb.email}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Feedback;

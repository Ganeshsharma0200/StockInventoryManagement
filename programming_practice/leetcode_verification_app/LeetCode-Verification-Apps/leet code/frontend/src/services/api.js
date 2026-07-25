import axios from 'axios';

const API_URL = 'http://localhost:5000/api'; // Update with your actual backend URL

// Fetch user task status from backend
export const fetchTaskStatus = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/verify/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching task status:', error);
    throw error;
  }
};

// Fetch all question links from backend (scraped data)
export const fetchAllQuestions = async () => {
  try {
    const response = await axios.get(`${API_URL}/scrape/questions`);
    return response.data;
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
};

export const fetchStudents = async () => {
  try {
    const response = await axios.get(`${API_URL}/students`);
    return response.data;
  } catch (error) {
    console.error('Error fetching students:', error);
    throw error;
  }
};

export const fetchProblems = async () => {
  try {
    const response = await axios.get(`${API_URL}/problems`);
    return response.data;
  } catch (error) {
    console.error('Error fetching problems:', error);
    throw error;
  }
};

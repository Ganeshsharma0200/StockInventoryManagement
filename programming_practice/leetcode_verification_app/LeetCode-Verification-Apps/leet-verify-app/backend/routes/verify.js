const express = require('express');
const router = express.Router();
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const saveStatus = require('../utils/saveStatus'); // ✅ Utility for saving status

// 🔁 Used by cron or admin
const verifySubmissionsForAllUsers = async () => {
  const users = [
    {
      username: 'sumeet_saaho',
      problems: [
        { title: 'Two Sum', markedComplete: true },
      ],
    },
    {
      username: 'priyanshu_kumar',
      problems: [
        { title: 'Two Sum', markedComplete: false },
        { title: 'Valid Parentheses', markedComplete: true },
      ],
    },
  ];

  const results = {};

  for (const { username, problems } of users) {
    results[username] = {};

    try {
      const graphqlQuery = {
        query: `
          query recentAcSubmissions($username: String!) {
            recentAcSubmissionList(username: $username, limit: 20) {
              title
              timestamp
            }
          }
        `,
        variables: { username },
      };

      const response = await axios.post('https://leetcode.com/graphql', graphqlQuery, {
        headers: { 'Content-Type': 'application/json' },
      });

      const submissions = response.data?.data?.recentAcSubmissionList || [];

      for (const { title, markedComplete } of problems) {
        const matched = submissions.some(
          (sub) => sub.title.toLowerCase() === title.toLowerCase()
        );

        if (matched) {
          results[username][title] = 'success';
        } else if (markedComplete) {
          results[username][title] = 'warning';
        } else {
          results[username][title] = 'not_submitted';
        }
      }

    } catch (error) {
      console.error(`Error checking ${username}:`, error.message);
      for (const { title } of problems) {
        results[username][title] = 'error';
      }
    }
  }

  saveStatus(results); // ✅ Save to backend/status.json
};

// 🔘 POST route to check user submissions (from frontend)
router.post('/', async (req, res) => {
  const { users } = req.body;

  if (!users || !Array.isArray(users)) {
    return res.status(400).json({ success: false, message: 'Invalid data format' });
  }

  const results = {};

  for (const { username, problems } of users) {
    results[username] = {};

    try {
      const graphqlQuery = {
        query: `
          query recentAcSubmissions($username: String!) {
            recentAcSubmissionList(username: $username, limit: 20) {
              title
              timestamp
            }
          }
        `,
        variables: { username },
      };

      const response = await axios.post('https://leetcode.com/graphql', graphqlQuery, {
        headers: { 'Content-Type': 'application/json' },
      });

      const submissions = response.data?.data?.recentAcSubmissionList || [];

      for (const { title, markedComplete } of problems) {
        const matched = submissions.some(
          (sub) => sub.title.toLowerCase() === title.toLowerCase()
        );

        if (matched) {
          results[username][title] = 'success';
        } else if (markedComplete) {
          results[username][title] = 'warning';
        } else {
          results[username][title] = 'not_submitted';
        }
      }

    } catch (error) {
      console.error(`Error checking ${username}:`, error.message);
      for (const { title } of problems) {
        results[username][title] = 'error';
      }
    }
  }

  return res.json({ success: true, data: results });
});

// 🔎 GET route for status.json
router.get('/status', (req, res) => {
  const filePath = path.join(__dirname, '..', 'status.json');
  if (fs.existsSync(filePath)) {
    const json = fs.readFileSync(filePath);
    res.json(JSON.parse(json));
  } else {
    res.status(404).json({ message: 'Status file not found' });
  }
});

module.exports = {
  verifySubmissionsForAllUsers,
  router
};

// backend/scraper/leetcodeAPI.js

const axios = require('axios');
const cheerio = require('cheerio');

// NOTE: LeetCode doesn't have official public API for user submissions
// We'll do basic scraping of recent submissions page (limited data)

async function getLeetcodeSubmissions(username) {
  try {
    const url = `https://leetcode.com/${username}/`; // Profile page
    const res = await axios.get(url);
    const $ = cheerio.load(res.data);

    const scripts = $('script');
    let submissions = [];

    scripts.each((i, el) => {
      const scriptText = $(el).html();
      if (scriptText.includes('profile')) {
        const matched = scriptText.match(/recentAcSubmissionList":(\[.*?\])/);
        if (matched && matched[1]) {
          const data = JSON.parse(matched[1]);
          submissions = data.map(item => ({
            title: item.title,
            url: `https://leetcode.com/problems/${item.titleSlug}/`,
            status: 'Accepted',
            submittedAt: new Date(item.timestamp * 1000)
          }));
        }
      }
    });

    return submissions;
  } catch (error) {
    console.error("LeetCode Fetch Error:", error.message);
    return [];
  }
}

module.exports = { getLeetcodeSubmissions };

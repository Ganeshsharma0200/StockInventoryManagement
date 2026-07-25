// backend/controllers/scrapeController.js

const { getLessonQuestions, getAllLessons } = require('../scraper/fetchWebsiteLinks');
const axios = require('axios');
const cheerio = require('cheerio');

exports.fetchAllQuestionLinks = async (req, res) => {
  try {
    const response = await axios.get('https://your-website.com'); // Replace with your website URL
    const $ = cheerio.load(response.data);
    const questions = [];

    // Adjust selectors based on your website's HTML structure
    $('a').each((_, element) => {
      const link = $(element).attr('href');
      const title = $(element).text();
      
      // Filter for specific question links
      if (link && (link.includes('leetcode.com/problems') || 
                  link.includes('practice.geeksforgeeks.org'))) {
        questions.push({
          title: title.trim(),
          url: link,
          platform: link.includes('leetcode') ? 'LeetCode' : 'GeeksForGeeks'
        });
      }
    });

    res.json({ questions });
  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
};

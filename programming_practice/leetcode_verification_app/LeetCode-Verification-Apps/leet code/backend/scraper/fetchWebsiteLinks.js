// backend/scraper/fetchWebsiteLinks.js

const axios = require('axios');
const cheerio = require('cheerio');

const fetchQuestionLinks = async () => {
  try {
    const url = 'https://thecodingtracker.com/courses/dsa-intermediate-level/lesson/check-if-all-the-integers-in-a-range-are-covered/';
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);
    
    const questions = [];
    
    // Find all links on the page
    $('a').each((_, element) => {
      const link = $(element).attr('href');
      const title = $(element).text().trim();
      
      // Filter for LeetCode or related platform links
      if (link && (
        link.includes('leetcode.com/problems') || 
        link.includes('geeksforgeeks.org/problems')
      )) {
        questions.push({
          title,
          url: link,
          platform: link.includes('leetcode') ? 'LeetCode' : 'GeeksForGeeks'
        });
      }
    });
    
    return questions;
  } catch (error) {
    console.error('Error scraping website:', error);
    return [];
  }
};

module.exports = { fetchQuestionLinks };

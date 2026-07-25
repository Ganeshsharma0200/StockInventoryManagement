// ====================================
// PORTFOLIO CONFIGURATION
// ====================================
// Update these with your actual usernames

const CONFIG = {
  // GitHub Configuration
  github: {
    username: 'gokukumar', // Replace with your GitHub username
    enabled: true
  },

  // HackerRank Configuration
  hackerrank: {
    username: 'gokukumar', // Replace with your HackerRank username
    enabled: true
  },

  // LeetCode Configuration
  leetcode: {
    username: 'gokukumar', // Replace with your LeetCode username
    enabled: true
  },

  // Supabase Configuration (for future use)
  supabase: {
    projectUrl: '', // Replace with your Supabase project URL
    anonKey: '', // Replace with your Supabase anon key
    enabled: false
  },

  // Portfolio Owner Info
  owner: {
    name: 'Goku Kumar',
    email: 'yourmail@gmail.com',
    phone: '+91-XXXXXXXXXX',
    location: 'India'
  },

  // Social Links
  social: {
    github: 'https://github.com/gokukumar',
    linkedin: 'https://linkedin.com/in/gokukumar',
    twitter: 'https://twitter.com/gokukumar',
    hackerrank: 'https://www.hackerrank.com/gokukumar',
    leetcode: 'https://leetcode.com/gokukumar'
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}

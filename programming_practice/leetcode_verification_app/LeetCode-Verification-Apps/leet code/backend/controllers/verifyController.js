// backend/controllers/verifyController.js

const Submission = require('../models/submission');
const Question = require('../models/Question');
const User = require('../models/user');
const { getLeetcodeSubmissions } = require('../scraper/leetcodeAPI');

exports.verifySubmission = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const questions = await Question.find({ assignedTo: userId });
    const submissions = [];

    // Fetch user submissions from platforms
    if (user.linkedProfiles.leetcode) {
      const leetcodeSubs = await getLeetcodeSubmissions(user.linkedProfiles.leetcode);
      submissions.push(...leetcodeSubs);
    }

    // Match questions with submissions
    const results = [];
    for (const question of questions) {
      const matched = submissions.find(sub => sub.url === question.url && sub.status === 'Accepted');

      results.push({
        question: question.title,
        url: question.url,
        status: matched ? 'Completed' : 'Incomplete'
      });

      // Optional: Save to DB
      if (matched) {
        await Submission.findOneAndUpdate(
          { user: userId, question: question._id },
          { status: 'Accepted', submittedAt: matched.submittedAt },
          { upsert: true, new: true }
        );
      }
    }

    return res.json(results);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong' });
  }
};

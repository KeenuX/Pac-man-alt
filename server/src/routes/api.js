import express from 'express';
import { addScore, getTopScores, createNewUser, getUserProfile } from '../db.js';

const router = express.Router();

function sanitizeUsername(username) {
  if (!username || typeof username !== 'string') return null;
  const sanitized = username.trim().substring(0, 20);
  return sanitized.length >= 2 ? sanitized : null;
}

function validateScore(score) {
  const num = Number(score);
  return Number.isInteger(num) && num >= 0 && num <= 10000000;
}

function validateLevel(level) {
  const num = Number(level);
  return Number.isInteger(num) && num >= 1 && num <= 100;
}

router.post('/scores', async (req, res) => {
  try {
    const { username, score, level } = req.body;

    const cleanUsername = sanitizeUsername(username);
    if (!cleanUsername) {
      return res.status(400).json({ error: 'Invalid username' });
    }

    if (!validateScore(score)) {
      return res.status(400).json({ error: 'Invalid score' });
    }

    if (!validateLevel(level)) {
      return res.status(400).json({ error: 'Invalid level' });
    }

    const newScore = await addScore({
      username: cleanUsername,
      score: Number(score),
      level: Number(level)
    });

    res.status(201).json({ message: 'Score submitted', score: newScore });
  } catch (error) {
    console.error('Error submitting score:', error);
    res.status(500).json({ error: 'Failed to submit score' });
  }
});

router.get('/scores', async (req, res) => {
  try {
    const scores = await getTopScores(10);
    res.json(scores);
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: 'Failed to fetch scores' });
  }
});

router.post('/users', async (req, res) => {
  try {
    const { username } = req.body;

    const cleanUsername = sanitizeUsername(username);
    if (!cleanUsername) {
      return res.status(400).json({ error: 'Invalid username' });
    }

    const { exists, user } = await createNewUser(cleanUsername);
    if (exists) {
      return res.status(409).json({ error: 'Username already exists', user });
    }

    res.status(201).json({ message: 'User created', user });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

router.get('/users/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const cleanUsername = sanitizeUsername(username);
    
    if (!cleanUsername) {
      return res.status(400).json({ error: 'Invalid username' });
    }

    const profile = await getUserProfile(cleanUsername);
    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;
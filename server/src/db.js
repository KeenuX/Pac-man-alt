import mongoose from 'mongoose';
import Score from './models/Score.js';
import User from './models/User.js';

// In-memory data store for fallback when external MongoDB is not connected
const memoryStore = {
  users: new Map(),
  scores: []
};

export function isMongoConnected() {
  return mongoose.connection && mongoose.connection.readyState === 1;
}

export async function addScore({ username, score, level }) {
  if (isMongoConnected()) {
    const newScore = new Score({ username, score, level });
    await newScore.save();

    const user = await User.findOne({ username });
    if (user) {
      if (score > user.bestScore) user.bestScore = score;
      user.gamesPlayed += 1;
      await user.save();
    }
    return newScore;
  }

  const doc = {
    _id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    username,
    score: Number(score),
    level: Number(level),
    timestamp: new Date().toISOString()
  };
  memoryStore.scores.push(doc);

  let user = memoryStore.users.get(username);
  if (user) {
    if (score > user.bestScore) user.bestScore = Number(score);
    user.gamesPlayed += 1;
  } else {
    user = {
      username,
      bestScore: Number(score),
      gamesPlayed: 1,
      createdAt: new Date().toISOString()
    };
    memoryStore.users.set(username, user);
  }

  return doc;
}

export async function getTopScores(limit = 10) {
  if (isMongoConnected()) {
    return await Score.find()
      .sort({ score: -1 })
      .limit(limit)
      .select('username score level timestamp')
      .lean();
  }

  return [...memoryStore.scores]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export async function createNewUser(username) {
  if (isMongoConnected()) {
    let user = await User.findOne({ username });
    if (user) {
      return { exists: true, user };
    }
    user = new User({ username });
    await user.save();
    return { exists: false, user };
  }

  if (memoryStore.users.has(username)) {
    return { exists: true, user: memoryStore.users.get(username) };
  }

  const newUser = {
    username,
    bestScore: 0,
    gamesPlayed: 0,
    createdAt: new Date().toISOString()
  };
  memoryStore.users.set(username, newUser);
  return { exists: false, user: newUser };
}

export async function getUserProfile(username) {
  if (isMongoConnected()) {
    const user = await User.findOne({ username }).lean();
    if (!user) return null;
    const bestScore = await Score.findOne({ username })
      .sort({ score: -1 })
      .select('score level timestamp')
      .lean();
    return { ...user, bestScore };
  }

  const user = memoryStore.users.get(username);
  if (!user) return null;

  const userScores = memoryStore.scores
    .filter(s => s.username === username)
    .sort((a, b) => b.score - a.score);

  const bestScore = userScores[0] || null;
  return { ...user, bestScore };
}

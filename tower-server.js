const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 9000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

const LEVELS_FILE = path.join(DATA_DIR, 'levels.json');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

function initDataFiles() {
  if (!fs.existsSync(LEVELS_FILE)) {
    const levels = {
      1: {
        name: "新手村",
        gridWidth: 16,
        gridHeight: 12,
        path: [
          {x: 0, y: 5}, {x: 1, y: 5}, {x: 2, y: 5}, {x: 3, y: 5}, {x: 4, y: 5},
          {x: 4, y: 4}, {x: 4, y: 3}, {x: 4, y: 2},
          {x: 5, y: 2}, {x: 6, y: 2}, {x: 7, y: 2}, {x: 8, y: 2},
          {x: 8, y: 3}, {x: 8, y: 4}, {x: 8, y: 5}, {x: 8, y: 6}, {x: 8, y: 7},
          {x: 9, y: 7}, {x: 10, y: 7}, {x: 11, y: 7},
          {x: 11, y: 6}, {x: 11, y: 5}, {x: 11, y: 4},
          {x: 12, y: 4}, {x: 13, y: 4}, {x: 14, y: 4}, {x: 15, y: 4}
        ],
        availableTowers: ['arrow', 'cannon', 'ice'],
        waves: [
          {enemies: [{type: 'basic', count: 5}], delay: 1200},
          {enemies: [{type: 'basic', count: 8}], delay: 1000},
          {enemies: [{type: 'basic', count: 5}, {type: 'fast', count: 3}], delay: 1000},
          {enemies: [{type: 'fast', count: 6}, {type: 'tank', count: 2}], delay: 800},
          {enemies: [{type: 'tank', count: 3}, {type: 'fast', count: 4}, {type: 'boss', count: 1}], delay: 1000}
        ],
        startGold: 150,
        baseHealth: 20
      },
      2: {
        name: "进阶挑战",
        gridWidth: 16,
        gridHeight: 12,
        path: [
          {x: 0, y: 2}, {x: 1, y: 2}, {x: 2, y: 2}, {x: 3, y: 2},
          {x: 3, y: 3}, {x: 3, y: 4}, {x: 3, y: 5}, {x: 3, y: 6}, {x: 3, y: 7}, {x: 3, y: 8}, {x: 3, y: 9},
          {x: 4, y: 9}, {x: 5, y: 9}, {x: 6, y: 9}, {x: 7, y: 9}, {x: 8, y: 9}, {x: 9, y: 9}, {x: 10, y: 9}, {x: 11, y: 9},
          {x: 11, y: 8}, {x: 11, y: 7}, {x: 11, y: 6}, {x: 11, y: 5}, {x: 11, y: 4}, {x: 11, y: 3}, {x: 11, y: 2},
          {x: 12, y: 2}, {x: 13, y: 2}, {x: 14, y: 2}, {x: 15, y: 2}
        ],
        availableTowers: ['arrow', 'cannon', 'ice'],
        waves: [
          {enemies: [{type: 'basic', count: 10}], delay: 1000},
          {enemies: [{type: 'fast', count: 12}], delay: 800},
          {enemies: [{type: 'tank', count: 5}, {type: 'basic', count: 5}], delay: 1000},
          {enemies: [{type: 'basic', count: 8}, {type: 'fast', count: 10}, {type: 'tank', count: 2}], delay: 600},
          {enemies: [{type: 'tank', count: 5}, {type: 'fast', count: 8}, {type: 'boss', count: 2}], delay: 800}
        ],
        startGold: 150,
        baseHealth: 20
      }
    };
    fs.writeFileSync(LEVELS_FILE, JSON.stringify(levels, null, 2));
  }

  if (!fs.existsSync(LEADERBOARD_FILE)) {
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify([], null, 2));
  }
}

initDataFiles();

app.get('/api/levels', (req, res) => {
  try {
    const levels = JSON.parse(fs.readFileSync(LEVELS_FILE, 'utf-8'));
    res.json(levels);
  } catch (err) {
    res.status(500).json({error: 'Failed to load levels'});
  }
});

app.get('/api/levels/:id', (req, res) => {
  try {
    const levels = JSON.parse(fs.readFileSync(LEVELS_FILE, 'utf-8'));
    const level = levels[req.params.id];
    if (level) {
      res.json(level);
    } else {
      res.status(404).json({error: 'Level not found'});
    }
  } catch (err) {
    res.status(500).json({error: 'Failed to load level'});
  }
});

app.get('/api/leaderboard', (req, res) => {
  try {
    const leaderboard = JSON.parse(fs.readFileSync(LEADERBOARD_FILE, 'utf-8'));
    const sorted = leaderboard.sort((a, b) => b.score - a.score);
    res.json(sorted);
  } catch (err) {
    res.status(500).json({error: 'Failed to load leaderboard'});
  }
});

app.post('/api/leaderboard', (req, res) => {
  try {
    const {level, player, score, wave} = req.body;
    if (!level || !player || score === undefined || wave === undefined) {
      return res.status(400).json({error: 'Missing required fields'});
    }
    
    const leaderboard = JSON.parse(fs.readFileSync(LEADERBOARD_FILE, 'utf-8'));
    const entry = {
      level,
      player,
      score,
      wave,
      timestamp: new Date().toISOString()
    };
    leaderboard.push(entry);
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(leaderboard, null, 2));
    res.json({success: true, entry});
  } catch (err) {
    res.status(500).json({error: 'Failed to save score'});
  }
});

app.listen(PORT, () => {
  console.log(`塔防游戏服务器运行在 http://localhost:${PORT}`);
  console.log(`请在浏览器中打开: http://localhost:${PORT}`);
});

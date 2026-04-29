const LEVEL_DATA = {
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

class TowerDefenseGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.cellSize = 50;
    
    this.gameState = 'menu';
    this.currentLevel = null;
    this.levelId = null;
    
    this.gold = 0;
    this.baseHealth = 0;
    this.score = 0;
    this.currentWave = 0;
    this.maxWaves = 5;
    
    this.towers = [];
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    
    this.selectedTowerType = null;
    this.isPaused = false;
    this.gameSpeed = 1;
    this.waveInProgress = false;
    this.waveCooldownTimer = 0;
    this.waveCooldownTotal = 3000;
    this.isWaveCooldown = false;
    
    this.towerTypes = {
      arrow: {
        name: '箭塔',
        cost: 50,
        damage: 20,
        range: 120,
        fireRate: 800,
        color: '#27ae60',
        bulletColor: '#2ecc71',
        bulletSpeed: 8,
        isSplash: false
      },
      cannon: {
        name: '炮塔',
        cost: 100,
        damage: 40,
        range: 100,
        fireRate: 1500,
        color: '#e74c3c',
        bulletColor: '#c0392b',
        bulletSpeed: 5,
        isSplash: true,
        splashRadius: 60
      },
      ice: {
        name: '冰塔',
        cost: 75,
        damage: 15,
        range: 110,
        fireRate: 1000,
        color: '#3498db',
        bulletColor: '#2980b9',
        bulletSpeed: 6,
        isSplash: false,
        slowEffect: 0.5,
        slowDuration: 2000
      }
    };
    
    this.enemyTypes = {
      basic: {
        name: '小兵',
        health: 100,
        speed: 1.0,
        reward: 10,
        color: '#e74c3c',
        size: 16,
        damage: 1
      },
      fast: {
        name: '疾风',
        health: 60,
        speed: 1.8,
        reward: 15,
        color: '#f39c12',
        size: 12,
        damage: 1
      },
      tank: {
        name: '重甲',
        health: 300,
        speed: 0.6,
        reward: 30,
        color: '#9b59b6',
        size: 22,
        damage: 1
      },
      boss: {
        name: 'Boss',
        health: 800,
        speed: 0.5,
        reward: 100,
        color: '#e91e63',
        size: 28,
        damage: 2
      }
    };
    
    this.lastTime = 0;
    this.init();
  }
  
  init() {
    this.setupCanvas();
    this.setupEventListeners();
    this.loadLeaderboard();
    this.gameLoop(0);
  }
  
  setupCanvas() {
    const container = this.canvas.parentElement;
    const containerStyle = window.getComputedStyle(container);
    const padding = parseFloat(containerStyle.paddingLeft) + parseFloat(containerStyle.paddingRight);
    
    const containerWidth = container.clientWidth - padding;
    const containerHeight = 600;
    
    this.canvas.width = Math.max(containerWidth, 800);
    this.canvas.height = containerHeight;
    
    this.cellSize = Math.floor(Math.min(this.canvas.width / 16, this.canvas.height / 12));
  }
  
  setupEventListeners() {
    document.querySelectorAll('.level-btn').forEach(btn => {
      btn.addEventListener('click', () => this.selectLevel(parseInt(btn.dataset.level)));
    });
    
    document.querySelectorAll('.tower-btn').forEach(btn => {
      btn.addEventListener('click', () => this.selectTower(btn.dataset.tower));
    });
    
    this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
    this.canvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
    
    window.addEventListener('resize', () => this.handleResize());
    
    document.getElementById('start-wave-btn').addEventListener('click', () => this.startWave());
    document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
    document.getElementById('speed-btn').addEventListener('click', () => this.toggleSpeed());
    
    document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
    document.getElementById('menu-btn').addEventListener('click', () => this.showMenu());
    
    document.getElementById('submit-score-btn').addEventListener('click', () => this.submitScore());
    document.getElementById('player-name').addEventListener('input', (e) => {
      const btn = document.getElementById('submit-score-btn');
      btn.disabled = e.target.value.trim().length === 0;
    });
  }
  
  handleResize() {
    this.setupCanvas();
  }
  
  selectLevel(levelId) {
    this.levelId = levelId;
    
    document.querySelectorAll('.level-btn').forEach(btn => {
      btn.classList.toggle('selected', parseInt(btn.dataset.level) === levelId);
    });
    
    this.currentLevel = JSON.parse(JSON.stringify(LEVEL_DATA[levelId]));
    
    if (!this.currentLevel) {
      console.error('Level not found:', levelId);
      return;
    }
    
    this.setupCanvas();
    this.resetGame();
    this.gameState = 'ready';
    this.updateUI();
  }
  
  selectTower(towerType) {
    const tower = this.towerTypes[towerType];
    if (this.gold < tower.cost) {
      return;
    }
    
    this.selectedTowerType = towerType;
    
    document.querySelectorAll('.tower-btn').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.tower === towerType);
    });
  }
  
  handleCanvasClick(e) {
    if (this.gameState !== 'ready' && this.gameState !== 'playing' && this.gameState !== 'waveCooldown') return;
    if (!this.selectedTowerType) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const gridX = Math.floor(x / this.cellSize);
    const gridY = Math.floor(y / this.cellSize);
    
    if (this.canBuildAt(gridX, gridY)) {
      this.buildTower(gridX, gridY, this.selectedTowerType);
    }
  }
  
  handleCanvasMouseMove(e) {
    if (this.gameState !== 'ready' && this.gameState !== 'playing' && this.gameState !== 'waveCooldown') return;
    
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    this.mouseX = (e.clientX - rect.left) * scaleX;
    this.mouseY = (e.clientY - rect.top) * scaleY;
  }
  
  canBuildAt(gridX, gridY) {
    if (!this.currentLevel) return false;
    
    if (gridX < 0 || gridX >= this.currentLevel.gridWidth ||
        gridY < 0 || gridY >= this.currentLevel.gridHeight) {
      return false;
    }
    
    for (const point of this.currentLevel.path) {
      if (point.x === gridX && point.y === gridY) {
        return false;
      }
    }
    
    for (const tower of this.towers) {
      if (tower.gridX === gridX && tower.gridY === gridY) {
        return false;
      }
    }
    
    const towerType = this.towerTypes[this.selectedTowerType];
    if (this.gold < towerType.cost) {
      return false;
    }
    
    return true;
  }
  
  buildTower(gridX, gridY, towerType) {
    const type = this.towerTypes[towerType];
    
    this.gold -= type.cost;
    
    const tower = {
      gridX,
      gridY,
      x: gridX * this.cellSize + this.cellSize / 2,
      y: gridY * this.cellSize + this.cellSize / 2,
      type: towerType,
      lastFireTime: 0,
      target: null,
      rotation: 0,
      ...type
    };
    
    this.towers.push(tower);
    this.createParticles(tower.x, tower.y, type.color, 10);
    this.updateUI();
  }
  
  startWave() {
    if (this.waveInProgress || this.currentWave >= this.maxWaves || this.isWaveCooldown) return;
    
    this.currentWave++;
    this.waveInProgress = true;
    this.gameState = 'playing';
    
    const wave = this.currentLevel.waves[this.currentWave - 1];
    this.spawnWaveEnemies(wave);
    
    this.updateUI();
  }
  
  spawnWaveEnemies(wave) {
    let totalDelay = 0;
    
    for (const enemyGroup of wave.enemies) {
      for (let i = 0; i < enemyGroup.count; i++) {
        setTimeout(() => {
          this.spawnEnemy(enemyGroup.type);
        }, totalDelay);
        totalDelay += wave.delay;
      }
    }
  }
  
  spawnEnemy(type) {
    const enemyType = this.enemyTypes[type];
    const path = this.currentLevel.path;
    const startPoint = path[0];
    const nextPoint = path.length > 1 ? path[1] : path[0];
    
    const spawnX = startPoint.x * this.cellSize + this.cellSize / 2;
    const spawnY = startPoint.y * this.cellSize + this.cellSize / 2;
    
    const enemy = {
      x: spawnX,
      y: spawnY,
      type,
      health: enemyType.health,
      maxHealth: enemyType.health,
      speed: enemyType.speed,
      baseSpeed: enemyType.speed,
      reward: enemyType.reward,
      color: enemyType.color,
      size: enemyType.size,
      damage: enemyType.damage || 1,
      pathIndex: 0,
      slowEndTime: 0
    };
    
    this.enemies.push(enemy);
  }
  
  update(deltaTime) {
    if (this.isPaused || this.gameState === 'menu' || this.gameState === 'gameover' || this.gameState === 'victory') {
      return;
    }
    
    if (deltaTime > 100 || deltaTime <= 0) {
      deltaTime = 16;
    }
    
    const dt = deltaTime * this.gameSpeed;
    
    if (this.isWaveCooldown) {
      this.waveCooldownTimer -= dt;
      if (this.waveCooldownTimer <= 0) {
        this.isWaveCooldown = false;
        this.waveCooldownTimer = 0;
        this.updateUI();
      }
    }
    
    this.updateEnemies(dt);
    this.updateTowers(dt);
    this.updateBullets(dt);
    this.updateParticles(dt);
    
    if (this.waveInProgress && this.enemies.length === 0) {
      this.waveInProgress = false;
      this.score += this.currentWave * 100;
      
      if (this.currentWave >= this.maxWaves) {
        this.gameState = 'victory';
        this.showGameOver(true);
      } else {
        this.isWaveCooldown = true;
        this.waveCooldownTimer = this.waveCooldownTotal;
        this.gameState = 'waveCooldown';
      }
      
      this.updateUI();
    }
    
    if (this.baseHealth <= 0 && this.gameState !== 'gameover') {
      this.gameState = 'gameover';
      this.showGameOver(false);
    }
  }
  
  updateEnemies(dt) {
    const path = this.currentLevel.path;
    
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      
      let currentSpeed = enemy.baseSpeed;
      if (Date.now() < enemy.slowEndTime) {
        currentSpeed = enemy.baseSpeed * 0.5;
      }
      
      if (enemy.pathIndex < path.length - 1) {
        const nextPointIndex = enemy.pathIndex + 1;
        const targetPoint = path[nextPointIndex];
        const targetX = targetPoint.x * this.cellSize + this.cellSize / 2;
        const targetY = targetPoint.y * this.cellSize + this.cellSize / 2;
        
        const dx = targetX - enemy.x;
        const dy = targetY - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const moveSpeed = currentSpeed * dt * 0.05;
        
        if (dist < moveSpeed + 1) {
          enemy.x = targetX;
          enemy.y = targetY;
          enemy.pathIndex = nextPointIndex;
        } else {
          enemy.x += (dx / dist) * moveSpeed;
          enemy.y += (dy / dist) * moveSpeed;
        }
      } else {
        this.baseHealth -= enemy.damage;
        this.enemies.splice(i, 1);
        this.updateUI();
        continue;
      }
      
      if (enemy.health <= 0) {
        this.gold += enemy.reward;
        this.score += enemy.reward * 2;
        this.createParticles(enemy.x, enemy.y, enemy.color, 15);
        this.enemies.splice(i, 1);
        this.updateUI();
      }
    }
  }
  
  updateTowers(dt) {
    const now = Date.now();
    
    for (const tower of this.towers) {
      let target = null;
      let minDist = Infinity;
      
      for (const enemy of this.enemies) {
        const dx = enemy.x - tower.x;
        const dy = enemy.y - tower.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist <= tower.range && dist < minDist) {
          minDist = dist;
          target = enemy;
        }
      }
      
      tower.target = target;
      
      if (target) {
        const targetAngle = Math.atan2(target.y - tower.y, target.x - tower.x);
        tower.rotation = targetAngle;
        
        if (now - tower.lastFireTime >= tower.fireRate) {
          this.fireTower(tower);
          tower.lastFireTime = now;
        }
      }
    }
  }
  
  fireTower(tower) {
    const bullet = {
      x: tower.x,
      y: tower.y,
      targetX: tower.target.x,
      targetY: tower.target.y,
      target: tower.target,
      speed: tower.bulletSpeed,
      damage: tower.damage,
      color: tower.bulletColor,
      isSplash: tower.isSplash,
      splashRadius: tower.splashRadius || 0,
      slowEffect: tower.slowEffect || 0,
      slowDuration: tower.slowDuration || 0,
      towerType: tower.type
    };
    
    this.bullets.push(bullet);
  }
  
  updateBullets(dt) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      let targetX, targetY;
      let currentTarget = null;
      
      if (bullet.target && this.enemies.includes(bullet.target)) {
        targetX = bullet.target.x;
        targetY = bullet.target.y;
        currentTarget = bullet.target;
      } else {
        targetX = bullet.targetX;
        targetY = bullet.targetY;
      }
      
      const dx = targetX - bullet.x;
      const dy = targetY - bullet.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      const bulletSpeed = bullet.speed * dt * 0.06;
      
      let hit = false;
      
      if (bullet.isSplash) {
        for (const enemy of this.enemies) {
          const enemyDx = enemy.x - bullet.x;
          const enemyDy = enemy.y - bullet.y;
          const enemyDist = Math.sqrt(enemyDx * enemyDx + enemyDy * enemyDy);
          
          if (enemyDist < bulletSpeed + 10) {
            hit = true;
            for (const e of this.enemies) {
              const eDx = e.x - bullet.x;
              const eDy = e.y - bullet.y;
              const eDist = Math.sqrt(eDx * eDx + eDy * eDy);
              
              if (eDist <= bullet.splashRadius) {
                e.health -= bullet.damage;
                this.createHitEffect(e.x, e.y, bullet.color);
              }
            }
            this.createParticles(bullet.x, bullet.y, bullet.color, 20);
            this.bullets.splice(i, 1);
            break;
          }
        }
      } else {
        if (currentTarget) {
          const enemyDx = currentTarget.x - bullet.x;
          const enemyDy = currentTarget.y - bullet.y;
          const enemyDist = Math.sqrt(enemyDx * enemyDx + enemyDy * enemyDy);
          
          if (enemyDist < bulletSpeed + currentTarget.size) {
            hit = true;
            currentTarget.health -= bullet.damage;
            
            if (bullet.slowEffect > 0) {
              currentTarget.slowEndTime = Date.now() + bullet.slowDuration;
            }
            
            this.createHitEffect(currentTarget.x, currentTarget.y, bullet.color);
            this.bullets.splice(i, 1);
            continue;
          }
        } else {
          for (const enemy of this.enemies) {
            const enemyDx = enemy.x - bullet.x;
            const enemyDy = enemy.y - bullet.y;
            const enemyDist = Math.sqrt(enemyDx * enemyDx + enemyDy * enemyDy);
            
            if (enemyDist < bulletSpeed + enemy.size) {
              hit = true;
              enemy.health -= bullet.damage;
              
              if (bullet.slowEffect > 0) {
                enemy.slowEndTime = Date.now() + bullet.slowDuration;
              }
              
              this.createHitEffect(enemy.x, enemy.y, bullet.color);
              this.bullets.splice(i, 1);
              break;
            }
          }
        }
      }
      
      if (!hit) {
        if (dist < bulletSpeed + 1) {
          this.bullets.splice(i, 1);
        } else {
          bullet.x += (dx / dist) * bulletSpeed;
          bullet.y += (dy / dist) * bulletSpeed;
        }
      }
    }
  }
  
  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      
      particle.life -= dt;
      particle.x += particle.vx * dt * 0.1;
      particle.y += particle.vy * dt * 0.1;
      particle.alpha = particle.life / particle.maxLife;
      
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }
  
  createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 2 + Math.random() * 4,
        life: 500 + Math.random() * 500,
        maxLife: 1000,
        alpha: 1
      });
    }
  }
  
  createHitEffect(x, y, color) {
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 1;
      
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 1 + Math.random() * 2,
        life: 200 + Math.random() * 200,
        maxLife: 400,
        alpha: 1
      });
    }
  }
  
  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    if (this.currentLevel) {
      this.renderGrid();
      this.renderPath();
      this.renderTowers();
      this.renderEnemies();
      this.renderBullets();
      this.renderParticles();
      
      if (this.selectedTowerType && this.mouseX !== undefined) {
        this.renderTowerPreview();
      }
      
      if (this.isWaveCooldown) {
        this.renderWaveCooldown();
      }
    }
  }
  
  renderGrid() {
    this.ctx.fillStyle = 'rgba(20, 30, 50, 0.95)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.ctx.strokeStyle = 'rgba(128, 128, 128, 0.4)';
    this.ctx.lineWidth = 1;
    
    for (let x = 0; x <= this.currentLevel.gridWidth; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * this.cellSize, 0);
      this.ctx.lineTo(x * this.cellSize, this.canvas.height);
      this.ctx.stroke();
    }
    
    for (let y = 0; y <= this.currentLevel.gridHeight; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * this.cellSize);
      this.ctx.lineTo(this.canvas.width, y * this.cellSize);
      this.ctx.stroke();
    }
    
    for (let x = 0; x < this.currentLevel.gridWidth; x++) {
      for (let y = 0; y < this.currentLevel.gridHeight; y++) {
        const isPath = this.currentLevel.path.some(p => p.x === x && p.y === y);
        if (!isPath) {
          this.ctx.fillStyle = 'rgba(50, 80, 60, 0.2)';
          this.ctx.fillRect(
            x * this.cellSize + 1,
            y * this.cellSize + 1,
            this.cellSize - 2,
            this.cellSize - 2
          );
        }
      }
    }
  }
  
  renderPath() {
    const path = this.currentLevel.path;
    
    this.ctx.fillStyle = 'rgba(100, 80, 60, 0.6)';
    for (const point of path) {
      this.ctx.fillRect(
        point.x * this.cellSize,
        point.y * this.cellSize,
        this.cellSize,
        this.cellSize
      );
    }
    
    this.ctx.strokeStyle = '#feca57';
    this.ctx.lineWidth = Math.max(4, this.cellSize / 8);
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.setLineDash([]);
    this.ctx.beginPath();
    
    for (let i = 0; i < path.length; i++) {
      const point = path[i];
      const x = point.x * this.cellSize + this.cellSize / 2;
      const y = point.y * this.cellSize + this.cellSize / 2;
      
      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    }
    this.ctx.stroke();
    
    this.ctx.strokeStyle = 'rgba(254, 202, 87, 0.3)';
    this.ctx.lineWidth = Math.max(8, this.cellSize / 4);
    this.ctx.stroke();
    
    const startPoint = path[0];
    const endPoint = path[path.length - 1];
    
    this.ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
    this.ctx.fillRect(
      startPoint.x * this.cellSize,
      startPoint.y * this.cellSize,
      this.cellSize,
      this.cellSize
    );
    
    this.ctx.fillStyle = '#2ecc71';
    this.ctx.fillRect(
      startPoint.x * this.cellSize + this.cellSize * 0.15,
      startPoint.y * this.cellSize + this.cellSize * 0.15,
      this.cellSize * 0.7,
      this.cellSize * 0.7
    );
    
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(
      startPoint.x * this.cellSize + this.cellSize * 0.15,
      startPoint.y * this.cellSize + this.cellSize * 0.15,
      this.cellSize * 0.7,
      this.cellSize * 0.7
    );
    
    this.ctx.fillStyle = '#fff';
    this.ctx.font = `bold ${Math.max(10, this.cellSize / 4)}px Microsoft YaHei, Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('起点', startPoint.x * this.cellSize + this.cellSize / 2, startPoint.y * this.cellSize + this.cellSize / 2);
    
    this.ctx.fillStyle = 'rgba(231, 76, 60, 0.3)';
    this.ctx.fillRect(
      endPoint.x * this.cellSize,
      endPoint.y * this.cellSize,
      this.cellSize,
      this.cellSize
    );
    
    this.ctx.fillStyle = '#e74c3c';
    this.ctx.fillRect(
      endPoint.x * this.cellSize + this.cellSize * 0.15,
      endPoint.y * this.cellSize + this.cellSize * 0.15,
      this.cellSize * 0.7,
      this.cellSize * 0.7
    );
    
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(
      endPoint.x * this.cellSize + this.cellSize * 0.15,
      endPoint.y * this.cellSize + this.cellSize * 0.15,
      this.cellSize * 0.7,
      this.cellSize * 0.7
    );
    
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('基地', endPoint.x * this.cellSize + this.cellSize / 2, endPoint.y * this.cellSize + this.cellSize / 2);
  }
  
  renderTowers() {
    for (const tower of this.towers) {
      this.ctx.save();
      this.ctx.translate(tower.x, tower.y);
      
      this.ctx.fillStyle = tower.color;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, Math.min(18, this.cellSize / 2.5), 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
      
      this.ctx.rotate(tower.rotation);
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      this.ctx.fillRect(8, -3, 20, 6);
      
      this.ctx.restore();
      
      if (tower.target) {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2);
        this.ctx.stroke();
      }
    }
  }
  
  renderEnemies() {
    for (const enemy of this.enemies) {
      this.ctx.save();
      this.ctx.translate(enemy.x, enemy.y);
      
      if (Date.now() < enemy.slowEndTime) {
        this.ctx.shadowColor = '#3498db';
        this.ctx.shadowBlur = 10;
      }
      
      this.ctx.fillStyle = enemy.color;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, Math.min(enemy.size, this.cellSize / 2.5), 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.shadowBlur = 0;
      
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      this.ctx.restore();
      
      const healthBarWidth = Math.min(36, this.cellSize * 0.7);
      const healthBarHeight = 6;
      const healthPercent = enemy.health / enemy.maxHealth;
      const barY = enemy.y - enemy.size - 14;
      
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(
        enemy.x - healthBarWidth / 2 - 1,
        barY - 1,
        healthBarWidth + 2,
        healthBarHeight + 2
      );
      
      this.ctx.fillStyle = 'rgba(100, 100, 100, 0.9)';
      this.ctx.fillRect(
        enemy.x - healthBarWidth / 2,
        barY,
        healthBarWidth,
        healthBarHeight
      );
      
      const healthColor = healthPercent > 0.5 ? '#2ecc71' : healthPercent > 0.25 ? '#f39c12' : '#e74c3c';
      this.ctx.fillStyle = healthColor;
      this.ctx.fillRect(
        enemy.x - healthBarWidth / 2,
        barY,
        healthBarWidth * healthPercent,
        healthBarHeight
      );
      
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(
        enemy.x - healthBarWidth / 2,
        barY,
        healthBarWidth,
        healthBarHeight
      );
    }
  }
  
  renderBullets() {
    for (const bullet of this.bullets) {
      this.ctx.fillStyle = bullet.color;
      this.ctx.beginPath();
      
      if (bullet.isSplash) {
        this.ctx.arc(bullet.x, bullet.y, 6, 0, Math.PI * 2);
      } else if (bullet.slowEffect > 0) {
        this.ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
      } else {
        this.ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
      }
      
      this.ctx.fill();
      
      this.ctx.shadowColor = bullet.color;
      this.ctx.shadowBlur = 8;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }
  }
  
  renderParticles() {
    for (const particle of this.particles) {
      this.ctx.globalAlpha = particle.alpha;
      this.ctx.fillStyle = particle.color;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }
  
  renderTowerPreview() {
    const gridX = Math.floor(this.mouseX / this.cellSize);
    const gridY = Math.floor(this.mouseY / this.cellSize);
    
    if (gridX < 0 || gridX >= this.currentLevel.gridWidth ||
        gridY < 0 || gridY >= this.currentLevel.gridHeight) {
      return;
    }
    
    const towerType = this.towerTypes[this.selectedTowerType];
    const canBuild = this.canBuildAt(gridX, gridY);
    
    const centerX = gridX * this.cellSize + this.cellSize / 2;
    const centerY = gridY * this.cellSize + this.cellSize / 2;
    
    this.ctx.strokeStyle = canBuild ? 'rgba(46, 204, 113, 0.5)' : 'rgba(231, 76, 60, 0.5)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, towerType.range, 0, Math.PI * 2);
    this.ctx.stroke();
    
    this.ctx.globalAlpha = 0.6;
    this.ctx.fillStyle = canBuild ? towerType.color : '#e74c3c';
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, Math.min(18, this.cellSize / 2.5), 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }
  
  renderWaveCooldown() {
    const remainingSeconds = Math.ceil(this.waveCooldownTimer / 1000);
    
    this.ctx.save();
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    this.ctx.fillRect(0, this.canvas.height - 80, this.canvas.width, 80);
    
    this.ctx.fillStyle = '#feca57';
    this.ctx.font = 'bold 24px Microsoft YaHei, Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(`下一波倒计时: ${remainingSeconds} 秒`, this.canvas.width / 2, this.canvas.height - 40);
    
    const progressWidth = Math.min(300, this.canvas.width / 2);
    const progressHeight = 8;
    const progressX = (this.canvas.width - progressWidth) / 2;
    const progressY = this.canvas.height - 25;
    
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.fillRect(progressX, progressY, progressWidth, progressHeight);
    
    const progress = 1 - (this.waveCooldownTimer / this.waveCooldownTotal);
    this.ctx.fillStyle = '#48dbfb';
    this.ctx.fillRect(progressX, progressY, progressWidth * progress, progressHeight);
    
    this.ctx.restore();
  }
  
  togglePause() {
    this.isPaused = !this.isPaused;
    document.getElementById('pause-btn').textContent = this.isPaused ? '继续' : '暂停';
  }
  
  toggleSpeed() {
    if (this.gameSpeed === 1) {
      this.gameSpeed = 2;
    } else if (this.gameSpeed === 2) {
      this.gameSpeed = 3;
    } else {
      this.gameSpeed = 1;
    }
    document.getElementById('speed-btn').textContent = `${this.gameSpeed}x 速度`;
  }
  
  showGameOver(isVictory) {
    const overlay = document.getElementById('game-overlay');
    const title = document.getElementById('overlay-title');
    const message = document.getElementById('overlay-message');
    
    overlay.classList.remove('hidden');
    
    if (isVictory) {
      title.textContent = '胜利！';
      title.style.color = '#2ecc71';
      message.innerHTML = `恭喜通关！<br>最终得分: <span style="color: #feca57; font-size: 1.5em;">${this.score}</span><br>到达波次: <span style="color: #48dbfb;">第 ${this.currentWave} 波</span>`;
    } else {
      title.textContent = '游戏结束';
      title.style.color = '#e74c3c';
      message.innerHTML = `基地被摧毁！<br>最终得分: <span style="color: #feca57; font-size: 1.5em;">${this.score}</span><br>到达波次: <span style="color: #48dbfb;">第 ${this.currentWave} 波</span>`;
    }
    
    document.getElementById('submit-score-btn').disabled = false;
  }
  
  restartGame() {
    document.getElementById('game-overlay').classList.add('hidden');
    this.softResetGame();
    this.gameState = 'ready';
    this.updateUI();
  }
  
  softResetGame() {
    this.gold = this.currentLevel.startGold;
    this.baseHealth = this.currentLevel.baseHealth;
    this.score = 0;
    this.currentWave = 0;
    this.maxWaves = this.currentLevel.waves.length;
    
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    
    this.selectedTowerType = null;
    this.isPaused = false;
    this.gameSpeed = 1;
    this.waveInProgress = false;
    this.isWaveCooldown = false;
    this.waveCooldownTimer = 0;
    
    document.querySelectorAll('.tower-btn').forEach(btn => {
      btn.classList.remove('selected');
    });
    
    document.getElementById('pause-btn').textContent = '暂停';
    document.getElementById('speed-btn').textContent = '1x 速度';
  }
  
  showMenu() {
    document.getElementById('game-overlay').classList.add('hidden');
    this.gameState = 'menu';
    this.currentLevel = null;
    this.levelId = null;
    
    document.querySelectorAll('.level-btn').forEach(btn => {
      btn.classList.remove('selected');
    });
    
    this.updateUI();
  }
  
  resetGame() {
    this.gold = this.currentLevel.startGold;
    this.baseHealth = this.currentLevel.baseHealth;
    this.score = 0;
    this.currentWave = 0;
    this.maxWaves = this.currentLevel.waves.length;
    
    this.towers = [];
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    
    this.selectedTowerType = null;
    this.isPaused = false;
    this.gameSpeed = 1;
    this.waveInProgress = false;
    this.isWaveCooldown = false;
    this.waveCooldownTimer = 0;
    
    document.querySelectorAll('.tower-btn').forEach(btn => {
      btn.classList.remove('selected');
    });
    
    document.getElementById('pause-btn').textContent = '暂停';
    document.getElementById('speed-btn').textContent = '1x 速度';
  }
  
  updateUI() {
    document.getElementById('level-name').textContent = this.currentLevel ? this.currentLevel.name : '选择关卡';
    document.getElementById('current-wave').textContent = `${this.currentWave}/${this.maxWaves}`;
    document.getElementById('gold').textContent = this.gold;
    document.getElementById('base-health').textContent = this.baseHealth;
    document.getElementById('score').textContent = this.score;
    
    document.querySelectorAll('.tower-btn').forEach(btn => {
      const towerType = this.towerTypes[btn.dataset.tower];
      btn.disabled = this.gold < towerType.cost;
    });
    
    const startWaveBtn = document.getElementById('start-wave-btn');
    startWaveBtn.disabled = this.waveInProgress || 
                            this.currentWave >= this.maxWaves || 
                            !this.currentLevel ||
                            this.isWaveCooldown;
    
    if (this.currentWave >= this.maxWaves) {
      startWaveBtn.textContent = '已通关';
    } else if (this.waveInProgress) {
      startWaveBtn.textContent = '波次进行中';
    } else if (this.isWaveCooldown) {
      startWaveBtn.textContent = '等待下一波';
    } else {
      startWaveBtn.textContent = '开始波次';
    }
  }
  
  async loadLeaderboard() {
    try {
      const response = await fetch('/api/leaderboard');
      const leaderboard = await response.json();
      this.renderLeaderboard(leaderboard);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
      this.renderLeaderboard([]);
    }
  }
  
  renderLeaderboard(leaderboard) {
    const container = document.getElementById('leaderboard');
    
    if (leaderboard.length === 0) {
      container.innerHTML = '<div class="leaderboard-empty">暂无排行榜数据</div>';
      return;
    }
    
    let html = '';
    leaderboard.slice(0, 10).forEach((entry, index) => {
      const rankClass = index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : 'other';
      html += `
        <div class="leaderboard-item">
          <div class="leaderboard-rank ${rankClass}">${index + 1}</div>
          <div class="leaderboard-player">${entry.player}</div>
          <div class="leaderboard-score">${entry.score}</div>
          <div class="leaderboard-wave">第${entry.wave}波</div>
        </div>
      `;
    });
    
    container.innerHTML = html;
  }
  
  async submitScore() {
    const playerName = document.getElementById('player-name').value.trim();
    
    if (!playerName || !this.score || !this.levelId) {
      return;
    }
    
    try {
      const response = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          level: this.levelId,
          player: playerName,
          score: this.score,
          wave: this.currentWave
        })
      });
      
      if (response.ok) {
        document.getElementById('submit-score-btn').disabled = true;
        document.getElementById('player-name').value = '';
        this.loadLeaderboard();
      }
    } catch (error) {
      console.error('Failed to submit score:', error);
    }
  }
  
  gameLoop(timestamp) {
    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;
    
    this.update(deltaTime);
    this.render();
    
    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

window.addEventListener('load', () => {
  new TowerDefenseGame();
});

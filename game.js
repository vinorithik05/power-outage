(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const ui = {
    start: document.getElementById("start-screen"),
    level: document.getElementById("level-screen"),
    over: document.getElementById("game-over-screen"),
    upgrades: document.getElementById("upgrade-options"),
    healthFill: document.getElementById("health-fill"),
    healthValue: document.getElementById("health-value"),
    xpFill: document.getElementById("xp-fill"),
    levelValue: document.getElementById("level-value"),
    timer: document.getElementById("timer"),
    sideTime: document.getElementById("side-time"),
    enemyCount: document.getElementById("enemy-count"),
    lightCount: document.getElementById("light-count"),
    killCount: document.getElementById("kill-count"),
    night: document.getElementById("night-count"),
    weaponLevel: document.getElementById("weapon-level"),
    speedLevel: document.getElementById("speed-level"),
    finalTime: document.getElementById("final-time"),
    finalLevel: document.getElementById("final-level")
  };

  const keys = new Set();
  const palette = {
    grass: "#172522",
    grid: "rgba(160, 186, 152, .045)",
    gold: "#f0bf68",
    player: "#e7c780",
    enemy: "#c66f67",
    xp: "#a9d8bd"
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let state = "title";
  let lastFrame = 0;
  let elapsed = 0;
  let spawnClock = 0;
  let shotClock = 0;
  let damageFlash = 0;
  let player;
  let enemies = [];
  let projectiles = [];
  let pickups = [];
  let particles = [];
  let kills = 0;
  let gathered = 0;
  let audioOn = false;
  let audioContext;

  const upgrades = [
    { id: "power", icon: "⌁", name: "Keen Arrows", detail: "Deal more damage with every shot.", apply: () => { player.damage += 7; player.weaponLevel += 1; } },
    { id: "speed", icon: "➶", name: "Quickstep", detail: "Move faster and keep out of reach.", apply: () => { player.speed += 28; player.speedLevel += 1; } },
    { id: "heart", icon: "♡", name: "Second Wind", detail: "Restore 35 health, up to your maximum.", apply: () => { player.health = Math.min(player.maxHealth, player.health + 35); } },
    { id: "rapid", icon: "⁘", name: "Rapid Volley", detail: "Fire arrows more frequently.", apply: () => { player.fireRate = Math.max(.24, player.fireRate * .77); } },
    { id: "vitality", icon: "✚", name: "Deep Reserves", detail: "Increase maximum health by 25.", apply: () => { player.maxHealth += 25; player.health += 25; } },
    { id: "reach", icon: "✧", name: "Gathering Light", detail: "Draw in light from farther away.", apply: () => { player.magnet += 45; } }
  ];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (player) {
      player.x = clamp(player.x, player.radius, width - player.radius);
      player.y = clamp(player.y, player.radius, height - player.radius);
    }
    draw();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function resetGame() {
    elapsed = 0;
    spawnClock = 0;
    shotClock = 0;
    damageFlash = 0;
    kills = 0;
    gathered = 0;
    enemies = [];
    projectiles = [];
    pickups = [];
    particles = [];
    player = {
      x: width / 2,
      y: height / 2,
      radius: 11,
      speed: 178,
      speedLevel: 1,
      health: 100,
      maxHealth: 100,
      xp: 0,
      nextXp: 5,
      level: 1,
      damage: 24,
      weaponLevel: 1,
      fireRate: .72,
      magnet: 78,
      invulnerable: 0
    };
    updateHud();
  }

  function startGame() {
    resetGame();
    state = "playing";
    hideOverlays();
    lastFrame = performance.now();
    requestAnimationFrame(loop);
    if (audioOn) ensureAudio();
  }

  function hideOverlays() {
    ui.start.classList.add("hidden");
    ui.level.classList.add("hidden");
    ui.over.classList.add("hidden");
  }

  function updateHud() {
    if (!player) return;
    ui.healthFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
    ui.healthValue.textContent = `${Math.ceil(player.health)} / ${player.maxHealth}`;
    ui.xpFill.style.width = `${(player.xp / player.nextXp) * 100}%`;
    ui.levelValue.textContent = player.level;
    ui.timer.textContent = formatTime(elapsed);
    ui.sideTime.textContent = formatTime(elapsed);
    ui.enemyCount.textContent = enemies.length;
    ui.lightCount.textContent = gathered;
    ui.killCount.textContent = kills;
    ui.night.textContent = String(Math.floor(elapsed / 60) + 1).padStart(2, "0");
    ui.weaponLevel.textContent = player.weaponLevel;
    ui.speedLevel.textContent = player.speedLevel;
  }

  function loop(now) {
    if (state !== "playing") return;
    const dt = Math.min((now - lastFrame) / 1000, .04);
    lastFrame = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function update(dt) {
    elapsed += dt;
    spawnClock += dt;
    shotClock += dt;
    damageFlash = Math.max(0, damageFlash - dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);

    let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    const magnitude = Math.hypot(dx, dy) || 1;
    player.x = clamp(player.x + (dx / magnitude) * player.speed * dt, player.radius + 3, width - player.radius - 3);
    player.y = clamp(player.y + (dy / magnitude) * player.speed * dt, player.radius + 3, height - player.radius - 3);

    const spawnInterval = Math.max(.36, 1.38 - elapsed * .008);
    if (spawnClock >= spawnInterval) {
      spawnClock = 0;
      spawnEnemy();
      if (elapsed > 45 && Math.random() < .23) spawnEnemy();
    }

    if (shotClock >= player.fireRate && enemies.length) {
      const target = nearestEnemy();
      if (target) {
        shotClock = 0;
        projectiles.push({
          x: player.x, y: player.y,
          vx: (target.x - player.x) / target.distance * 425,
          vy: (target.y - player.y) / target.distance * 425,
          radius: 4, damage: player.damage, life: 1.6
        });
        playTone(620, .045, "triangle", .025);
      }
    }

    for (const enemy of enemies) {
      const ex = player.x - enemy.x;
      const ey = player.y - enemy.y;
      const distance = Math.hypot(ex, ey) || 1;
      enemy.x += (ex / distance) * enemy.speed * dt;
      enemy.y += (ey / distance) * enemy.speed * dt;
      enemy.wobble += dt * 5;
      if (distance < enemy.radius + player.radius && player.invulnerable <= 0) {
        player.health -= enemy.damage;
        player.invulnerable = .72;
        damageFlash = .18;
        playTone(145, .12, "sawtooth", .04);
        if (player.health <= 0) {
          player.health = 0;
          endGame();
          return;
        }
      }
    }

    for (const shot of projectiles) {
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.life -= dt;
      for (const enemy of enemies) {
        if (enemy.dead) continue;
        if (Math.hypot(enemy.x - shot.x, enemy.y - shot.y) < enemy.radius + shot.radius) {
          enemy.health -= shot.damage;
          shot.life = 0;
          burst(shot.x, shot.y, palette.gold, 4);
          if (enemy.health <= 0) defeatEnemy(enemy);
          break;
        }
      }
    }
    projectiles = projectiles.filter(shot => shot.life > 0 && shot.x > -10 && shot.x < width + 10 && shot.y > -10 && shot.y < height + 10);
    enemies = enemies.filter(enemy => !enemy.dead);

    for (const pickup of pickups) {
      const dist = Math.hypot(player.x - pickup.x, player.y - pickup.y);
      if (dist < player.magnet && dist > 1) {
        pickup.x += (player.x - pickup.x) / dist * (150 + (player.magnet - dist) * 2) * dt;
        pickup.y += (player.y - pickup.y) / dist * (150 + (player.magnet - dist) * 2) * dt;
      }
      if (dist < player.radius + pickup.radius + 4) {
        pickup.collected = true;
        gathered++;
        player.xp += pickup.value;
        burst(pickup.x, pickup.y, palette.xp, 7);
        playTone(790, .08, "sine", .035);
        checkLevelUp();
      }
    }
    pickups = pickups.filter(pickup => !pickup.collected);

    for (const particle of particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.max(0, 1 - dt * 3);
      particle.vy *= Math.max(0, 1 - dt * 3);
      particle.life -= dt;
    }
    particles = particles.filter(particle => particle.life > 0);
    updateHud();
  }

  function spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    const pad = 20;
    let x = Math.random() * width;
    let y = Math.random() * height;
    if (side === 0) y = -pad;
    if (side === 1) x = width + pad;
    if (side === 2) y = height + pad;
    if (side === 3) x = -pad;
    const brute = elapsed > 38 && Math.random() < .17;
    enemies.push({
      x, y,
      radius: brute ? 13 : 9,
      speed: (brute ? 31 : 43) + Math.min(elapsed * .17, 22),
      health: brute ? 64 : 34,
      maxHealth: brute ? 64 : 34,
      damage: brute ? 17 : 11,
      wobble: Math.random() * Math.PI * 2,
      dead: false,
      brute
    });
  }

  function nearestEnemy() {
    let result = null;
    let nearest = Infinity;
    for (const enemy of enemies) {
      const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (distance < nearest) {
        nearest = distance;
        result = { ...enemy, distance };
      }
    }
    return result;
  }

  function defeatEnemy(enemy) {
    enemy.dead = true;
    kills++;
    pickups.push({ x: enemy.x, y: enemy.y, radius: 5, value: 1, collected: false, phase: Math.random() * 6 });
    burst(enemy.x, enemy.y, enemy.brute ? "#df9c71" : palette.enemy, 10);
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 85;
      particles.push({
        x, y, color, radius: 1 + Math.random() * 2,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: .22 + Math.random() * .28, maxLife: .5
      });
    }
  }

  function checkLevelUp() {
    if (player.xp < player.nextXp) return;
    player.xp -= player.nextXp;
    player.level++;
    player.nextXp = Math.floor(player.nextXp * 1.42 + 2);
    state = "level";
    showUpgrades();
  }

  function showUpgrades() {
    const choices = [...upgrades].sort(() => Math.random() - .5).slice(0, 3);
    ui.upgrades.replaceChildren();
    for (const upgrade of choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "upgrade-option";
      button.innerHTML = `<span class="upgrade-symbol">${upgrade.icon}</span><b>${upgrade.name}</b><small>${upgrade.detail}</small>`;
      button.addEventListener("click", () => {
        upgrade.apply();
        ui.level.classList.add("hidden");
        state = "playing";
        lastFrame = performance.now();
        updateHud();
        requestAnimationFrame(loop);
      }, { once: true });
      ui.upgrades.append(button);
    }
    ui.level.classList.remove("hidden");
  }

  function endGame() {
    state = "over";
    ui.finalTime.textContent = formatTime(elapsed);
    ui.finalLevel.textContent = player.level;
    ui.over.classList.remove("hidden");
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = palette.grass;
    ctx.fillRect(0, 0, width, height);
    drawGround();
    for (const pickup of pickups) drawPickup(pickup);
    for (const enemy of enemies) drawEnemy(enemy);
    for (const shot of projectiles) drawProjectile(shot);
    for (const particle of particles) drawParticle(particle);
    if (player) drawPlayer();
    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(186, 59, 52, ${damageFlash * .28})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function drawGround() {
    const step = 44;
    const offsetX = player ? -((player.x * .09) % step) : 0;
    const offsetY = player ? -((player.y * .09) % step) : 0;
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = offsetX; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let y = offsetY; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const x = ((i * 127 + 41) % width);
      const y = ((i * 197 + 73) % height);
      ctx.fillStyle = "rgba(165, 181, 139, .11)";
      ctx.beginPath();
      ctx.ellipse(x, y, 2.2, 1.1, i, 0, Math.PI * 2);
      ctx.fill();
    }
    const glow = ctx.createRadialGradient(width * .5, height * .48, 20, width * .5, height * .48, Math.max(width, height) * .65);
    glow.addColorStop(0, "rgba(66, 94, 68, .10)");
    glow.addColorStop(1, "rgba(4, 9, 12, .34)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  function drawPlayer() {
    const blink = player.invulnerable > 0 && Math.floor(player.invulnerable * 16) % 2 === 0;
    if (blink) return;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = "rgba(0, 0, 0, .3)";
    ctx.beginPath(); ctx.ellipse(1, 10, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = "rgba(240,191,104,.52)";
    ctx.shadowBlur = 17;
    ctx.fillStyle = palette.player;
    ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f4e3b2";
    ctx.beginPath(); ctx.arc(-3, -4, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(116, 88, 52, .9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(5, -4); ctx.lineTo(13, -12); ctx.stroke();
    ctx.strokeStyle = "rgba(255, 242, 207, .8)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(9, -8); ctx.lineTo(14, -13); ctx.stroke();
    ctx.restore();
  }

  function drawEnemy(enemy) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y + Math.sin(enemy.wobble) * 1.4);
    ctx.fillStyle = "rgba(0, 0, 0, .28)";
    ctx.beginPath(); ctx.ellipse(1, enemy.radius * .7, enemy.radius * 1.1, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = enemy.brute ? "rgba(223,156,113,.35)" : "rgba(198,111,103,.35)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = enemy.brute ? "#a9795c" : palette.enemy;
    ctx.beginPath(); ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#272324";
    ctx.beginPath(); ctx.arc(-3, -1, 1.5, 0, Math.PI * 2); ctx.arc(3, -1, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e7a58b";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(0, 5); ctx.lineTo(2, 4); ctx.stroke();
    if (enemy.health < enemy.maxHealth) {
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.fillRect(-enemy.radius, -enemy.radius - 6, enemy.radius * 2, 2);
      ctx.fillStyle = "#e6a18b";
      ctx.fillRect(-enemy.radius, -enemy.radius - 6, enemy.radius * 2 * (enemy.health / enemy.maxHealth), 2);
    }
    ctx.restore();
  }

  function drawProjectile(shot) {
    ctx.save();
    ctx.shadowColor = palette.gold;
    ctx.shadowBlur = 11;
    ctx.fillStyle = "#ffe5a0";
    ctx.beginPath(); ctx.arc(shot.x, shot.y, shot.radius, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPickup(pickup) {
    const bob = Math.sin((elapsed + pickup.phase) * 4) * 2;
    ctx.save();
    ctx.translate(pickup.x, pickup.y + bob);
    ctx.shadowColor = palette.xp;
    ctx.shadowBlur = 13;
    ctx.fillStyle = palette.xp;
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-pickup.radius * .7, -pickup.radius * .7, pickup.radius * 1.4, pickup.radius * 1.4);
    ctx.restore();
  }

  function drawParticle(particle) {
    ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function ensureAudio() {
    if (!audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioContext = new AudioContext();
    }
    if (audioContext && audioContext.state === "suspended") audioContext.resume();
  }

  function playTone(frequency, duration, type, volume) {
    if (!audioOn) return;
    ensureAudio();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  document.getElementById("start-button").addEventListener("click", startGame);
  document.getElementById("restart-button").addEventListener("click", startGame);
  document.getElementById("sound-toggle").addEventListener("click", event => {
    audioOn = !audioOn;
    event.currentTarget.textContent = audioOn ? "♫" : "♪";
    event.currentTarget.style.color = audioOn ? "var(--gold)" : "";
    event.currentTarget.setAttribute("aria-label", audioOn ? "Mute sound" : "Enable sound");
    if (audioOn) ensureAudio();
  });
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    keys.add(key);
  });
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", resize);
  resize();
  resetGame();
  draw();
})();

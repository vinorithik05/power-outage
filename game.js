(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const ui = {
    start: document.getElementById("start-screen"),
    levelSelect: document.getElementById("level-select-screen"),
    levelOptions: document.getElementById("level-options"),
    settings: document.getElementById("settings-screen"),
    pause: document.getElementById("pause-screen"),
    level: document.getElementById("level-screen"),
    over: document.getElementById("game-over-screen"),
    victory: document.getElementById("victory-screen"),
    gameActions: document.getElementById("game-actions"),
    pauseButton: document.getElementById("pause-button"),
    soundToggle: document.getElementById("sound-toggle"),
    settingsSoundToggle: document.getElementById("settings-sound-toggle"),
    upgrades: document.getElementById("upgrade-options"),
    repairPrompt: document.getElementById("repair-prompt"),
    repairKey: document.querySelector(".repair-key"),
    repairTitle: document.getElementById("repair-title"),
    repairProgress: document.getElementById("repair-progress"),
    repairPercent: document.getElementById("repair-percent"),
    healthFill: document.getElementById("health-fill"),
    healthValue: document.getElementById("health-value"),
    xpFill: document.getElementById("xp-fill"),
    scoreValue: document.getElementById("score-value"),
    levelValue: document.getElementById("level-value"),
    generatorHudProgress: document.getElementById("generator-hud-progress"),
    generatorHudPercent: document.getElementById("generator-hud-percent"),
    generatorHudTarget: document.getElementById("generator-hud-target"),
    timer: document.getElementById("timer"),
    sideTime: document.getElementById("side-time"),
    enemyCount: document.getElementById("enemy-count"),
    lightCount: document.getElementById("light-count"),
    killCount: document.getElementById("kill-count"),
    night: document.getElementById("night-count"),
    weaponLevel: document.getElementById("weapon-level"),
    speedLevel: document.getElementById("speed-level"),
    finalTime: document.getElementById("final-time"),
    finalLevel: document.getElementById("final-level"),
    restartButtonLabel: document.getElementById("restart-button-label"),
    generatorCount: document.getElementById("generator-count"),
    generatorPips: [
      document.getElementById("generator-pip-1"),
      document.getElementById("generator-pip-2"),
      document.getElementById("generator-pip-3"),
      document.getElementById("generator-pip-4")
    ],
    exitStatus: document.getElementById("exit-status"),
    powerStatus: document.getElementById("power-status"),
    powerIndicator: document.getElementById("power-indicator"),
    victoryTime: document.getElementById("victory-time"),
    levelLabel: document.getElementById("level-label"),
    tutorialHeading: document.getElementById("tutorial-heading"),
    tutorialRepair: document.getElementById("tutorial-repair"),
    tutorialAvoid: document.getElementById("tutorial-avoid"),
    victoryEyebrow: document.getElementById("victory-eyebrow"),
    victoryHeading: document.getElementById("victory-heading"),
    victoryMessage: document.getElementById("victory-message"),
    victoryButtonLabel: document.getElementById("victory-button-label"),
    victoryFootnote: document.getElementById("victory-footnote")
  };

  const keys = new Set();
  const palette = {
    grass: "#151a1b",
    grid: "rgba(175, 188, 180, .055)",
    gold: "#efb84f",
    player: "#d8d0b6",
    enemy: "#a9504a",
    xp: "#78d8c0"
  };

  const LEVELS = [
    {
      number: 1,
      label: "TUTORIAL",
      generatorPositions: [[.18, .23], [.82, .23]],
      darknessDuration: 180,
      startingPower: 100,
      minimumPower: 28,
      repairPower: 18,
      enemySpeed: 24,
      enemySpeedRamp: .025,
      enemySpeedRampCap: 5,
      darknessSpeedBonus: 5,
      chaseBoost: .18,
      damageBoost: .12,
      spawnInterval: 2.1,
      minSpawnInterval: 1.35,
      darknessSpawnReduction: .32,
      extraSpawnChance: .015,
      darknessExtraSpawnChance: .12,
      maxEnemies: 18,
      enemyDamage: 7,
      stalkers: false,
      stalkerChance: .48,
      stalkerSpeed: 60,
      bruteAfter: 38,
      bruteChance: .17,
      bruteSpeed: 31,
      hazards: []
    },
    {
      number: 2,
      label: "SUBSTATION",
      generatorPositions: [[.18, .23], [.82, .23], [.50, .76]],
      darknessDuration: 95,
      startingPower: 68,
      minimumPower: 14,
      repairPower: 14,
      enemySpeed: 43,
      enemySpeedRamp: .07,
      enemySpeedRampCap: 12,
      darknessSpeedBonus: 14,
      chaseBoost: .42,
      damageBoost: .24,
      spawnInterval: 1.5,
      minSpawnInterval: .55,
      darknessSpawnReduction: .55,
      extraSpawnChance: .05,
      darknessExtraSpawnChance: .30,
      maxEnemies: 32,
      enemyDamage: 11,
      stalkers: true,
      stalkerChance: .52,
      stalkerSpeed: 64,
      bruteAfter: 35,
      bruteChance: .14,
      bruteSpeed: 32,
      hazards: [
        { x: .50, y: .35, driftX: .25, driftY: .025, speed: .62, phase: 0, radius: 34, damage: 12 },
        { x: .50, y: .66, driftX: .25, driftY: .025, speed: .62, phase: Math.PI, radius: 34, damage: 12 }
      ]
    },
    {
      number: 3,
      label: "HARD CHALLENGE",
      generatorPositions: [[.18, .23], [.82, .23], [.18, .76], [.82, .76]],
      darknessDuration: 78,
      startingPower: 52,
      minimumPower: 8,
      repairPower: 17,
      enemySpeed: 50,
      enemySpeedRamp: .09,
      enemySpeedRampCap: 15,
      darknessSpeedBonus: 18,
      chaseBoost: .65,
      damageBoost: .35,
      spawnInterval: 1.2,
      minSpawnInterval: .42,
      darknessSpawnReduction: .58,
      extraSpawnChance: .09,
      darknessExtraSpawnChance: .38,
      maxEnemies: 40,
      enemyDamage: 13,
      stalkers: true,
      stalkerChance: .7,
      stalkerSpeed: 75,
      bruteAfter: 26,
      bruteChance: .22,
      bruteSpeed: 38,
      hazards: [
        { x: .50, y: .29, driftX: .07, driftY: 0, speed: .82, phase: 0, radius: 30, damage: 14, electrical: true },
        { x: .78, y: .50, driftX: 0, driftY: .07, speed: .82, phase: Math.PI / 2, radius: 30, damage: 14, electrical: true },
        { x: .50, y: .75, driftX: .07, driftY: 0, speed: .82, phase: Math.PI, radius: 30, damage: 14, electrical: true },
        { x: .22, y: .50, driftX: 0, driftY: .07, speed: .82, phase: Math.PI * 1.5, radius: 30, damage: 14, electrical: true }
      ]
    }
  ];

  let mission = LEVELS[0];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let state = "title";
  let settingsReturnState = "title";
  let settingsReturnScreen = null;
  let lastFrame = 0;
  let elapsed = 0;
  let spawnClock = 0;
  let shotClock = 0;
  let damageFlash = 0;
  let player;
  let generators = [];
  let hazards = [];
  let repairTarget = -1;
  let exitUnlocked = false;
  let enemies = [];
  let projectiles = [];
  let pickups = [];
  let particles = [];
  let kills = 0;
  let gathered = 0;
  let score = 0;
  let lowPowerWarning = false;
  let audioOn = false;
  let audioContext;

  const upgrades = [
    { id: "power", icon: "⌁", name: "Hotter Coils", detail: "Increase the sidearm's arc damage.", apply: () => { player.damage += 7; player.weaponLevel += 1; } },
    { id: "speed", icon: "➶", name: "Insulated Boots", detail: "Move faster and keep out of reach.", apply: () => { player.speed += 28; player.speedLevel += 1; } },
    { id: "heart", icon: "♡", name: "Second Wind", detail: "Restore 35 health, up to your maximum.", apply: () => { player.health = Math.min(player.maxHealth, player.health + 35); } },
    { id: "rapid", icon: "⁘", name: "Fast Discharge", detail: "Cycle the sidearm faster.", apply: () => { player.fireRate = Math.max(.24, player.fireRate * .77); } },
    { id: "vitality", icon: "✚", name: "Reinforced Suit", detail: "Increase maximum integrity by 25.", apply: () => { player.maxHealth += 25; player.health += 25; } },
    { id: "reach", icon: "✧", name: "Cell Retriever", detail: "Pull salvage cells from farther away.", apply: () => { player.magnet += 45; } }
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

  function updateHazardPositions() {
    for (const hazard of hazards) {
      const phase = elapsed * hazard.speed + hazard.phase;
      hazard.currentX = width * (hazard.x + Math.sin(phase) * hazard.driftX);
      hazard.currentY = height * (hazard.y + Math.sin(phase * .8) * hazard.driftY);
    }
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function resetGame(levelNumber = 1) {
    mission = LEVELS[levelNumber - 1] || LEVELS[0];
    elapsed = 0;
    spawnClock = 0;
    shotClock = 0;
    damageFlash = 0;
    kills = 0;
    gathered = 0;
    score = 0;
    lowPowerWarning = false;
    generators = mission.generatorPositions.map(([x, y]) => ({
      x,
      y,
      repaired: false,
      progress: 0,
      sparkTimer: 0,
      repairSoundTimer: 0
    }));
    const arenaScale = clamp(width / 600, .68, 1.15);
    hazards = mission.hazards.map(hazard => ({
      ...hazard,
      radius: hazard.radius * arenaScale,
      currentX: 0,
      currentY: 0
    }));
    updateHazardPositions();
    repairTarget = -1;
    exitUnlocked = false;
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
    ui.repairPrompt.classList.add("hidden");
    ui.repairPrompt.classList.remove("exit-prompt");
    ui.repairProgress.style.width = "0";
    ui.repairPercent.textContent = "0%";
    updateHud();
  }

  function startGame(levelNumber = 1) {
    resetGame(levelNumber);
    state = "playing";
    hideOverlays();
    updateGameActions();
    lastFrame = performance.now();
    requestAnimationFrame(loop);
    if (audioOn) ensureAudio();
  }

  function showLevelSelect() {
    state = "title";
    hideOverlays();
    updateGameActions();
    renderLevelOptions();
    ui.levelSelect.classList.remove("hidden");
  }

  function renderLevelOptions() {
    const descriptions = [
      "2 generators · Slow hostiles · Tutorial",
      "3 generators · Moving arc fields · Substation",
      "4 generators · Electrical floor zones · Hard challenge"
    ];
    ui.levelOptions.replaceChildren();
    LEVELS.forEach((level, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "level-option";
      const number = document.createElement("span");
      number.className = "level-number";
      number.textContent = String(level.number).padStart(2, "0");
      const copy = document.createElement("span");
      copy.className = "level-copy";
      const title = document.createElement("b");
      title.textContent = level.label;
      const detail = document.createElement("small");
      detail.textContent = descriptions[index];
      copy.append(title, detail);
      const arrow = document.createElement("span");
      arrow.className = "level-arrow";
      arrow.textContent = "→";
      button.append(number, copy, arrow);
      button.addEventListener("click", () => startGame(level.number), { once: true });
      ui.levelOptions.append(button);
    });
  }

  function openSettings() {
    if (state === "settings") return;
    settingsReturnState = state;
    settingsReturnScreen = [ui.start, ui.levelSelect, ui.pause, ui.level, ui.over, ui.victory]
      .find(screen => !screen.classList.contains("hidden")) || null;
    if (state === "playing") keys.clear();
    state = "settings";
    hideOverlays();
    updateGameActions();
    updateSoundControls();
    ui.settings.classList.remove("hidden");
  }

  function closeSettings() {
    if (state !== "settings") return;
    ui.settings.classList.add("hidden");
    state = settingsReturnState;
    if (state === "playing") {
      hideOverlays();
      lastFrame = performance.now();
      updateGameActions();
      requestAnimationFrame(loop);
      return;
    }
    if (settingsReturnScreen) settingsReturnScreen.classList.remove("hidden");
    else ui.start.classList.remove("hidden");
    updateGameActions();
  }

  function updateGameActions() {
    const showActions = !["title", "settings"].includes(state);
    ui.gameActions.classList.toggle("hidden", !showActions);
    const canPause = state === "playing" || state === "paused";
    ui.pauseButton.classList.toggle("hidden", !canPause);
    const paused = state === "paused";
    ui.pauseButton.innerHTML = `<span aria-hidden="true">${paused ? "▶" : "Ⅱ"}</span><span class="nav-label">${paused ? "RESUME" : "PAUSE"}</span>`;
    ui.pauseButton.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
    ui.pauseButton.title = paused ? "Resume game" : "Pause game";
  }

  function togglePause() {
    if (state === "playing") {
      keys.clear();
      state = "paused";
      hideOverlays();
      ui.pause.classList.remove("hidden");
      updateGameActions();
    } else if (state === "paused") {
      resumeGame();
    }
  }

  function resumeGame() {
    if (state !== "paused") return;
    ui.pause.classList.add("hidden");
    state = "playing";
    keys.clear();
    updateGameActions();
    lastFrame = performance.now();
    requestAnimationFrame(loop);
  }

  function returnToMainMenu() {
    keys.clear();
    state = "title";
    resetGame(1);
    hideOverlays();
    ui.start.classList.remove("hidden");
    updateGameActions();
    draw();
  }

  function hideOverlays() {
    ui.start.classList.add("hidden");
    ui.levelSelect.classList.add("hidden");
    ui.settings.classList.add("hidden");
    ui.pause.classList.add("hidden");
    ui.level.classList.add("hidden");
    ui.over.classList.add("hidden");
    ui.victory.classList.add("hidden");
  }

  function updateHud() {
    if (!player) return;
    ui.healthFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
    ui.healthValue.textContent = `${Math.ceil(player.health)} / ${player.maxHealth}`;
    ui.xpFill.style.width = `${(player.xp / player.nextXp) * 100}%`;
    ui.scoreValue.textContent = String(score).padStart(6, "0");
    ui.levelValue.textContent = player.level;
    ui.timer.textContent = formatTime(elapsed);
    ui.sideTime.textContent = formatTime(elapsed);
    ui.enemyCount.textContent = enemies.length;
    ui.lightCount.textContent = gathered;
    ui.killCount.textContent = kills;
    ui.night.textContent = String(mission.number).padStart(2, "0");
    ui.weaponLevel.textContent = player.weaponLevel;
    ui.speedLevel.textContent = player.speedLevel;
    const repairedCount = generators.filter(generator => generator.repaired).length;
    ui.generatorCount.textContent = `${repairedCount} / ${generators.length}`;
    let hudRepairIndex = repairTarget;
    if (hudRepairIndex < 0) {
      hudRepairIndex = generators.findIndex(generator => !generator.repaired && generator.progress > 0);
    }
    if (hudRepairIndex >= 0) {
      const progress = generators[hudRepairIndex].progress;
      ui.generatorHudTarget.textContent = `GENERATOR ${hudRepairIndex + 1}`;
      ui.generatorHudPercent.textContent = `${Math.floor(progress * 100)}%`;
      ui.generatorHudProgress.style.width = `${progress * 100}%`;
    } else if (exitUnlocked) {
      ui.generatorHudTarget.textContent = "ALL GENERATORS ONLINE";
      ui.generatorHudPercent.textContent = "100%";
      ui.generatorHudProgress.style.width = "100%";
    } else {
      ui.generatorHudTarget.textContent = "APPROACH A GENERATOR";
      ui.generatorHudPercent.textContent = "--";
      ui.generatorHudProgress.style.width = "0";
    }
    ui.generatorPips.forEach((pip, index) => {
      pip.classList.toggle("online", Boolean(generators[index] && generators[index].repaired));
      pip.classList.toggle("hidden", index >= generators.length);
    });
    ui.exitStatus.textContent = exitUnlocked ? "EXIT OPEN" : "EXIT LOCKED";
    ui.exitStatus.classList.toggle("online", exitUnlocked);
    ui.levelLabel.textContent = `LEVEL ${String(mission.number).padStart(2, "0")} · ${mission.label}`;
    ui.tutorialHeading.textContent = `LEVEL ${String(mission.number).padStart(2, "0")} · FIELD GUIDE`;
    ui.tutorialRepair.textContent = `Hold E near each of the ${generators.length} generators until its bar fills.`;
    ui.tutorialAvoid.textContent = mission.number === 1
      ? "Keep clear of slow enemies; contact drains your suit integrity."
      : mission.number === 2
        ? "Avoid faster hostiles and moving arc fields; contact drains suit integrity."
        : "Avoid four sparking floor zones; electrical contact drains suit integrity while hostiles close in.";
    const powerOutput = getPowerOutput();
    ui.powerStatus.textContent = `AUXILIARY LIGHT: ${Math.round(powerOutput)}%`;
    ui.powerIndicator.classList.toggle("low-power", powerOutput < 40);
    if (powerOutput < 25 && !lowPowerWarning) {
      playTone(165, .32, "sine", .035);
      lowPowerWarning = true;
    } else if (powerOutput > 35) {
      lowPowerWarning = false;
    }
  }

  function getPowerOutput() {
    const outage = clamp(elapsed / mission.darknessDuration, 0, 1);
    const repairedCount = generators.filter(generator => generator.repaired).length;
    const failingPower = mission.startingPower - (mission.startingPower - mission.minimumPower) * outage;
    return clamp(failingPower + repairedCount * mission.repairPower, mission.minimumPower, 100);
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
    const solids = arenaSolids();
    moveEntity(player, (dx / magnitude) * player.speed * dt, (dy / magnitude) * player.speed * dt, solids);
    updateGeneratorRepairs(dt);
    updateHazardPositions();
    if (exitUnlocked && isAtExit()) {
      winGame();
      return;
    }

    const darkness = 1 - getPowerOutput() / 100;
    for (const hazard of hazards) {
      if (Math.hypot(player.x - hazard.currentX, player.y - hazard.currentY) < player.radius + hazard.radius && player.invulnerable <= 0) {
        player.health = Math.max(0, player.health - hazard.damage);
        player.invulnerable = .72;
        damageFlash = .2;
        playTone(190, .14, "sawtooth", .05);
        burst(player.x, player.y, "#e99552", 8);
        if (player.health === 0) {
          endGame();
          return;
        }
        break;
      }
    }

    const spawnInterval = Math.max(
      mission.minSpawnInterval,
      mission.spawnInterval - elapsed / (mission.darknessDuration * 3) - darkness * mission.darknessSpawnReduction
    );
    if (spawnClock >= spawnInterval) {
      spawnClock = 0;
      spawnEnemy();
      if (enemies.length < mission.maxEnemies && Math.random() < mission.extraSpawnChance + darkness * mission.darknessExtraSpawnChance) spawnEnemy();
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
      const aggression = 1 + darkness * mission.chaseBoost;
      moveEntity(enemy, (ex / distance) * enemy.speed * aggression * dt, (ey / distance) * enemy.speed * aggression * dt, solids);
      enemy.wobble += dt * 5;
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      const contactX = player.x - enemy.x;
      const contactY = player.y - enemy.y;
      const contactDistance = Math.hypot(contactX, contactY) || 1;
      if (contactDistance < enemy.radius + player.radius && player.invulnerable <= 0) {
        player.health -= enemy.damage * (1 + darkness * mission.damageBoost);
        player.invulnerable = .72;
        damageFlash = .18;
        playTone(145, .12, "sawtooth", .04);
        moveEntity(player, (contactX / contactDistance) * 14, (contactY / contactDistance) * 14, solids);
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
          enemy.hitFlash = .14;
          shot.life = 0;
          burst(shot.x, shot.y, palette.gold, 4);
          burst(enemy.x, enemy.y, enemy.stalker ? "#f08bdc" : "#ffd78a", 3);
          playTone(285, .055, "square", .022);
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
        score += 25;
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

  function generatorSites() {
    return generators.map(generator => ({
      ...generator,
      x: width * generator.x,
      y: height * generator.y
    }));
  }

  function updateGeneratorRepairs(dt) {
    let nearestIndex = -1;
    let nearestDistance = Infinity;
    const sites = generatorSites();

    if (!exitUnlocked) {
      sites.forEach((site, index) => {
        if (site.repaired) return;
        const distance = Math.hypot(player.x - site.x, player.y - site.y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
    }

    repairTarget = nearestDistance <= 82 ? nearestIndex : -1;
    generators.forEach((generator, index) => {
      if (generator.repaired) return;
      if (index !== repairTarget) generator.progress = Math.max(0, generator.progress - dt * .35);
    });

    if (repairTarget >= 0) {
      const generator = generators[repairTarget];
      const site = sites[repairTarget];
      ui.repairPrompt.classList.remove("hidden", "exit-prompt");
      ui.repairKey.textContent = "E";
      ui.repairTitle.textContent = keys.has("e")
        ? `REPAIRING GENERATOR ${repairTarget + 1}`
        : `HOLD E · GENERATOR ${repairTarget + 1}`;
      if (keys.has("e")) {
        generator.progress = Math.min(1, generator.progress + dt / 3);
        generator.sparkTimer += dt;
        generator.repairSoundTimer += dt;
        if (generator.sparkTimer >= .16) {
          generator.sparkTimer = 0;
          burst(site.x + (Math.random() - .5) * 28, site.y - 24, "#f5c769", 3);
        }
        if (generator.repairSoundTimer >= .48) {
          generator.repairSoundTimer = 0;
          playTone(510 + generator.progress * 180, .055, "square", .018);
        }
      } else {
        generator.progress = Math.max(0, generator.progress - dt * .35);
        generator.sparkTimer = 0;
        generator.repairSoundTimer = 0;
      }
      ui.repairProgress.style.width = `${generator.progress * 100}%`;
      ui.repairPercent.textContent = `${Math.floor(generator.progress * 100)}%`;
      if (generator.progress >= 1) {
        generator.repaired = true;
        score += 250;
        repairTarget = -1;
        burst(site.x, site.y - 20, "#91f3d0", 18);
        playTone(440, .22, "sine", .06);
        window.setTimeout(() => playTone(660, .35, "sine", .05), 130);
        exitUnlocked = generators.every(item => item.repaired);
      }
      return;
    }

    const exitX = width * .86;
    const exitY = height * .50;
    if (exitUnlocked && Math.hypot(player.x - exitX, player.y - exitY) < 82) {
      ui.repairPrompt.classList.remove("hidden");
      ui.repairPrompt.classList.add("exit-prompt");
      ui.repairKey.textContent = "↗";
      ui.repairTitle.textContent = "EXIT OPEN · STEP INSIDE";
      ui.repairProgress.style.width = "100%";
      ui.repairPercent.textContent = "READY";
    } else {
      ui.repairPrompt.classList.add("hidden");
      ui.repairPrompt.classList.remove("exit-prompt");
      ui.repairProgress.style.width = "0";
    }
  }

  function isAtExit() {
    const scale = clamp(width / 600, .68, 1.15);
    const dx = (player.x - width * .86) / (22 * scale);
    const dy = (player.y - height * .50) / (35 * scale);
    return dx * dx + dy * dy <= 1;
  }

  function spawnEnemy() {
    if (enemies.length >= mission.maxEnemies) return;
    const side = Math.floor(Math.random() * 4);
    const pad = 20;
    let x = Math.random() * width;
    let y = Math.random() * height;
    if (side === 0) y = 22 + pad;
    if (side === 1) x = width - 22 - pad;
    if (side === 2) y = height - 22 - pad;
    if (side === 3) x = 22 + pad;
    const darkness = 1 - getPowerOutput() / 100;
    const stalker = mission.stalkers && darkness > .12 && Math.random() < darkness * mission.stalkerChance;
    const brute = !stalker && mission.number > 1 && elapsed > mission.bruteAfter && Math.random() < mission.bruteChance;
    const radius = stalker ? 7 : brute ? 13 : 9;
    const speed = stalker
      ? mission.stalkerSpeed + Math.min(elapsed * .1, 16) + darkness * 28
      : (brute ? mission.bruteSpeed : mission.enemySpeed)
        + Math.min(elapsed * mission.enemySpeedRamp, mission.enemySpeedRampCap)
        + darkness * mission.darknessSpeedBonus;
    enemies.push({
      x, y,
      radius,
      speed,
      health: stalker ? 28 : brute ? 64 : 34,
      maxHealth: stalker ? 28 : brute ? 64 : 34,
      damage: stalker ? 8 : brute ? 18 : mission.enemyDamage,
      wobble: Math.random() * Math.PI * 2,
      hitFlash: 0,
      dead: false,
      brute,
      stalker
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
    score += 100;
    pickups.push({ x: enemy.x, y: enemy.y, radius: 5, value: 1, collected: false, phase: Math.random() * 6 });
    const color = enemy.stalker ? "#d875bc" : enemy.brute ? "#df9c71" : palette.enemy;
    burst(enemy.x, enemy.y, color, 10);
    playTone(enemy.stalker ? 760 : 350, .09, "triangle", .025);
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
    player.health = 0;
    playTone(110, .48, "sawtooth", .07);
    updateHud();
    ui.repairPrompt.classList.add("hidden");
    ui.finalTime.textContent = formatTime(elapsed);
    ui.finalLevel.textContent = player.level;
    ui.restartButtonLabel.textContent = `RETRY LEVEL ${String(mission.number).padStart(2, "0")}`;
    ui.over.classList.remove("hidden");
  }

  function winGame() {
    state = "victory";
    playTone(523, .2, "sine", .055);
    window.setTimeout(() => playTone(659, .24, "sine", .055), 110);
    window.setTimeout(() => playTone(784, .34, "sine", .06), 250);
    ui.victoryTime.textContent = formatTime(elapsed);
    if (mission.number < LEVELS.length) {
      const nextMission = LEVELS[mission.number];
      ui.victoryEyebrow.textContent = `LEVEL ${String(mission.number).padStart(2, "0")} COMPLETE`;
      ui.victoryHeading.innerHTML = `Next<br><em>level.</em>`;
      const briefing = nextMission.number === 2
        ? "Three generators, faster hostiles, and moving arc fields await."
        : "Four generators, relentless hostiles, and electrified floor zones await in the dark.";
      ui.victoryMessage.textContent = `${briefing} Level ${String(mission.number).padStart(2, "0")} cleared in `;
      ui.victoryButtonLabel.textContent = `ENTER LEVEL ${String(nextMission.number).padStart(2, "0")}`;
      ui.victoryFootnote.textContent = nextMission.label;
    } else {
      ui.victoryEyebrow.textContent = "CAMPAIGN COMPLETE · ALL SYSTEMS RESTORED";
      ui.victoryHeading.innerHTML = `Station<br><em>restored.</em>`;
      ui.victoryMessage.textContent = `You brought all ${generators.length} generators online and cleared the hard challenge in `;
      ui.victoryButtonLabel.textContent = "RESTART CAMPAIGN";
      ui.victoryFootnote.textContent = "START AGAIN FROM LEVEL 01";
    }
    ui.victory.classList.remove("hidden");
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = palette.grass;
    ctx.fillRect(0, 0, width, height);
    drawGround();
    drawHazards();
    drawStation();
    for (const pickup of pickups) drawPickup(pickup);
    for (const enemy of enemies) drawEnemy(enemy);
    for (const shot of projectiles) drawProjectile(shot);
    for (const particle of particles) drawParticle(particle);
    if (player) drawPlayer();
    drawPowerOutage();
    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(186, 59, 52, ${damageFlash * .28})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function drawPowerOutage() {
    if (!player) return;
    const darkness = 1 - getPowerOutput() / 100;
    if (darkness <= 0) return;

    const lightRadius = Math.min(width, height) * (.92 - darkness * .42);
    const flicker = elapsed > 5
      ? Math.max(0, Math.sin(elapsed * 1.7) + Math.sin(elapsed * 13) * .16) * darkness * .065
      : 0;
    const veil = ctx.createRadialGradient(player.x, player.y, 12, player.x, player.y, lightRadius);
    veil.addColorStop(0, `rgba(0, 0, 0, ${darkness * .035 + flicker})`);
    veil.addColorStop(.38, `rgba(0, 0, 0, ${darkness * .22 + flicker})`);
    veil.addColorStop(.72, `rgba(0, 0, 0, ${darkness * .58 + flicker})`);
    veil.addColorStop(1, `rgba(0, 0, 0, ${darkness * .88 + flicker})`);
    ctx.save();
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    for (const generator of generatorSites()) {
      if (!generator.repaired) continue;
      const radius = Math.min(width, height) * .24;
      const pulse = .8 + Math.sin(elapsed * 2.4 + generator.x) * .2;
      const glow = ctx.createRadialGradient(generator.x, generator.y, 2, generator.x, generator.y, radius);
      glow.addColorStop(0, `rgba(94, 224, 172, ${.2 * pulse})`);
      glow.addColorStop(.3, `rgba(75, 186, 152, ${.08 * pulse})`);
      glow.addColorStop(1, "rgba(45, 136, 117, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(generator.x - radius, generator.y - radius, radius * 2, radius * 2);
    }
    ctx.restore();
  }

  function drawHazards() {
    for (const hazard of hazards) {
      const pulse = .5 + Math.sin(elapsed * 6 + hazard.phase) * .5;
      const electrical = hazard.electrical;
      ctx.save();
      ctx.translate(hazard.currentX, hazard.currentY);
      ctx.fillStyle = electrical
        ? `rgba(35, 177, 217, ${.10 + pulse * .10})`
        : `rgba(204, 91, 48, ${.08 + pulse * .07})`;
      ctx.beginPath();
      ctx.arc(0, 0, hazard.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = electrical
        ? `rgba(101, 225, 255, ${.58 + pulse * .38})`
        : `rgba(243, 146, 75, ${.45 + pulse * .38})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -elapsed * 14;
      ctx.beginPath();
      ctx.arc(0, 0, hazard.radius - 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = electrical
        ? `rgba(207, 250, 255, ${.66 + pulse * .3})`
        : `rgba(247, 185, 107, ${.38 + pulse * .4})`;
      ctx.lineWidth = electrical ? 2 : 1.5;
      ctx.shadowColor = electrical ? "#59e5ff" : "transparent";
      ctx.shadowBlur = electrical ? 9 : 0;
      const sparkCount = electrical ? 7 : 4;
      for (let i = 0; i < sparkCount; i++) {
        const angle = elapsed * (electrical ? 2.2 : 1.3) + i * Math.PI * 2 / sparkCount + hazard.phase;
        const inner = hazard.radius * (electrical ? .12 : .28);
        const outer = hazard.radius * (.72 + pulse * .12);
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        if (electrical) {
          ctx.lineTo(Math.cos(angle + .16) * outer * .38, Math.sin(angle + .16) * outer * .38);
          ctx.lineTo(Math.cos(angle - .12) * outer * .68, Math.sin(angle - .12) * outer * .68);
          ctx.lineTo(Math.cos(angle + .08) * outer, Math.sin(angle + .08) * outer);
        } else {
          const middle = (inner + outer) * .5;
          ctx.lineTo(Math.cos(angle + .18) * middle, Math.sin(angle + .18) * middle);
          ctx.lineTo(Math.cos(angle - .12) * outer, Math.sin(angle - .12) * outer);
        }
        ctx.stroke();
      }

      ctx.fillStyle = electrical ? "#e4fcff" : "#f4b76c";
      ctx.shadowColor = electrical ? "#55e6ff" : "#e66f3d";
      ctx.shadowBlur = electrical ? 15 + pulse * 10 : 12 + pulse * 8;
      ctx.beginPath();
      ctx.arc(0, 0, 3 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawGround() {
    const step = 48;
    const offsetX = player ? -((player.x * .09) % step) : 0;
    const offsetY = player ? -((player.y * .09) % step) : 0;
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = offsetX; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let y = offsetY; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();
    for (let i = 0; i < 22; i++) {
      const x = ((i * 127 + 41) % width);
      const y = ((i * 197 + 73) % height);
      ctx.fillStyle = i % 3 === 0 ? "rgba(203, 169, 105, .12)" : "rgba(4, 8, 9, .18)";
      ctx.beginPath();
      ctx.ellipse(x, y, 3 + i % 4, 1 + i % 2, i, 0, Math.PI * 2);
      ctx.fill();
    }
    const ambient = ctx.createRadialGradient(width * .5, height * .5, 25, width * .5, height * .5, Math.max(width, height) * .72);
    ambient.addColorStop(0, "rgba(63, 81, 76, .13)");
    ambient.addColorStop(1, "rgba(2, 5, 7, .77)");
    ctx.fillStyle = ambient;
    ctx.fillRect(0, 0, width, height);

    if (player) {
      const lamp = ctx.createRadialGradient(player.x, player.y, 8, player.x, player.y, Math.min(width, height) * .48);
      lamp.addColorStop(0, "rgba(232, 183, 91, .12)");
      lamp.addColorStop(.35, "rgba(201, 145, 62, .045)");
      lamp.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function arenaSolids() {
    const scale = clamp(width / 600, .68, 1.15);
    const generatorSolids = generatorSites().map(generator => ({
      x: generator.x,
      y: generator.y,
      halfWidth: 42 * scale,
      halfHeight: 34 * scale
    }));
    return generatorSolids.concat([
      { x: width * .39, y: height * .48, halfWidth: 31 * scale, halfHeight: 18 * scale },
      { x: width * .61, y: height * .48, halfWidth: 31 * scale, halfHeight: 18 * scale },
      { x: width * .30, y: height * .67, halfWidth: 17 * scale, halfHeight: 28 * scale },
      { x: width * .70, y: height * .67, halfWidth: 17 * scale, halfHeight: 28 * scale }
    ]);
  }

  function circleHitsSolid(x, y, radius, solids) {
    return solids.some(solid => {
      const closestX = clamp(x, solid.x - solid.halfWidth, solid.x + solid.halfWidth);
      const closestY = clamp(y, solid.y - solid.halfHeight, solid.y + solid.halfHeight);
      return Math.hypot(x - closestX, y - closestY) < radius;
    });
  }

  function moveEntity(entity, dx, dy, solids) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / Math.max(1, entity.radius * .5)));
    const stepX = dx / steps;
    const stepY = dy / steps;
    const minX = 22 + entity.radius;
    const maxX = width - 22 - entity.radius;
    const minY = 22 + entity.radius;
    const maxY = height - 22 - entity.radius;

    for (let i = 0; i < steps; i++) {
      const nextX = clamp(entity.x + stepX, minX, maxX);
      if (!circleHitsSolid(nextX, entity.y, entity.radius, solids)) entity.x = nextX;
      const nextY = clamp(entity.y + stepY, minY, maxY);
      if (!circleHitsSolid(entity.x, nextY, entity.radius, solids)) entity.y = nextY;
    }
  }

  function drawStation() {
    const scale = clamp(width / 600, .68, 1.15);
    const angles = [-0.07, 0.06, -0.05, 0.04];
    generatorSites().forEach((generator, index) => {
      drawGenerator(generator.x, generator.y, scale, angles[index], generator, index);
    });

    ctx.save();
    const wall = 19;
    ctx.fillStyle = "#252c29";
    ctx.fillRect(0, 0, width, wall);
    ctx.fillRect(0, height - wall, width, wall);
    ctx.fillRect(0, wall, wall, height - wall * 2);
    ctx.fillRect(width - wall, wall, wall, height - wall * 2);
    ctx.strokeStyle = "rgba(161, 168, 146, .5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(wall, wall, width - wall * 2, height - wall * 2);
    ctx.strokeStyle = "rgba(198, 155, 78, .35)";
    ctx.lineWidth = 1;
    for (let x = 6; x < width; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 4);
      ctx.lineTo(x + 9, wall - 4);
      ctx.moveTo(x, height - wall + 4);
      ctx.lineTo(x + 9, height - 4);
      ctx.stroke();
    }
    for (let y = wall + 6; y < height - wall; y += 22) {
      ctx.beginPath();
      ctx.moveTo(4, y);
      ctx.lineTo(wall - 4, y + 9);
      ctx.moveTo(width - wall + 4, y);
      ctx.lineTo(width - 4, y + 9);
      ctx.stroke();
    }

    // Hazard-marked exit threshold in the east wall.
    const exitY = height * .5;
    ctx.fillStyle = "#101716";
    ctx.fillRect(width - wall - 2, exitY - 38, wall + 4, 76);
    ctx.strokeStyle = exitUnlocked ? "rgba(128, 196, 164, .9)" : "rgba(239, 184, 79, .78)";
    ctx.lineWidth = 2;
    ctx.strokeRect(width - 28, exitY - 31, 25, 62);
    ctx.fillStyle = exitUnlocked ? "rgba(128, 196, 164, .22)" : "rgba(239, 184, 79, .16)";
    ctx.fillRect(width - 25, exitY - 28, 19, 56);
    ctx.fillStyle = exitUnlocked ? "#80c4a4" : "#efb84f";
    ctx.font = "bold 8px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("EXIT", width - 15, exitY + 3);
    ctx.fillStyle = exitUnlocked ? "rgba(128, 196, 164, .8)" : "rgba(239, 184, 79, .55)";
    for (let stripe = -24; stripe < 28; stripe += 12) {
      ctx.beginPath();
      ctx.moveTo(width - 27, exitY + stripe);
      ctx.lineTo(width - 21, exitY + stripe + 6);
      ctx.stroke();
    }
    ctx.restore();

    const obstacles = [
      [width * .39, height * .48, 62 * scale, 36 * scale],
      [width * .61, height * .48, 62 * scale, 36 * scale],
      [width * .30, height * .67, 34 * scale, 56 * scale],
      [width * .70, height * .67, 34 * scale, 56 * scale]
    ];
    for (const [x, y, obstacleWidth, obstacleHeight] of obstacles) {
      drawObstacle(x, y, obstacleWidth, obstacleHeight);
    }

    drawFloorMark(width * .50, height * .13, "GENERATOR HALL");
    drawFloorMark(width * .50, height * .92, "MERIDIAN · UNIT 04");
    drawExitPad(width * .86, height * .50, scale, exitUnlocked);
  }

  function drawObstacle(x, y, obstacleWidth, obstacleHeight) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(0, 0, 0, .48)";
    ctx.fillRect(-obstacleWidth / 2 + 3, -obstacleHeight / 2 + 5, obstacleWidth, obstacleHeight);
    ctx.fillStyle = "#303735";
    ctx.fillRect(-obstacleWidth / 2, -obstacleHeight / 2, obstacleWidth, obstacleHeight);
    ctx.fillStyle = "#424945";
    ctx.fillRect(-obstacleWidth / 2 + 4, -obstacleHeight / 2 + 4, obstacleWidth - 8, obstacleHeight - 8);
    ctx.strokeStyle = "rgba(173, 165, 130, .45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-obstacleWidth / 2 + 4, -obstacleHeight / 2 + 4, obstacleWidth - 8, obstacleHeight - 8);
    ctx.fillStyle = "rgba(239, 184, 79, .72)";
    const stripeCount = Math.max(2, Math.floor(obstacleWidth / 18));
    for (let i = 0; i < stripeCount; i++) {
      const stripeX = -obstacleWidth / 2 + 7 + i * (obstacleWidth - 14) / stripeCount;
      ctx.fillRect(stripeX, -obstacleHeight / 2 + 2, 4, 3);
    }
    ctx.fillStyle = "#232a27";
    ctx.fillRect(-obstacleWidth / 2 + 8, -2, obstacleWidth - 16, 5);
    ctx.restore();
  }

  function drawExitPad(x, y, scale, unlocked) {
    ctx.save();
    ctx.translate(x, y);
    const color = unlocked ? "rgba(128, 196, 164, .65)" : "rgba(239, 184, 79, .55)";
    ctx.fillStyle = unlocked ? "rgba(128, 196, 164, .11)" : "rgba(239, 184, 79, .08)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 27 * scale, 42 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * scale, 35 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = unlocked ? "#80c4a4" : "#efb84f";
    ctx.font = `${8 * scale}px 'DM Mono', monospace`;
    ctx.textAlign = "center";
    ctx.fillText(unlocked ? "OPEN" : "LOCKED", 0, 3);
    ctx.restore();
  }

  function drawGenerator(x, y, scale, angle, generator, index) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 76);
    glow.addColorStop(0, generator.repaired ? "rgba(83, 211, 165, .20)" : "rgba(212, 94, 59, .11)");
    glow.addColorStop(1, "rgba(212, 145, 59, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-78, -70, 156, 140);

    ctx.fillStyle = "rgba(0, 0, 0, .48)";
    ctx.fillRect(-39, -22, 84, 55);
    ctx.fillStyle = "#29302e";
    ctx.fillRect(-43, -27, 84, 51);
    ctx.fillStyle = "#424843";
    ctx.fillRect(-38, -23, 72, 43);
    ctx.fillStyle = "#303735";
    ctx.fillRect(-34, -19, 39, 35);
    ctx.strokeStyle = "rgba(172, 178, 153, .32)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-38, -23, 72, 43);

    ctx.fillStyle = "#212826";
    ctx.beginPath();
    ctx.arc(17, -2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#666b5c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(17, -2, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = generator.repaired ? "rgba(128, 220, 180, .82)" : "rgba(185, 176, 134, .62)";
    ctx.lineWidth = 2;
    const fanRotation = generator.repaired ? elapsed * 4 : 0;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + fanRotation;
      ctx.beginPath();
      ctx.moveTo(17 + Math.cos(a) * 4, -2 + Math.sin(a) * 4);
      ctx.lineTo(17 + Math.cos(a) * 11, -2 + Math.sin(a) * 11);
      ctx.stroke();
    }
    ctx.fillStyle = generator.repaired ? "#80c4a4" : "#b17b35";
    ctx.fillRect(-29, -15, 5, 8);
    ctx.fillStyle = generator.repaired ? "#80c4a4" : "#56605b";
    ctx.fillRect(-19, -15, 5, 8);
    ctx.fillStyle = generator.repaired ? "#80c4a4" : "#b94f39";
    ctx.fillRect(-9, -15, 5, 8);

    ctx.fillStyle = "#454c47";
    ctx.fillRect(-30, 24, 8, 8);
    ctx.fillRect(23, 24, 8, 8);
    ctx.fillStyle = "#525950";
    ctx.fillRect(-39, -35, 18, 8);
    ctx.fillRect(16, -35, 18, 8);
    ctx.fillStyle = "rgba(189, 145, 73, .8)";
    ctx.fillRect(-30, -34, 3, 5);
    ctx.fillRect(24, -34, 3, 5);

    ctx.strokeStyle = "#343e3b";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-26, -28);
    ctx.lineTo(-26, -44);
    ctx.lineTo(-11, -44);
    ctx.stroke();
    ctx.strokeStyle = "rgba(192, 139, 62, .58)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-8, -14, 14, 26);
    ctx.fillStyle = generator.repaired ? "rgba(147, 227, 190, .9)" : "rgba(227, 181, 93, .66)";
    ctx.font = "5px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`GEN-0${index + 1}`, -1, 1);
    ctx.fillStyle = generator.repaired ? "#80c4a4" : "#d27952";
    ctx.shadowColor = generator.repaired ? "#80c4a4" : "#d27952";
    ctx.shadowBlur = generator.repaired ? 8 : 4;
    ctx.beginPath();
    ctx.arc(0, -31, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = generator.repaired ? "#86d9b6" : "rgba(221, 165, 116, .8)";
    ctx.font = "5px 'DM Mono', monospace";
    ctx.fillText(generator.repaired ? "ONLINE" : "OFFLINE", 0, -39);
    if (!generator.repaired && repairTarget === index) {
      ctx.fillStyle = "rgba(6, 10, 10, .82)";
      ctx.fillRect(-35, 38, 70, 11);
      ctx.fillStyle = "#d9c99f";
      ctx.font = "6px 'DM Mono', monospace";
      ctx.fillText(`REPAIR ${Math.floor(generator.progress * 100)}%`, 0, 45);
      ctx.fillStyle = "rgba(239, 184, 79, .25)";
      ctx.fillRect(-31, 48, 62, 2);
      ctx.fillStyle = "#efb84f";
      ctx.fillRect(-31, 48, 62 * generator.progress, 2);
    }

    drawGeneratorLightning(generator, index);
    ctx.restore();
  }

  function drawGeneratorLightning(generator, index) {
    const active = generator.repaired || (repairTarget === index && generator.progress > 0);
    if (!active) return;
    const intensity = generator.repaired ? 1 : generator.progress;
    const flicker = .45 + Math.max(0, Math.sin(elapsed * 24 + index * 3)) * .55;
    ctx.save();
    ctx.globalAlpha = intensity * flicker;
    ctx.strokeStyle = generator.repaired ? "#a5ffe0" : "#ffd477";
    ctx.shadowColor = generator.repaired ? "#51f0be" : "#f4aa43";
    ctx.shadowBlur = generator.repaired ? 12 : 8;
    ctx.lineWidth = 1.4;
    for (let bolt = 0; bolt < 3; bolt++) {
      const angle = elapsed * 2.8 + bolt * Math.PI * 2 / 3 + index;
      ctx.beginPath();
      ctx.moveTo(17 + Math.cos(angle) * 17, -2 + Math.sin(angle) * 17);
      ctx.lineTo(17 + Math.cos(angle + .18) * 24, -2 + Math.sin(angle + .18) * 24);
      ctx.lineTo(17 + Math.cos(angle - .11) * 30, -2 + Math.sin(angle - .11) * 30);
      ctx.lineTo(17 + Math.cos(angle + .05) * 35, -2 + Math.sin(angle + .05) * 35);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFloorMark(x, y, label) {
    ctx.save();
    ctx.fillStyle = "rgba(194, 154, 91, .39)";
    ctx.font = "8px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y);
    ctx.restore();
  }

  function drawPlayer() {
    const blink = player.invulnerable > 0 && Math.floor(player.invulnerable * 16) % 2 === 0;
    if (blink) return;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = "rgba(0, 0, 0, .5)";
    ctx.beginPath(); ctx.ellipse(2, 10, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = "rgba(240,191,104,.65)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#4a5754";
    ctx.beginPath();
    ctx.ellipse(0, 2, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#aaa78e";
    ctx.beginPath(); ctx.ellipse(0, -6, 6, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d6a64f";
    ctx.beginPath(); ctx.ellipse(0, -9, 7, 3.4, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-4, -9, 8, 2);
    ctx.fillStyle = "#d5a74e";
    ctx.fillRect(-8, -1, 4, 7);
    ctx.fillRect(4, -1, 4, 7);
    ctx.fillStyle = "#262b29";
    ctx.fillRect(-6, 8, 4, 4);
    ctx.fillRect(3, 8, 4, 4);
    ctx.fillStyle = "#f1d27b";
    ctx.beginPath(); ctx.arc(0, -1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c5c6ae";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(12, -9); ctx.stroke();
    ctx.fillStyle = "#80d9cb";
    ctx.shadowColor = "#80d9cb";
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(12, -10, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawEnemy(enemy) {
    const hit = enemy.hitFlash > 0;
    ctx.save();
    ctx.translate(enemy.x, enemy.y + Math.sin(enemy.wobble) * 1.4);
    if (enemy.stalker) ctx.scale(.82, 1.15);
    ctx.fillStyle = "rgba(0, 0, 0, .28)";
    ctx.beginPath(); ctx.ellipse(1, enemy.radius * .7, enemy.radius * 1.3, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = hit ? "#fff1bd" : enemy.stalker ? "rgba(223,96,185,.62)" : enemy.brute ? "rgba(223,156,113,.35)" : "rgba(198,111,103,.35)";
    ctx.shadowBlur = hit ? 20 : enemy.stalker ? 15 : 10;
    ctx.fillStyle = hit ? "#fff0c4" : enemy.stalker ? "#69365f" : enemy.brute ? "#744d42" : palette.enemy;
    ctx.beginPath();
    ctx.moveTo(-enemy.radius, 2);
    ctx.lineTo(-enemy.radius * .72, -enemy.radius * .8);
    ctx.lineTo(-enemy.radius * .2, -enemy.radius * .48);
    ctx.lineTo(enemy.radius * .35, -enemy.radius * 1.15);
    ctx.lineTo(enemy.radius * .72, -enemy.radius * .4);
    ctx.lineTo(enemy.radius, 2);
    ctx.lineTo(enemy.radius * .48, enemy.radius * .8);
    ctx.lineTo(-enemy.radius * .6, enemy.radius * .8);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = enemy.stalker ? "#ff8be6" : "#ffb36b";
    ctx.shadowColor = enemy.stalker ? "#f03ac5" : "#ff734b";
    ctx.shadowBlur = enemy.stalker ? 12 : 8;
    ctx.beginPath(); ctx.arc(-enemy.radius * .34, -1, 1.4, 0, Math.PI * 2); ctx.arc(enemy.radius * .34, -1, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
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

  function updateSoundControls() {
    ui.soundToggle.textContent = audioOn ? "♫" : "♪";
    ui.soundToggle.style.color = audioOn ? "var(--gold)" : "";
    ui.soundToggle.setAttribute("aria-label", audioOn ? "Mute sound" : "Enable sound");
    ui.settingsSoundToggle.textContent = audioOn ? "SOUND ON" : "SOUND OFF";
    ui.settingsSoundToggle.setAttribute("aria-pressed", String(audioOn));
  }

  function setSoundEnabled(enabled) {
    audioOn = enabled;
    updateSoundControls();
    if (audioOn) ensureAudio();
  }

  document.getElementById("start-button").addEventListener("click", () => startGame(1));
  document.getElementById("menu-levels-button").addEventListener("click", showLevelSelect);
  document.getElementById("menu-settings-button").addEventListener("click", openSettings);
  document.getElementById("level-select-back").addEventListener("click", returnToMainMenu);
  document.getElementById("settings-button").addEventListener("click", openSettings);
  document.getElementById("settings-back").addEventListener("click", closeSettings);
  ui.settingsSoundToggle.addEventListener("click", () => setSoundEnabled(!audioOn));
  ui.pauseButton.addEventListener("click", togglePause);
  document.getElementById("resume-button").addEventListener("click", resumeGame);
  document.getElementById("pause-menu-button").addEventListener("click", returnToMainMenu);
  document.getElementById("game-over-menu-button").addEventListener("click", returnToMainMenu);
  document.getElementById("victory-menu-button").addEventListener("click", returnToMainMenu);
  document.getElementById("restart-button").addEventListener("click", () => startGame(mission.number));
  document.getElementById("main-menu-button").addEventListener("click", returnToMainMenu);
  document.getElementById("quick-restart-button").addEventListener("click", () => startGame(mission.number));
  document.getElementById("victory-restart-button").addEventListener("click", () => {
    startGame(mission.number < LEVELS.length ? mission.number + 1 : 1);
  });
  document.getElementById("sound-toggle").addEventListener("click", event => {
    setSoundEnabled(!audioOn);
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

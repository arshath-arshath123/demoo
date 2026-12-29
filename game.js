/**
 * Gandola Pyrometer — Phase 1: Core 2D Arcade Engine
 * Single-screen HTML5 Canvas, game loop, rendering system,
 * custom state variables, keyboard & mouse controls, and game variables.
 */

(() => {
  "use strict";

  // =========================================================================
  // 1. CANVAS INITIALIZATION & DIMENSIONS
  // =========================================================================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  // =========================================================================
  // 2. CUSTOM STATE VARIABLES
  // =========================================================================
  const GAME_STATES = Object.freeze({
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    GAME_OVER: "GAME_OVER",
  });

  // =========================================================================
  // 3. GAME VARIABLES
  // =========================================================================
  const gameVars = {
    state: GAME_STATES.MENU,
    score: 0,
    highScore: 0,
    level: 1,
    lives: 3,
    temperature: 28.0,      // Current pyrometer reading (°C)
    maxTemperature: 100.0,  // Overheat threshold (°C)
    elapsedTime: 0,
    deltaTime: 0,
    fps: 0,
  };

  // Player / Gandola craft placeholder for Phase 1 verification
  const player = {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    radius: 16,
    speed: 260,
    angle: 0,
    color: "#ff8c42",
  };

  // =========================================================================
  // 4. KEYBOARD & MOUSE CONTROLS
  // =========================================================================
  const input = {
    keys: Object.create(null),
    mouse: {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      isDown: false,
      justPressed: false,
    },
  };

  function updateMousePosition(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    input.mouse.x = (event.clientX - rect.left) * scaleX;
    input.mouse.y = (event.clientY - rect.top) * scaleY;
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    input.keys[key] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }

    if (key === "enter" && gameVars.state === GAME_STATES.MENU) {
      startGame();
    } else if ((key === "p" || key === "escape") &&
      (gameVars.state === GAME_STATES.PLAYING || gameVars.state === GAME_STATES.PAUSED)) {
      togglePause();
    } else if (key === "r" &&
      (gameVars.state === GAME_STATES.GAME_OVER || gameVars.state === GAME_STATES.PAUSED)) {
      resetGame();
      startGame();
    }
  });

  window.addEventListener("keyup", (event) => {
    input.keys[event.key.toLowerCase()] = false;
  });

  canvas.addEventListener("mousemove", updateMousePosition);

  canvas.addEventListener("mousedown", (event) => {
    updateMousePosition(event);
    input.mouse.isDown = true;
    input.mouse.justPressed = true;

    if (gameVars.state === GAME_STATES.MENU) {
      startGame();
    }
  });

  window.addEventListener("mouseup", () => {
    input.mouse.isDown = false;
  });

  // =========================================================================
  // 5. STATE MANAGEMENT HELPERS
  // =========================================================================
  function startGame() {
    gameVars.state = GAME_STATES.PLAYING;
  }

  function togglePause() {
    gameVars.state =
      gameVars.state === GAME_STATES.PLAYING
        ? GAME_STATES.PAUSED
        : GAME_STATES.PLAYING;
  }

  function resetGame() {
    gameVars.score = 0;
    gameVars.level = 1;
    gameVars.lives = 3;
    gameVars.temperature = 28.0;
    gameVars.elapsedTime = 0;
    player.x = CANVAS_WIDTH / 2;
    player.y = CANVAS_HEIGHT / 2;
  }

  // =========================================================================
  // 6. UPDATE LOGIC
  // =========================================================================
  function update(dt) {
    if (gameVars.state !== GAME_STATES.PLAYING) {
      input.mouse.justPressed = false;
      return;
    }

    gameVars.elapsedTime += dt;

    // Movement from WASD / Arrow keys
    let moveX = 0;
    let moveY = 0;
    if (input.keys["w"] || input.keys["arrowup"]) moveY -= 1;
    if (input.keys["s"] || input.keys["arrowdown"]) moveY += 1;
    if (input.keys["a"] || input.keys["arrowleft"]) moveX -= 1;
    if (input.keys["d"] || input.keys["arrowright"]) moveX += 1;

    if (moveX !== 0 || moveY !== 0) {
      const length = Math.hypot(moveX, moveY);
      player.x += (moveX / length) * player.speed * dt;
      player.y += (moveY / length) * player.speed * dt;
    }

    // Clamp player inside canvas bounds
    player.x = Math.max(player.radius, Math.min(CANVAS_WIDTH - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(CANVAS_HEIGHT - player.radius, player.y));

    // Aim toward mouse cursor
    player.angle = Math.atan2(input.mouse.y - player.y, input.mouse.x - player.x);

    // Pyrometer heat simulation for Phase 1
    if (input.mouse.isDown) {
      gameVars.temperature = Math.min(gameVars.maxTemperature, gameVars.temperature + 28 * dt);
    } else {
      gameVars.temperature = Math.max(28.0, gameVars.temperature - 14 * dt);
    }

    input.mouse.justPressed = false;
  }

  // =========================================================================
  // 7. RENDERING SYSTEM
  // =========================================================================
  function renderBackground() {
    ctx.fillStyle = "#090c14";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle arcade grid
    ctx.strokeStyle = "rgba(255, 140, 66, 0.07)";
    ctx.lineWidth = 1;
    const gridSize = 40;

    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
    }
    ctx.stroke();
  }

  function renderPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Gandola craft body
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-14, -12);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.fill();

    // Core glow
    ctx.fillStyle = "#fff3e0";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderCrosshair() {
    const { x, y, isDown } = input.mouse;
    ctx.save();
    ctx.strokeStyle = isDown ? "#ff4d29" : "#4cc9f0";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.moveTo(x - 15, y);
    ctx.lineTo(x - 5, y);
    ctx.moveTo(x + 5, y);
    ctx.lineTo(x + 15, y);
    ctx.moveTo(x, y - 15);
    ctx.lineTo(x, y - 5);
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x, y + 15);
    ctx.stroke();
    ctx.restore();
  }

  function renderHUD() {
    ctx.save();
    ctx.font = "600 14px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#f3f4f8";
    ctx.fillText(`SCORE: ${gameVars.score}`, 18, 28);
    ctx.fillText(`LEVEL: ${gameVars.level}`, 150, 28);
    ctx.fillText(`LIVES: ${gameVars.lives}`, 260, 28);

    // Pyrometer gauge
    const tempRatio = gameVars.temperature / gameVars.maxTemperature;
    const barX = CANVAS_WIDTH - 220;
    const barY = 16;
    const barW = 200;
    const barH = 14;

    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(barX, barY, barW, barH);

    ctx.fillStyle = tempRatio > 0.8 ? "#ff3b30" : "#ff8c42";
    ctx.fillRect(barX, barY, barW * tempRatio, barH);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.font = "600 12px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#ffb088";
    ctx.fillText(`PYROMETER: ${gameVars.temperature.toFixed(1)}°C`, barX, barY + 30);

    // FPS counter
    ctx.fillStyle = "#8b93a7";
    ctx.fillText(`FPS: ${gameVars.fps}`, 18, CANVAS_HEIGHT - 14);
    ctx.restore();
  }

  function renderOverlay(title, subtitle) {
    ctx.save();
    ctx.fillStyle = "rgba(7, 9, 15, 0.72)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ff8c42";
    ctx.font = "800 40px 'Segoe UI', sans-serif";
    ctx.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 16);

    ctx.fillStyle = "#f3f4f8";
    ctx.font = "500 16px 'Segoe UI', sans-serif";
    ctx.fillText(subtitle, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 24);
    ctx.restore();
  }

  function render() {
    renderBackground();
    renderPlayer();
    renderCrosshair();
    renderHUD();

    if (gameVars.state === GAME_STATES.MENU) {
      renderOverlay("GANDOLA PYROMETER", "Press ENTER or Click to Launch");
    } else if (gameVars.state === GAME_STATES.PAUSED) {
      renderOverlay("PAUSED", "Press P / ESC to Resume or R to Restart");
    } else if (gameVars.state === GAME_STATES.GAME_OVER) {
      renderOverlay("OVERHEAT — GAME OVER", "Press R to Restart");
    }
  }

  // =========================================================================
  // 8. GAME LOOP
  // =========================================================================
  let lastTimestamp = 0;

  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    // Cap delta time to prevent large jumps when switching tabs
    const dt = Math.min(rawDt, 0.05);
    gameVars.deltaTime = dt;
    gameVars.fps = rawDt > 0 ? Math.round(1 / rawDt) : 60;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
})();

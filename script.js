const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const relicStatus = document.querySelector("#relic-count b");
const relicPips = [...document.querySelectorAll("[data-relic-pip]")];
const gameMessage = document.querySelector("#game-message");
const selectedLevelHint = document.querySelector("#selected-level-hint");
const hudLevel = document.querySelector("#hud-level");
const hudScore = document.querySelector("#hud-score");
const hudTimer = document.querySelector("#hud-timer");
const hudObjective = document.querySelector("#hud-objective");
const pauseButton = document.querySelector("#pause-button");
const sandWarning = document.querySelector("#sand-warning");
const mainMenu = document.querySelector("#main-menu");
const levelDialog = document.querySelector("#level-dialog");
const instructionsDialog = document.querySelector("#instructions-dialog");
const tutorialDialog = document.querySelector("#tutorial-dialog");
const tutorialStartButton = document.querySelector("#tutorial-start-button");
const stateDialog = document.querySelector("#state-dialog");
const stateEyebrow = document.querySelector("#state-eyebrow");
const stateTitle = document.querySelector("#state-title");
const stateDescription = document.querySelector("#state-description");
const stateTotalScore = document.querySelector("#state-total-score");
const stateScoreValue = document.querySelector("#state-score-value");
const statePrimary = document.querySelector("#state-primary");
const stateSecondary = document.querySelector("#state-secondary");
const sceneIndex = document.querySelector("#scene-index");
const sceneTitle = document.querySelector("#scene-title");
const selectedLevelLabel = document.querySelector("#selected-level-label");
const expeditionStatus = document.querySelector("#expedition-status");
const progressStatus = document.querySelector("#progress-status");
const soundButtons = [...document.querySelectorAll("[data-sound-toggle]")];
const touchDirectionButtons = [...document.querySelectorAll("[data-touch-direction]")];

const scene = { width: 960, height: 490 };
const levelTimeLimit = 90;
const playerCollisionRadius = 7;
const relicCollisionRadius = 18;
const movementBounds = {
  left: 20,
  right: scene.width - 20,
  top: 315,
  bottom: scene.height - 19,
};
const player = {
  x: 155,
  y: 380,
  speed: 190,
  direction: "down",
  moving: false,
  walkTime: 0,
  bump: 0,
  bumpX: 0,
  bumpY: 0,
};
const levels = [
  {
    id: "training",
    index: "01",
    title: "THE TRAINING TRAIL",
    label: "Training Trail",
    start: { x: 155, y: 380 },
    relics: [[310, 410]],
    tutorial: true,
    timeLimit: null,
  },
  {
    id: "sanctuary",
    index: "02",
    title: "THE SUNKEN SANCTUARY",
    label: "The Sunken Sanctuary",
    start: { x: 155, y: 380 },
    relics: [[780, 366]],
    timeLimit: 60,
  },
  {
    id: "temple",
    index: "03",
    title: "THE ANCIENT TEMPLE",
    label: "Ancient Temple",
    start: { x: 535, y: 400 },
    relics: [[664, 336]],
    relicNames: ["Ancient Sigil"],
    timeLimit: 45,
  },
  {
    id: "obelisk-road",
    index: "04",
    title: "THE FINAL OBELISK",
    label: "The Final Obelisk",
    start: { x: 810, y: 400 },
    relics: [[169, 384]],
    relicNames: ["Desert Relic"],
    timeLimit: 38,
  },
];
const progressStorageKey = "desertRelicUnlockedLevel";
function loadProgress() {
  try {
    const savedLevel = window.localStorage.getItem(progressStorageKey);
    if (savedLevel === null) return 1;

    const parsedLevel = Number(savedLevel);
    if (!Number.isInteger(parsedLevel) || parsedLevel < 1 || parsedLevel > levels.length) {
      console.error("Saved Desert Relic progression is invalid.");
      progressStatus.textContent = "Saved progress is invalid. Starting at Level 1.";
      return 1;
    }

    progressStatus.textContent = "Progress loaded from this device.";
    return parsedLevel;
  } catch (error) {
    console.error("Could not load Desert Relic progression.", error);
    progressStatus.textContent = "Local storage is unavailable. Progress may not persist.";
    return 1;
  }
}

let unlockedLevel = loadProgress();
let selectedLevel = levels[0];
let gameState = "menu";
let score = 0;
let levelStartingScore = 0;
let navigationCollisions = 0;
let timeRemaining = selectedLevel.timeLimit ?? levelTimeLimit;
let lastDisplayedSecond = Math.ceil(timeRemaining);
const scoring = {
  relicCollection: 100,
  levelCompletion: 250,
  timePerSecond: 10,
  navigationBase: 100,
  navigationCollisionPenalty: 10,
};
const relics = [
  { x: 310, y: 410, collected: false, active: true },
  { x: 535, y: 405, collected: false, active: false },
  { x: 780, y: 366, collected: false, active: false },
];
const relicNames = ["Sun Seal", "Dune Scarab", "Ancient Sigil"];
const collectionEffects = { rings: [], sparks: [], labels: [] };
const worldEffects = { particles: [], rings: [] };
const terrainTypes = {
  sand: "sand",
  path: "path",
  shifting: "shifting",
  blocked: "blocked",
};
const routeCurves = [
  [[55, 493], [132, 464], [170, 458], [230, 434]],
  [[230, 434], [305, 404], [340, 380], [420, 392]],
  [[420, 392], [489, 402], [493, 433], [567, 406]],
  [[567, 406], [649, 376], [693, 348], [797, 365]],
];
const safeConnectors = [
  [[155, 380], [175, 397], [205, 421], [230, 434]],
  [[535, 380], [535, 390], [535, 400], [535, 405]],
];
const obstacleTiles = [
  [4, 9], [5, 9], [4, 10], [5, 10],
  [11, 9], [12, 9], [13, 9], [14, 9], [15, 9],
  [11, 10], [12, 10], [13, 10], [14, 10], [15, 10],
  [22, 9], [23, 9], [24, 9], [25, 9], [26, 9], [27, 9], [28, 9],
  [22, 10], [23, 10], [24, 10], [25, 10], [26, 10], [27, 10], [28, 10],
  [2, 11], [6, 11], [10, 14], [14, 11], [19, 13], [28, 12],
];
const templeObstacleTiles = new Set(
  [
    [16, 8], [17, 8], [18, 8], [19, 8], [20, 8], [21, 8],
    [16, 9], [17, 9], [18, 9], [19, 9], [20, 9], [21, 9],
    [16, 10], [17, 10], [18, 10], [21, 10],
    [16, 11], [17, 11], [18, 11], [20, 11], [21, 11],
  ].map(([column, row]) => `${column},${row}`),
);
const templeRockTiles = new Set(
  [[2, 11], [6, 11], [10, 14], [19, 13], [28, 12]].map(
    ([column, row]) => `${column},${row}`,
  ),
);
const finalObstacleTiles = new Set(["7,11"]);
const tileMap = createTileMap();
const shiftingSandTiles = tileMap.tiles.map((row, rowIndex) =>
  row.map((type, column) =>
    type === terrainTypes.shifting
      ? {
          column,
          row: rowIndex,
          state: "safe",
          phaseOffset: ((column * 7 + rowIndex * 11) % 8) * 0.3,
        }
      : null,
  ),
);
const regularShiftingSandTiles = shiftingSandTiles.flat().filter(Boolean);
const tutorialSandTiles = [
  { column: 6, row: 13, state: "safe", phaseOffset: 0 },
];
const sanctuarySandTiles = [
  { column: 6, row: 13, state: "safe", phaseOffset: 0.8 },
  { column: 10, row: 12, state: "safe", phaseOffset: 3.6 },
  { column: 15, row: 12, state: "safe", phaseOffset: 6.4 },
  { column: 20, row: 11, state: "safe", phaseOffset: 9.2 },
  { column: 24, row: 11, state: "safe", phaseOffset: 12 },
];
const templeSandTiles = [
  { column: 17, row: 12, state: "safe", phaseOffset: 1.2 },
  { column: 18, row: 12, state: "safe", phaseOffset: 4.6 },
  { column: 19, row: 12, state: "safe", phaseOffset: 2.5 },
  { column: 19, row: 11, state: "safe", phaseOffset: 7.8 },
  { column: 19, row: 10, state: "safe", phaseOffset: 10.4 },
  { column: 20, row: 12, state: "safe", phaseOffset: 13 },
];
const finalSandTiles = [
  { column: 5, row: 12, state: "safe", phaseOffset: 0.4 },
  { column: 7, row: 12, state: "safe", phaseOffset: 3.1 },
  { column: 10, row: 12, state: "safe", phaseOffset: 5.2 },
  { column: 12, row: 12, state: "safe", phaseOffset: 7.5 },
  { column: 16, row: 12, state: "safe", phaseOffset: 9.1 },
  { column: 19, row: 12, state: "safe", phaseOffset: 11.2 },
  { column: 22, row: 12, state: "safe", phaseOffset: 1.7 },
  { column: 25, row: 12, state: "safe", phaseOffset: 4.8 },
  { column: 27, row: 12, state: "safe", phaseOffset: 8.4 },
];
const sanctuaryActiveSandTiles = [...regularShiftingSandTiles, ...sanctuarySandTiles];
const templeActiveSandTiles = [...regularShiftingSandTiles, ...templeSandTiles];
const finalActiveSandTiles = [...regularShiftingSandTiles, ...finalSandTiles];
const movingBlockers = [
  {
    axis: "vertical",
    x: 390,
    y: 400,
    width: 24,
    height: 22,
    minX: 390,
    maxX: 390,
    minY: 380,
    maxY: 420,
    period: 3.8,
  },
  {
    axis: "horizontal",
    x: 605,
    y: 396,
    width: 26,
    height: 22,
    minX: 578,
    maxX: 632,
    minY: 396,
    maxY: 396,
    period: 4.8,
  },
  {
    axis: "vertical",
    x: 742.5,
    y: 369,
    width: 20,
    height: 28,
    minX: 742.5,
    maxX: 742.5,
    minY: 348,
    maxY: 390,
    period: 3.4,
    activeCycle: 5.6,
    activeDuration: 3.8,
    activePhaseOffset: 0.7,
  },
];
const templeMovingBlockers = [
  {
    axis: "horizontal",
    x: 560,
    y: 400,
    width: 18,
    height: 20,
    minX: 548,
    maxX: 572,
    minY: 400,
    maxY: 400,
    period: 3.9,
  },
  {
    axis: "horizontal",
    x: 624,
    y: 368,
    width: 34,
    height: 12,
    minX: 592,
    maxX: 672,
    minY: 368,
    maxY: 368,
    period: 4.4,
    activeCycle: 5.8,
    activeDuration: 3.7,
    activePhaseOffset: 1.1,
  },
  {
    axis: "vertical",
    x: 612,
    y: 336,
    width: 12,
    height: 12,
    minX: 612,
    maxX: 612,
    minY: 310,
    maxY: 362,
    period: 3.2,
  },
];
const finalMovingBlockers = [
  {
    axis: "vertical",
    x: 760,
    y: 390,
    width: 20,
    height: 26,
    minX: 760,
    maxX: 760,
    minY: 374,
    maxY: 412,
    period: 3.1,
  },
  {
    axis: "horizontal",
    x: 622,
    y: 400,
    width: 26,
    height: 20,
    minX: 590,
    maxX: 654,
    minY: 400,
    maxY: 400,
    period: 4.2,
    activeCycle: 5.6,
    activeDuration: 3.7,
    activePhaseOffset: 0.9,
  },
  {
    axis: "vertical",
    x: 448,
    y: 390,
    width: 18,
    height: 24,
    minX: 448,
    maxX: 448,
    minY: 364,
    maxY: 414,
    period: 3.6,
  },
  {
    axis: "horizontal",
    x: 292,
    y: 400,
    width: 22,
    height: 20,
    minX: 264,
    maxX: 320,
    minY: 400,
    maxY: 400,
    period: 4.8,
    activeCycle: 5.2,
    activeDuration: 3.3,
    activePhaseOffset: 2,
  },
];
let movingBlockerElapsed = 0;
const sandCycle = { elapsed: 0, duration: 14 };
const keys = new Set();
const touchPointerKeys = new Map();
const fixedUpdateStep = 1 / 60;
let previousTime = null;
let updateAccumulator = 0;
let animationFrameId = null;
let canvasDirty = true;
const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
let audioContext = null;
let masterGain = null;
let ambientNoiseBuffer = null;
let ambientSource = null;
let ambientLfo = null;
let ambientLfoGain = null;
let soundEnabled = false;
let footstepSoundElapsed = 0;
let footstepDustElapsed = 0;
let collisionFeedbackCooldown = 0;
let sandSoundCooldown = 0;

function createTileMap() {
  const tileSize = 32;
  const columns = scene.width / tileSize;
  const rows = Math.ceil(scene.height / tileSize);
  const tiles = Array.from({ length: rows }, () =>
    Array(columns).fill(terrainTypes.sand),
  );
  const shiftingPatches = [
    [1, 10, 2, 2],
    [8, 10, 2, 2],
    [17, 13, 2, 1],
    [25, 13, 3, 2],
    [3, 14, 2, 1],
  ];

  for (const [startColumn, startRow, width, height] of shiftingPatches) {
    for (let row = startRow; row < startRow + height; row += 1) {
      for (let column = startColumn; column < startColumn + width; column += 1) {
        tiles[row][column] = terrainTypes.shifting;
      }
    }
  }

  const pathSamples = [];
  for (const curve of routeCurves) {
    addCurveSamples(pathSamples, curve);
  }
  for (const curve of safeConnectors) {
    addCurveSamples(pathSamples, curve);
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const centerX = (column + 0.5) * tileSize;
      const centerY = (row + 0.5) * tileSize;
      const onPath = pathSamples.some(([x, y]) =>
        Math.hypot(centerX - x, centerY - y) <= 38,
      );
      if (onPath) tiles[row][column] = terrainTypes.path;
    }
  }

  for (const [column, row] of obstacleTiles) {
    tiles[row][column] = terrainTypes.blocked;
  }

  return { tileSize, columns, rows, tiles };
}

function addCurveSamples(samples, curve) {
  for (let step = 0; step <= 40; step += 1) {
    const t = step / 40;
    const inverse = 1 - t;
    const x =
      inverse ** 3 * curve[0][0] +
      3 * inverse ** 2 * t * curve[1][0] +
      3 * inverse * t ** 2 * curve[2][0] +
      t ** 3 * curve[3][0];
    const y =
      inverse ** 3 * curve[0][1] +
      3 * inverse ** 2 * t * curve[1][1] +
      3 * inverse * t ** 2 * curve[2][1] +
      t ** 3 * curve[3][1];
    samples.push([x, y]);
  }
}

function getTileAt(column, row) {
  if (
    column < 0 ||
    column >= tileMap.columns ||
    row < 0 ||
    row >= tileMap.rows
  ) {
    return terrainTypes.blocked;
  }
  if (
    selectedLevel.id === "temple" &&
    templeObstacleTiles.has(`${column},${row}`)
  ) {
    return terrainTypes.blocked;
  }
  if (
    selectedLevel.id === "obelisk-road" &&
    finalObstacleTiles.has(`${column},${row}`)
  ) {
    return terrainTypes.blocked;
  }
  const levelSandTiles = selectedLevel.tutorial
    ? tutorialSandTiles
    : selectedLevel.id === "sanctuary"
      ? sanctuarySandTiles
      : selectedLevel.id === "temple"
        ? templeSandTiles
        : selectedLevel.id === "obelisk-road"
          ? finalSandTiles
          : [];
  const levelSandTile = levelSandTiles.find(
    (tile) => tile.column === column && tile.row === row,
  );
  if (levelSandTile) return levelSandTile.state;
  if (selectedLevel.tutorial && shiftingSandTiles[row][column]) return terrainTypes.sand;
  if (shiftingSandTiles[row][column]) {
    return shiftingSandTiles[row][column].state;
  }
  if (
    selectedLevel.id === "temple" &&
    tileMap.tiles[row][column] === terrainTypes.blocked &&
    !templeRockTiles.has(`${column},${row}`)
  ) {
    return terrainTypes.sand;
  }
  return tileMap.tiles[row][column];
}

function getActiveShiftingSandTiles() {
  if (selectedLevel.tutorial) return tutorialSandTiles;
  if (selectedLevel.id === "sanctuary") return sanctuaryActiveSandTiles;
  if (selectedLevel.id === "temple") return templeActiveSandTiles;
  if (selectedLevel.id === "obelisk-road") return finalActiveSandTiles;
  return regularShiftingSandTiles;
}

function getActiveMovingBlockers() {
  if (selectedLevel.id === "sanctuary") return movingBlockers;
  if (selectedLevel.id === "temple") return templeMovingBlockers;
  if (selectedLevel.id === "obelisk-road") return finalMovingBlockers;
  return [];
}

function resetMovingBlockers() {
  for (const blockers of [movingBlockers, templeMovingBlockers, finalMovingBlockers]) {
    for (const blocker of blockers) {
      blocker.x = (blocker.minX + blocker.maxX) / 2;
      blocker.y = (blocker.minY + blocker.maxY) / 2;
    }
  }
  movingBlockerElapsed = 0;
}

function activeRelics() {
  return relics.filter((relic) => relic.active);
}

function getTileAtPosition(x, y) {
  const column = Math.floor(x / tileMap.tileSize);
  const row = Math.floor(y / tileMap.tileSize);
  return getTileAt(column, row);
}

function circleIntersectsRect(x, y, radius, left, top, right, bottom) {
  const nearestX = Math.max(left, Math.min(x, right));
  const nearestY = Math.max(top, Math.min(y, bottom));
  const distanceX = x - nearestX;
  const distanceY = y - nearestY;
  return distanceX * distanceX + distanceY * distanceY < radius * radius;
}

function circlesOverlap(firstX, firstY, firstRadius, secondX, secondY, secondRadius) {
  const radius = firstRadius + secondRadius;
  return (firstX - secondX) ** 2 + (firstY - secondY) ** 2 < radius * radius;
}

function getBlockerBounds(blocker, x = blocker.x, y = blocker.y) {
  return {
    left: x - blocker.width / 2,
    top: y - blocker.height / 2,
    right: x + blocker.width / 2,
    bottom: y + blocker.height / 2,
  };
}

function isBlockerInActivePhase(blocker) {
  if (!blocker.activeCycle || blocker.activeDuration === undefined) return true;
  const phase =
    (movingBlockerElapsed + (blocker.activePhaseOffset ?? 0)) % blocker.activeCycle;
  return phase < blocker.activeDuration;
}

function isBlockerSolidForPlayer(blocker) {
  if (!isBlockerInActivePhase(blocker)) return false;
  const bounds = getBlockerBounds(blocker);
  return !circleIntersectsRect(
    player.x,
    player.y + 8,
    playerCollisionRadius,
    bounds.left,
    bounds.top,
    bounds.right,
    bounds.bottom,
  );
}

function blockerSweepIntersectsPlayer(blocker, nextX, nextY) {
  const current = getBlockerBounds(blocker);
  const next = getBlockerBounds(blocker, nextX, nextY);
  return circleIntersectsRect(
    player.x,
    player.y + 8,
    playerCollisionRadius,
    Math.min(current.left, next.left),
    Math.min(current.top, next.top),
    Math.max(current.right, next.right),
    Math.max(current.bottom, next.bottom),
  );
}

function isBlockedAt(x, y) {
  const minColumn = Math.floor((x - playerCollisionRadius) / tileMap.tileSize);
  const maxColumn = Math.floor((x + playerCollisionRadius) / tileMap.tileSize);
  const minRow = Math.floor((y - playerCollisionRadius) / tileMap.tileSize);
  const maxRow = Math.floor((y + playerCollisionRadius) / tileMap.tileSize);

  for (let row = minRow; row <= maxRow; row += 1) {
    for (let column = minColumn; column <= maxColumn; column += 1) {
      if (
        getTileAt(column, row) === terrainTypes.blocked &&
        circleIntersectsRect(
          x,
          y,
          playerCollisionRadius,
          column * tileMap.tileSize,
          row * tileMap.tileSize,
          (column + 1) * tileMap.tileSize,
          (row + 1) * tileMap.tileSize,
        )
      ) {
        return true;
      }
    }
  }
  if (getActiveMovingBlockers().some((blocker) => {
    const bounds = getBlockerBounds(blocker);
    return (
      isBlockerSolidForPlayer(blocker) &&
      circleIntersectsRect(
        x,
        y,
        playerCollisionRadius,
        bounds.left,
        bounds.top,
        bounds.right,
        bounds.bottom,
      )
    );
  })) {
    return true;
  }
  return false;
}

function isPlayerPathBlocked(nextX, nextY) {
  const deltaX = nextX - player.x;
  const deltaY = nextY - player.y;
  const steps = Math.max(
    1,
    Math.ceil(Math.hypot(deltaX, deltaY) / (playerCollisionRadius / 2)),
  );

  for (let step = 1; step <= steps; step += 1) {
    const progress = step / steps;
    if (
      isBlockedAt(
        player.x + deltaX * progress,
        player.y + deltaY * progress + 8,
      )
    ) {
      return true;
    }
  }
  return false;
}

function getSandPhase(tile) {
  const phaseTime = (sandCycle.elapsed + tile.phaseOffset) % sandCycle.duration;
  if (phaseTime < 5.5) return "safe";
  if (phaseTime < 8) return "warning";
  if (phaseTime < 11) return "shifting";
  if (phaseTime < 13) return "blocked";
  return "settling";
}

function playerOverTile(tile) {
  return circleIntersectsRect(
    player.x,
    player.y + 8,
    playerCollisionRadius,
    tile.column * tileMap.tileSize,
    tile.row * tileMap.tileSize,
    (tile.column + 1) * tileMap.tileSize,
    (tile.row + 1) * tileMap.tileSize,
  );
}

function updateMovingBlockers(delta) {
  const activeBlockers = getActiveMovingBlockers();
  if (activeBlockers.length === 0) return;
  movingBlockerElapsed += delta;

  for (const blocker of activeBlockers) {
    const progress =
      (Math.sin((movingBlockerElapsed / blocker.period) * Math.PI * 2) + 1) / 2;
    const nextX = blocker.axis === "horizontal"
      ? blocker.minX + (blocker.maxX - blocker.minX) * progress
      : blocker.minX;
    const nextY = blocker.axis === "vertical"
      ? blocker.minY + (blocker.maxY - blocker.minY) * progress
      : blocker.minY;
    if (
      !isBlockerInActivePhase(blocker) ||
      !blockerSweepIntersectsPlayer(blocker, nextX, nextY)
    ) {
      blocker.x = nextX;
      blocker.y = nextY;
    }
  }
}

function canReachEveryRelic() {
  const startColumn = Math.floor(player.x / tileMap.tileSize);
  const startRow = Math.floor((player.y + 8) / tileMap.tileSize);
  if (getTileAt(startColumn, startRow) === "blocked") return false;

  const pending = [[startColumn, startRow]];
  const visited = new Set([`${startColumn},${startRow}`]);
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  for (let cursor = 0; cursor < pending.length; cursor += 1) {
    const [column, row] = pending[cursor];
    for (const [dx, dy] of directions) {
      const nextColumn = column + dx;
      const nextRow = row + dy;
      const key = `${nextColumn},${nextRow}`;
      if (visited.has(key) || getTileAt(nextColumn, nextRow) === "blocked") continue;
      visited.add(key);
      pending.push([nextColumn, nextRow]);
    }
  }

  return activeRelics().every((relic) => {
    if (relic.collected) return true;
    const column = Math.floor(relic.x / tileMap.tileSize);
    const row = Math.floor(relic.y / tileMap.tileSize);
    return visited.has(`${column},${row}`);
  });
}

function updateShiftingSand(delta) {
  if (gameState !== "playing") return;
  sandCycle.elapsed += delta;
  sandSoundCooldown = Math.max(0, sandSoundCooldown - delta);
  const newlyBlocked = [];

  const activeTiles = getActiveShiftingSandTiles();
  for (const tile of activeTiles) {
    const previousState = tile.state;
    const nextState = getSandPhase(tile);
    tile.state = nextState === "blocked" && playerOverTile(tile) ? "warning" : nextState;
    if (tile.state !== previousState && tile.state === "shifting") {
      spawnSandParticles(
        (tile.column + 0.5) * tileMap.tileSize,
        (tile.row + 0.5) * tileMap.tileSize,
      );
      if (sandSoundCooldown === 0) {
        playSandShiftSound();
        sandSoundCooldown = 0.45;
      }
    }
    if (tile.state === "blocked") newlyBlocked.push(tile);
  }

  if (!canReachEveryRelic()) {
    for (const tile of newlyBlocked) {
      tile.state = "warning";
      if (canReachEveryRelic()) break;
    }
  }

  const warningVisible = activeTiles.some((tile) => tile.state === "warning");
  sandWarning.hidden = !warningVisible;
}

function requestCanvasRender() {
  canvasDirty = true;
  scheduleRender();
}

function clearMovementInput() {
  keys.clear();
  touchPointerKeys.clear();
  touchDirectionButtons.forEach((button) => button.classList.remove("is-pressed"));
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(bounds.width * pixelRatio);
  const height = Math.round(bounds.height * pixelRatio);
  if (canvas.width === width && canvas.height === height) return;

  canvas.width = width;
  canvas.height = height;
  context.imageSmoothingEnabled = true;
  context.setTransform(
    width / scene.width,
    0,
    0,
    height / scene.height,
    0,
    0,
  );
  requestCanvasRender();
}

function loadLevel(level) {
  selectedLevel = level;
  player.x = level.start.x;
  player.y = level.start.y;
  player.moving = false;
  player.walkTime = 0;
  player.direction = "down";
  player.bump = 0;
  player.bumpX = 0;
  player.bumpY = 0;
  sandCycle.elapsed = 0;
  shiftingSandTiles.forEach((row) => {
    row.forEach((tile) => {
      if (tile) tile.state = "safe";
    });
  });
  tutorialSandTiles.forEach((tile) => {
    tile.state = "safe";
  });
  sanctuarySandTiles.forEach((tile) => {
    tile.state = "safe";
  });
  templeSandTiles.forEach((tile) => {
    tile.state = "safe";
  });
  finalSandTiles.forEach((tile) => {
    tile.state = "safe";
  });
  resetMovingBlockers();
  footstepSoundElapsed = 0;
  footstepDustElapsed = 0;
  collisionFeedbackCooldown = 0;
  navigationCollisions = 0;
  sandSoundCooldown = 0;
  worldEffects.particles.length = 0;
  worldEffects.rings.length = 0;
  sandWarning.hidden = true;
  relics.forEach((relic, index) => {
    const position = level.relics[index];
    relic.active = Boolean(position);
    if (position) {
      relic.x = position[0];
      relic.y = position[1];
    }
    relic.collected = false;
  });
  sceneIndex.textContent = level.index;
  sceneTitle.textContent = level.title;
  selectedLevelLabel.textContent = level.label;
  selectedLevelHint.textContent = level.tutorial
    ? "ONE RELIC · NO TIME LIMIT"
    : level.relics.length === 1
      ? `ONE RELIC · ${level.timeLimit} SECOND LIMIT`
      : "WASD OR ARROW KEYS · THREE RELICS TO FIND";
  collectionEffects.rings.length = 0;
  collectionEffects.sparks.length = 0;
  collectionEffects.labels.length = 0;
  gameMessage.textContent = level.tutorial
    ? "Follow the marked trail to recover the Sun Seal."
    : level.id === "temple"
      ? "Reach the Ancient Sigil through the narrow temple. Time the gates and shifting sand."
      : level.id === "obelisk-road"
        ? "Reach the Desert Relic at the obelisk. Watch the dangerous sand and moving guardians."
        : level.relics.length === 1
          ? "Recover the Sun Seal near the sanctuary. Watch the moving blockers."
          : "Follow the ancient path to discover three lost relics.";
  updateHud();
  requestCanvasRender();
}

function updateObjectiveTracker() {
  const availableRelics = activeRelics();
  const found = availableRelics.filter((relic) => relic.collected).length;
  relicStatus.textContent = `${found} / ${availableRelics.length}`;
  relicPips.forEach((pip, index) => {
    const relic = availableRelics[index];
    pip.hidden = !relic;
    pip.classList.toggle("is-collected", Boolean(relic && relic.collected));
  });
  const remaining = availableRelics.length - found;
  hudObjective.textContent = remaining
    ? `Recover ${remaining} relic${remaining === 1 ? "" : "s"}${selectedLevel.timeLimit === null ? "." : " before time runs out."}`
    : "All relics recovered.";
}

function getLevelTimeLimit(level) {
  return level.timeLimit === null ? null : level.timeLimit ?? levelTimeLimit;
}

function formatTime(seconds) {
  const wholeSeconds = Math.ceil(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = wholeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function updateHud() {
  hudLevel.textContent = `${selectedLevel.index} / ${String(levels.length).padStart(2, "0")}`;
  hudScore.textContent = score.toLocaleString();
  const hasTimeLimit = selectedLevel.timeLimit !== null;
  hudTimer.textContent = hasTimeLimit ? formatTime(timeRemaining) : "NO LIMIT";
  hudTimer.setAttribute("aria-label", hasTimeLimit ? "Time remaining" : "No time limit");
  updateObjectiveTracker();
}

function updateLevelSelection() {
  document.querySelectorAll("[data-level-id]").forEach((button) => {
    const level = levels.find((item) => item.id === button.dataset.levelId);
    if (!level) return;
    const isUnlocked = Number(level.index) <= unlockedLevel;
    const requiredLevel = String(Number(level.index) - 1).padStart(2, "0");
    const status = button.querySelector("[data-level-status]");

    button.disabled = !isUnlocked;
    status.textContent = isUnlocked ? "UNLOCKED" : `LOCKED · COMPLETE LEVEL ${requiredLevel}`;
    button.setAttribute(
      "aria-label",
      isUnlocked
        ? `Level ${level.index}: ${level.label}`
        : `Level ${level.index}: ${level.label}. Locked. Complete Level ${requiredLevel} first.`,
    );
  });
}

function saveProgress() {
  try {
    window.localStorage.setItem(progressStorageKey, String(unlockedLevel));
    progressStatus.textContent = "Progress saved on this device.";
  } catch (error) {
    console.error("Could not save Desert Relic progression.", error);
    progressStatus.textContent = "Progress could not be saved in this browser.";
  }
}

function unlockNextLevel() {
  const completedLevel = Number(selectedLevel.index);
  if (completedLevel < unlockedLevel || completedLevel >= levels.length) return;

  unlockedLevel = completedLevel + 1;
  updateLevelSelection();
  saveProgress();
}

function setGameState(state) {
  gameState = state;
  clearMovementInput();
  touchDirectionButtons.forEach((button) => {
    button.disabled = state !== "playing";
  });
  if (state !== "playing") {
    player.moving = false;
    footstepSoundElapsed = 0;
    footstepDustElapsed = 0;
  }
  expeditionStatus.textContent = {
    menu: "AWAITING DEPARTURE",
    tutorial: "TRAINING BRIEFING",
    playing: "EXPEDITION IN PROGRESS",
    paused: "EXPEDITION PAUSED",
    completed: "ROUTE COMPLETE",
    "game-over": "TIME EXPIRED",
    victory: "EXPEDITION COMPLETE",
  }[state];
  pauseButton.disabled = state !== "playing";
  updateHud();
  requestCanvasRender();
}

function showStateDialog(state) {
  const details = {
    paused: {
      eyebrow: "EXPEDITION PAUSED",
      title: "Take a breath",
      description: selectedLevel.timeLimit === null
        ? "Your training is paused. Take your time."
        : `Time remaining: ${formatTime(timeRemaining)}. Your expedition is paused.`,
      primary: "Resume",
      secondary: "End Expedition",
    },
    completed: {
      eyebrow: "ROUTE COMPLETE",
      title: "Level complete",
      description: "Relics recovered. Continue when you're ready for the next trail.",
      primary: "Continue",
      secondary: "Main Menu",
    },
    "game-over": {
      eyebrow: "TIME EXPIRED",
      title: "Game Over",
      description: "The sands have closed this trail. Restart the level or return to the main menu.",
      primary: "Restart Level",
      secondary: "Main Menu",
    },
    victory: {
      eyebrow: "FINAL VICTORY",
      title: "Final victory",
      description: "The Desert Relic is restored to the obelisk. Your expedition is complete.",
      primary: "New Expedition",
      secondary: "Main Menu",
    },
  }[state];

  stateEyebrow.textContent = details.eyebrow;
  stateTitle.textContent = details.title;
  stateDescription.textContent = details.description;
  stateTotalScore.hidden = false;
  stateScoreValue.textContent = score.toLocaleString();
  stateDialog.dataset.state = state;
  statePrimary.querySelector("span:first-child").textContent = details.primary;
  stateSecondary.querySelector("span:first-child").textContent = details.secondary;
  stateDialog.classList.toggle("is-final-victory", state === "victory");
  if (!stateDialog.open) stateDialog.showModal();
}

function pauseGame() {
  if (gameState !== "playing") return;
  setGameState("paused");
  showStateDialog("paused");
}

function beginTutorial() {
  if (gameState !== "tutorial") return;
  tutorialDialog.close();
  setGameState("playing");
  canvas.focus();
}

function resumeGame() {
  if (gameState !== "paused") return;
  stateDialog.close();
  setGameState("playing");
  canvas.focus();
}

function completeCurrentLevel() {
  if (gameState !== "playing") return;
  const isFinalRoute = selectedLevel.id === "obelisk-road";
  unlockNextLevel();
  if (isFinalRoute) {
    spawnFinalVictoryEffect();
    playFinalVictorySound();
  } else {
    spawnCompletionEffect();
    playCompletionSound();
  }
  const completionBonus = scoring.levelCompletion;
  const timeBonus = selectedLevel.timeLimit === null
    ? 0
    : Math.ceil(timeRemaining) * scoring.timePerSecond;
  const relicBonus = activeRelics().length * scoring.relicCollection;
  const navigationBonus = Math.max(
    0,
    scoring.navigationBase - navigationCollisions * scoring.navigationCollisionPenalty,
  );
  score += completionBonus + timeBonus + navigationBonus;
  const scoreBreakdown =
    `+${relicBonus} relic, +${completionBonus} completion, +${timeBonus} time, +${navigationBonus} navigation`;
  gameMessage.textContent = isFinalRoute
    ? `The Desert Relic is restored. ${scoreBreakdown}.`
    : `Route complete. ${scoreBreakdown}.`;
  const nextState = isFinalRoute ? "victory" : "completed";
  setGameState(nextState);
  showStateDialog(nextState);
}

function returnToMenu() {
  if (stateDialog.open) stateDialog.close();
  setGameState("menu");
  mainMenu.showModal();
}

function handleStatePrimaryAction() {
  if (gameState === "paused") {
    resumeGame();
    return;
  }
  if (gameState === "completed") {
    const nextLevel = levels[levels.indexOf(selectedLevel) + 1];
    if (!nextLevel) {
      setGameState("victory");
      showStateDialog("victory");
      return;
    }
    stateDialog.close();
    timeRemaining = getLevelTimeLimit(nextLevel) ?? 0;
    lastDisplayedSecond = Math.ceil(timeRemaining);
    loadLevel(nextLevel);
    levelStartingScore = score;
    setGameState("playing");
    canvas.focus();
    return;
  }
  if (gameState === "game-over") {
    score = levelStartingScore;
    startGame(selectedLevel, { resetScore: false });
    return;
  }
  if (gameState === "victory") {
    startGame(levels[0]);
  }
}

function collectRelic(relic, index) {
  relic.collected = true;
  const name = selectedLevel.relicNames?.[index] ?? relicNames[index];
  const availableRelics = activeRelics();
  const found = availableRelics.filter((item) => item.collected).length;
  score += scoring.relicCollection;
  updateHud();
  spawnCollectionEffect(relic, name);
  playRelicSound();
  gameMessage.textContent =
    found === availableRelics.length
      ? `All relics recovered. +${scoring.relicCollection} relic points.`
      : `${name} recovered (${found} / ${availableRelics.length}). +${scoring.relicCollection} relic points.`;
  if (found === availableRelics.length) completeCurrentLevel();
}

function spawnCollectionEffect(relic, name) {
  const colors = ["#fff0bd", "#f7d27b", "#d7904f", "#93a78b"];
  collectionEffects.rings.push({ x: relic.x, y: relic.y, age: 0, duration: 0.62 });
  collectionEffects.labels.push({
    x: relic.x,
    y: relic.y - 20,
    text: `${name.toUpperCase()} FOUND`,
    age: 0,
    duration: 1.15,
  });

  for (let index = 0; index < 24; index += 1) {
    const angle = (Math.PI * 2 * index) / 24;
    const speed = 42 + (index % 4) * 13;
    collectionEffects.sparks.push({
      x: relic.x,
      y: relic.y - 3,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 14,
      size: 1.5 + (index % 3) * 0.7,
      color: colors[index % colors.length],
      age: 0,
      duration: 0.7 + (index % 3) * 0.08,
    });
  }
}

function updateCollectionEffects(delta) {
  for (const ring of collectionEffects.rings) ring.age += delta;
  collectionEffects.rings = collectionEffects.rings.filter(
    (ring) => ring.age < ring.duration,
  );

  for (const spark of collectionEffects.sparks) {
    spark.age += delta;
    spark.x += spark.vx * delta;
    spark.y += spark.vy * delta;
    spark.vy += 52 * delta;
    spark.vx *= 1 - Math.min(delta * 1.8, 0.08);
  }
  collectionEffects.sparks = collectionEffects.sparks.filter(
    (spark) => spark.age < spark.duration,
  );

  for (const label of collectionEffects.labels) label.age += delta;
  collectionEffects.labels = collectionEffects.labels.filter(
    (label) => label.age < label.duration,
  );
}

function drawCollectionEffects() {
  context.save();
  for (const ring of collectionEffects.rings) {
    const progress = ring.age / ring.duration;
    context.globalAlpha = 1 - progress;
    context.strokeStyle = "#fff0bc";
    context.lineWidth = 2.5 * (1 - progress * 0.55);
    context.beginPath();
    context.arc(ring.x, ring.y, 7 + progress * 35, 0, Math.PI * 2);
    context.stroke();
  }

  for (const spark of collectionEffects.sparks) {
    const progress = spark.age / spark.duration;
    context.save();
    context.globalAlpha = 1 - progress;
    context.translate(spark.x, spark.y);
    context.rotate(progress * Math.PI);
    context.fillStyle = spark.color;
    context.beginPath();
    context.moveTo(0, -spark.size * 1.8);
    context.lineTo(spark.size * 0.55, 0);
    context.lineTo(0, spark.size * 1.8);
    context.lineTo(-spark.size * 0.55, 0);
    context.closePath();
    context.fill();
    context.restore();
  }

  for (const label of collectionEffects.labels) {
    const progress = label.age / label.duration;
    context.globalAlpha = Math.min(1, (1 - progress) * 2.2);
    context.fillStyle = "#fff4d5";
    context.font = "500 9px 'DM Mono', monospace";
    context.textAlign = "center";
    context.shadowColor = "rgba(91, 56, 32, 0.65)";
    context.shadowBlur = 4;
    context.fillText(label.text, label.x, label.y - progress * 19);
    context.shadowBlur = 0;
  }
  context.restore();
}

function spawnWorldParticles(x, y, count, colors, options = {}) {
  const {
    minSpeed = 18,
    maxSpeed = 58,
    minDuration = 0.3,
    maxDuration = 0.65,
    minSize = 1.2,
    maxSize = 2.8,
    gravity = 24,
    shape = "circle",
  } = options;

  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
    worldEffects.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - speed * 0.22,
      size: minSize + Math.random() * (maxSize - minSize),
      color: colors[index % colors.length],
      gravity,
      shape,
      age: 0,
      duration: minDuration + Math.random() * (maxDuration - minDuration),
    });
  }

  if (worldEffects.particles.length > 240) {
    worldEffects.particles.splice(0, worldEffects.particles.length - 240);
  }
}

function spawnEffectRing(x, y, color, duration, maxRadius, lineWidth = 2) {
  worldEffects.rings.push({
    x,
    y,
    color,
    duration,
    maxRadius,
    lineWidth,
    age: 0,
  });
}

function spawnSandParticles(x, y) {
  spawnWorldParticles(x, y, 9, ["#e6c18d", "#d4a671", "#f0d7a8"], {
    minSpeed: 12,
    maxSpeed: 44,
    minDuration: 0.3,
    maxDuration: 0.58,
    minSize: 1,
    maxSize: 2.2,
    gravity: 34,
  });
}

function spawnFootstepDust() {
  const footX = player.x + (Math.sin(player.walkTime) > 0 ? -5 : 5);
  spawnWorldParticles(footX, player.y + 12, 2, ["#d9b786", "#edcea0"], {
    minSpeed: 5,
    maxSpeed: 17,
    minDuration: 0.2,
    maxDuration: 0.36,
    minSize: 1.1,
    maxSize: 1.9,
    gravity: 12,
  });
}

function spawnCollisionEffect(x, y, dx, dy) {
  spawnEffectRing(x, y, "#f5d6a5", 0.28, 19, 1.8);
  spawnWorldParticles(x, y, 7, ["#b56b45", "#d19a68", "#f0d2a0"], {
    minSpeed: 22,
    maxSpeed: 70,
    minDuration: 0.2,
    maxDuration: 0.42,
    minSize: 1.2,
    maxSize: 2.5,
    gravity: 30,
    shape: "diamond",
  });
  player.bump = 0.18;
  player.bumpX = Math.sign(dx);
  player.bumpY = Math.sign(dy);
}

function reportCollision(blockedX, blockedY, dx, dy) {
  if ((!blockedX && !blockedY) || collisionFeedbackCooldown > 0) return;
  collisionFeedbackCooldown = 0.3;
  navigationCollisions += 1;
  const impactX = player.x + (blockedX ? Math.sign(dx) * 8 : 0);
  const impactY = player.y + 8 + (blockedY ? Math.sign(dy) * 8 : 0);
  spawnCollisionEffect(impactX, impactY, dx, dy);
  playCollisionSound();
}

function spawnCompletionEffect() {
  const colors = ["#fff0bd", "#f7d27b", "#d7904f", "#93a78b", "#f4e3bf"];
  spawnEffectRing(player.x, player.y, "#fff0bc", 0.95, 92, 3);
  spawnEffectRing(player.x, player.y, "#e4bd70", 0.7, 57, 1.5);
  spawnWorldParticles(player.x, player.y - 7, 42, colors, {
    minSpeed: 48,
    maxSpeed: 142,
    minDuration: 0.75,
    maxDuration: 1.35,
    minSize: 1.8,
    maxSize: 3.8,
    gravity: 42,
    shape: "diamond",
  });
}

function spawnFinalVictoryEffect() {
  const colors = ["#fff6d8", "#f8d77f", "#e7ae54", "#c87942", "#92b49c"];
  spawnEffectRing(player.x, player.y, "#fff5cf", 1.4, 150, 4);
  spawnEffectRing(player.x, player.y, "#f5d17c", 1.1, 106, 2.5);
  spawnEffectRing(player.x, player.y, "#d08b4c", 1.7, 72, 1.5);
  spawnWorldParticles(player.x, player.y - 8, 92, colors, {
    minSpeed: 38,
    maxSpeed: 176,
    minDuration: 1.1,
    maxDuration: 2,
    minSize: 1.8,
    maxSize: 4.2,
    gravity: 28,
    shape: "diamond",
  });
}

function updateWorldEffects(delta) {
  for (const particle of worldEffects.particles) {
    particle.age += delta;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += particle.gravity * delta;
    particle.vx *= 1 - Math.min(delta * 1.5, 0.08);
  }
  worldEffects.particles = worldEffects.particles.filter(
    (particle) => particle.age < particle.duration,
  );

  for (const ring of worldEffects.rings) ring.age += delta;
  worldEffects.rings = worldEffects.rings.filter(
    (ring) => ring.age < ring.duration,
  );
}

function drawWorldEffects() {
  context.save();
  for (const ring of worldEffects.rings) {
    const progress = ring.age / ring.duration;
    context.globalAlpha = (1 - progress) * 0.8;
    context.strokeStyle = ring.color;
    context.lineWidth = ring.lineWidth * (1 - progress * 0.4);
    context.beginPath();
    context.arc(ring.x, ring.y, 3 + progress * ring.maxRadius, 0, Math.PI * 2);
    context.stroke();
  }

  for (const particle of worldEffects.particles) {
    const progress = particle.age / particle.duration;
    context.globalAlpha = 1 - progress;
    context.fillStyle = particle.color;
    if (particle.shape === "diamond") {
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(progress * Math.PI * 1.7);
      context.fillRect(-particle.size / 2, -particle.size, particle.size, particle.size * 2);
      context.restore();
    } else {
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * (1 - progress * 0.35), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

function initializeAudio() {
  if (audioContext) return;
  audioContext = new AudioContextConstructor();
  masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0, audioContext.currentTime);
  masterGain.connect(audioContext.destination);

  const noiseLength = Math.floor(audioContext.sampleRate * 2);
  ambientNoiseBuffer = audioContext.createBuffer(1, noiseLength, audioContext.sampleRate);
  const noise = ambientNoiseBuffer.getChannelData(0);
  for (let index = 0; index < noise.length; index += 1) {
    noise[index] = Math.random() * 2 - 1;
  }
}

function startDesertAmbience() {
  if (!audioContext || !masterGain || ambientSource) return;

  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(620, audioContext.currentTime);
  filter.Q.setValueAtTime(0.45, audioContext.currentTime);

  const windGain = audioContext.createGain();
  windGain.gain.setValueAtTime(0.034, audioContext.currentTime);
  ambientLfo = audioContext.createOscillator();
  ambientLfo.frequency.setValueAtTime(0.12, audioContext.currentTime);
  ambientLfoGain = audioContext.createGain();
  ambientLfoGain.gain.setValueAtTime(0.012, audioContext.currentTime);
  ambientLfo.connect(ambientLfoGain);
  ambientLfoGain.connect(windGain.gain);

  ambientSource = audioContext.createBufferSource();
  ambientSource.buffer = ambientNoiseBuffer;
  ambientSource.loop = true;
  ambientSource.connect(filter);
  filter.connect(windGain);
  windGain.connect(masterGain);
  ambientSource.start();
  ambientLfo.start();
}

function stopDesertAmbience() {
  if (ambientSource) {
    ambientSource.stop();
    ambientSource.disconnect();
    ambientSource = null;
  }
  if (ambientLfo) {
    ambientLfo.stop();
    ambientLfo.disconnect();
    ambientLfo = null;
  }
  if (ambientLfoGain) {
    ambientLfoGain.disconnect();
    ambientLfoGain = null;
  }
}

function audioNow() {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return null;
  return audioContext.currentTime;
}

function playTone(frequency, delay, duration, peak, type = "sine") {
  const now = audioNow();
  if (now === null || !masterGain) return;

  const start = now + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(peak, start + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playNoiseBurst(duration, startFrequency, peak, endFrequency = startFrequency) {
  const now = audioNow();
  if (now === null || !masterGain || !ambientNoiseBuffer) return;

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const envelope = audioContext.createGain();
  source.buffer = ambientNoiseBuffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(startFrequency, now);
  if (endFrequency !== startFrequency) {
    filter.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  }
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(peak, now + Math.min(0.025, duration / 3));
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(masterGain);
  source.start(now);
  source.stop(now + duration + 0.02);
}

function playToggleSound() {
  playTone(680, 0, 0.22, 0.065);
}

function playFootstepSound() {
  playNoiseBurst(0.095, 780, 0.035, 430);
  playTone(108, 0, 0.075, 0.025, "triangle");
}

function playSandShiftSound() {
  playNoiseBurst(0.62, 340, 0.06, 1100);
}

function playCollisionSound() {
  playNoiseBurst(0.16, 300, 0.095, 135);
  playTone(92, 0, 0.13, 0.055, "triangle");
}

function playRelicSound() {
  [587, 784, 1175].forEach((frequency, index) => {
    playTone(frequency, index * 0.11, 0.31, 0.075, "triangle");
  });
  playNoiseBurst(0.24, 1900, 0.025, 900);
}

function playCompletionSound() {
  [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
    playTone(frequency, index * 0.12, 0.38, 0.075, "sine");
  });
}

function playFinalVictorySound() {
  [392, 523, 659, 784, 1047, 1319, 1568].forEach((frequency, index) => {
    playTone(frequency, index * 0.14, 0.52, 0.08, "triangle");
  });
  playNoiseBurst(0.9, 1200, 0.035, 3200);
}

function setSoundEnabled(enabled) {
  if (!AudioContextConstructor) return;
  soundEnabled = enabled;
  soundButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(soundEnabled));
    button.querySelector(".sound-state").textContent = button.classList.contains("header-sound")
      ? soundEnabled ? "ON" : "OFF"
      : soundEnabled ? "On" : "Off";
    if (button.classList.contains("header-sound")) {
      button.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
    }
  });
  if (!soundEnabled) {
    if (audioContext && masterGain) {
      masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
      window.setTimeout(() => {
        if (!soundEnabled) stopDesertAmbience();
      }, 240);
    }
    return;
  }

  try {
    initializeAudio();
    audioContext.resume().then(() => {
      if (!soundEnabled) return;
      startDesertAmbience();
      masterGain.gain.setTargetAtTime(0.64, audioContext.currentTime, 0.12);
      playToggleSound();
    }).catch(() => {
      setSoundEnabled(false);
      gameMessage.textContent = "Sound could not be enabled in this browser.";
    });
  } catch {
    setSoundEnabled(false);
    gameMessage.textContent = "Sound could not be enabled in this browser.";
  }
}

function startGame(level = selectedLevel, { resetScore = true } = {}) {
  const levelIndex = levels.indexOf(level);
  if (levelIndex === -1 || levelIndex + 1 > unlockedLevel) {
    progressStatus.textContent = "Complete the previous level before starting this route.";
    if (!levelDialog.open) levelDialog.showModal();
    return;
  }
  selectedLevel = level;
  if (resetScore) score = 0;
  timeRemaining = getLevelTimeLimit(level) ?? 0;
  lastDisplayedSecond = Math.ceil(timeRemaining);
  loadLevel(level);
  levelStartingScore = score;
  if (stateDialog.open) stateDialog.close();
  if (levelDialog.open) levelDialog.close();
  if (mainMenu.open) mainMenu.close();
  if (tutorialDialog.open) tutorialDialog.close();
  if (level.tutorial) {
    setGameState("tutorial");
    tutorialDialog.showModal();
  } else {
    setGameState("playing");
    canvas.focus();
  }
}

function drawBackground() {
  const sky = context.createLinearGradient(0, 0, 0, scene.height);
  sky.addColorStop(0, "#e9b27b");
  sky.addColorStop(0.48, "#f4d3a0");
  sky.addColorStop(1, "#f0ca91");
  context.fillStyle = sky;
  context.fillRect(0, 0, scene.width, scene.height);

  context.fillStyle = "rgba(255, 239, 192, 0.78)";
  context.beginPath();
  context.arc(705, 116, 37, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgba(255, 244, 211, 0.2)";
  context.beginPath();
  context.arc(705, 116, 58, 0, Math.PI * 2);
  context.fill();

  drawDune("#d9a977", 218, 27, 1.1);
  drawDune("#e0ad76", 278, 37, 2.7);
  drawDune("#ce9461", 337, 34, 4.1);
  drawSandRipples();
}

function drawDune(color, baseY, amplitude, phase) {
  context.beginPath();
  context.moveTo(0, scene.height);
  context.lineTo(0, baseY);
  for (let x = 0; x <= scene.width; x += 12) {
    const y =
      baseY +
      Math.sin(x / 133 + phase) * amplitude +
      Math.sin(x / 57 + phase * 1.7) * (amplitude * 0.16);
    context.lineTo(x, y);
  }
  context.lineTo(scene.width, scene.height);
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

function drawSandRipples() {
  context.save();
  context.lineWidth = 1.2;
  for (let index = 0; index < 31; index += 1) {
    const x = (index * 137 + 22) % scene.width;
    const y = 347 + ((index * 47) % 135);
    context.strokeStyle = `rgba(255, 226, 179, ${0.12 + (index % 3) * 0.035})`;
    context.beginPath();
    context.moveTo(x - 9, y);
    context.quadraticCurveTo(x + 5, y - 4, x + 22, y);
    context.stroke();
  }
  context.restore();
}

function traceRoute() {
  context.beginPath();
  context.moveTo(routeCurves[0][0][0], routeCurves[0][0][1]);
  for (const curve of routeCurves) {
    context.bezierCurveTo(
      curve[1][0],
      curve[1][1],
      curve[2][0],
      curve[2][1],
      curve[3][0],
      curve[3][1],
    );
  }
}

function traceCurve(curve) {
  context.beginPath();
  context.moveTo(curve[0][0], curve[0][1]);
  context.bezierCurveTo(
    curve[1][0],
    curve[1][1],
    curve[2][0],
    curve[2][1],
    curve[3][0],
    curve[3][1],
  );
}

function drawPath() {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  traceRoute();
  context.strokeStyle = "rgba(111, 69, 43, 0.2)";
  context.lineWidth = 73;
  context.stroke();
  traceRoute();
  context.strokeStyle = "#dcb17a";
  context.lineWidth = 66;
  context.stroke();
  traceRoute();
  context.strokeStyle = "rgba(248, 218, 169, 0.4)";
  context.lineWidth = 2;
  context.setLineDash([3, 10]);
  context.stroke();
  context.setLineDash([]);

  for (const curve of safeConnectors) {
    traceCurve(curve);
    context.strokeStyle = "rgba(111, 69, 43, 0.18)";
    context.lineWidth = 41;
    context.stroke();
    traceCurve(curve);
    context.strokeStyle = "#dcb17a";
    context.lineWidth = 34;
    context.stroke();
    traceCurve(curve);
    context.strokeStyle = "rgba(248, 218, 169, 0.4)";
    context.lineWidth = 1.5;
    context.setLineDash([3, 9]);
    context.stroke();
    context.setLineDash([]);
  }
  context.restore();
}

function drawTileMap(time) {
  context.save();
  for (const tile of getActiveShiftingSandTiles()) {
    const { column, row } = tile;
    if (row < 9) continue;
    const x = column * tileMap.tileSize;
    const y = row * tileMap.tileSize;
    context.fillStyle = {
      safe: "rgba(216, 167, 107, 0.13)",
      warning: "rgba(234, 173, 82, 0.38)",
      shifting: "rgba(190, 117, 62, 0.34)",
      blocked: "rgba(107, 65, 46, 0.43)",
      settling: "rgba(205, 158, 105, 0.2)",
    }[tile.state];
    context.fillRect(x, y, tileMap.tileSize, tileMap.tileSize);
    context.strokeStyle = tile.state === "warning"
      ? "rgba(167, 93, 46, 0.8)"
      : "rgba(245, 204, 148, 0.48)";
    context.lineWidth = 1;
    context.strokeRect(x + 1, y + 1, tileMap.tileSize - 2, tileMap.tileSize - 2);

    if (tile.state === "shifting" || tile.state === "settling") {
      context.strokeStyle = "rgba(255, 224, 172, 0.65)";
      for (let line = 0; line < 2; line += 1) {
        const offset = Math.sin(time / 190 + column + row + line) * 3;
        const lineY = y + 11 + line * 10 + offset;
        context.beginPath();
        context.moveTo(x + 5, lineY);
        context.quadraticCurveTo(x + 15, lineY - 3, x + 26, lineY);
        context.stroke();
      }
      context.fillStyle = "rgba(255, 238, 195, 0.72)";
      context.beginPath();
      context.arc(x + 7 + ((time / 90 + row * 7) % 18), y + 26, 1.3, 0, Math.PI * 2);
      context.fill();
    } else if (tile.state === "warning") {
      const pulse = 1 + Math.sin(time / 120 + column) * 0.08;
      context.save();
      context.translate(x + 16, y + 16);
      context.scale(pulse, pulse);
      context.fillStyle = "#a85d36";
      context.beginPath();
      context.moveTo(0, -9);
      context.lineTo(9, 7);
      context.lineTo(-9, 7);
      context.closePath();
      context.fill();
      context.fillStyle = "#fff4df";
      context.font = "bold 10px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("!", 0, 2);
      context.restore();
    } else if (tile.state === "blocked") {
      context.strokeStyle = "rgba(94, 51, 37, 0.75)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x + 8, y + 8);
      context.lineTo(x + 24, y + 24);
      context.moveTo(x + 24, y + 8);
      context.lineTo(x + 8, y + 24);
      context.stroke();
    }
  }
  context.restore();
}

function drawMainSanctuary() {
  context.save();
  context.fillStyle = "rgba(104, 61, 38, 0.2)";
  context.beginPath();
  context.ellipse(795, 343, 127, 17, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#a76d49";
  context.fillRect(711, 238, 180, 103);
  context.fillStyle = "#bc8155";
  context.beginPath();
  context.moveTo(699, 241);
  context.lineTo(719, 213);
  context.lineTo(770, 218);
  context.lineTo(799, 185);
  context.lineTo(832, 216);
  context.lineTo(882, 212);
  context.lineTo(901, 241);
  context.closePath();
  context.fill();

  context.fillStyle = "#d09a68";
  context.fillRect(704, 237, 193, 9);
  context.fillRect(716, 250, 171, 4);

  context.fillStyle = "#76513e";
  context.beginPath();
  context.moveTo(778, 341);
  context.lineTo(778, 288);
  context.quadraticCurveTo(801, 253, 824, 288);
  context.lineTo(824, 341);
  context.closePath();
  context.fill();

  for (const x of [731, 759, 843, 871]) {
    context.fillStyle = "#845a41";
    context.fillRect(x, 254, 13, 87);
    context.fillStyle = "#d0a071";
    context.fillRect(x - 4, 250, 21, 7);
    context.fillRect(x - 3, 338, 19, 5);
    context.fillStyle = "rgba(238, 195, 143, 0.3)";
    context.fillRect(x + 2, 261, 2, 69);
  }

  context.fillStyle = "#c18a5d";
  context.fillRect(700, 341, 207, 9);
  context.fillStyle = "#a36d4b";
  context.fillRect(720, 350, 169, 5);

  context.strokeStyle = "rgba(101, 63, 43, 0.45)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(719, 228);
  context.lineTo(728, 219);
  context.lineTo(725, 231);
  context.moveTo(861, 223);
  context.lineTo(856, 232);
  context.lineTo(863, 238);
  context.stroke();
  context.restore();
}

function drawBrokenArch() {
  context.save();
  context.fillStyle = "rgba(104, 61, 38, 0.15)";
  context.beginPath();
  context.ellipse(425, 349, 83, 11, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#b17a52";
  context.fillRect(365, 286, 17, 64);
  context.fillRect(466, 277, 17, 73);
  context.fillRect(356, 281, 35, 9);
  context.fillRect(458, 272, 35, 9);

  context.fillStyle = "#bd875c";
  context.beginPath();
  context.moveTo(367, 282);
  context.lineTo(374, 256);
  context.lineTo(412, 244);
  context.lineTo(451, 257);
  context.lineTo(476, 249);
  context.lineTo(485, 278);
  context.lineTo(466, 279);
  context.lineTo(457, 267);
  context.lineTo(414, 256);
  context.lineTo(382, 269);
  context.lineTo(382, 284);
  context.closePath();
  context.fill();

  context.fillStyle = "#7b553f";
  context.beginPath();
  context.moveTo(398, 350);
  context.lineTo(398, 311);
  context.quadraticCurveTo(424, 276, 450, 311);
  context.lineTo(450, 350);
  context.closePath();
  context.fill();
  context.fillStyle = "rgba(241, 197, 146, 0.3)";
  context.fillRect(369, 292, 3, 50);
  context.fillRect(470, 284, 3, 59);

  context.strokeStyle = "#895d40";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(378, 263);
  context.lineTo(388, 259);
  context.lineTo(385, 270);
  context.stroke();
  context.restore();
}

function drawObelisk() {
  context.save();
  context.fillStyle = "rgba(100, 61, 39, 0.15)";
  context.beginPath();
  context.ellipse(169, 346, 39, 9, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#a6724e";
  context.beginPath();
  context.moveTo(150, 341);
  context.lineTo(155, 282);
  context.lineTo(169, 251);
  context.lineTo(184, 282);
  context.lineTo(189, 341);
  context.closePath();
  context.fill();
  context.fillStyle = "#d1a071";
  context.beginPath();
  context.moveTo(169, 251);
  context.lineTo(184, 282);
  context.lineTo(189, 341);
  context.lineTo(169, 341);
  context.closePath();
  context.fill();
  context.fillStyle = "#845a3e";
  context.fillRect(147, 339, 46, 7);

  context.strokeStyle = "rgba(100, 61, 39, 0.55)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(169, 272);
  context.lineTo(164, 289);
  context.lineTo(171, 297);
  context.lineTo(167, 312);
  context.stroke();
  context.restore();
}

function drawFinalRelicAltar() {
  context.save();
  context.fillStyle = "rgba(91, 52, 33, 0.22)";
  context.beginPath();
  context.ellipse(169, 392, 40, 8, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#79543c";
  context.beginPath();
  context.moveTo(137, 376);
  context.lineTo(201, 376);
  context.lineTo(195, 386);
  context.lineTo(143, 386);
  context.closePath();
  context.fill();
  context.fillStyle = "#c08b5b";
  context.beginPath();
  context.moveTo(143, 370);
  context.lineTo(195, 370);
  context.lineTo(201, 376);
  context.lineTo(137, 376);
  context.closePath();
  context.fill();
  context.fillStyle = "#d5a26c";
  context.fillRect(148, 387, 42, 4);
  context.fillStyle = "#a8734c";
  context.fillRect(151, 348, 36, 5);
  context.fillRect(155, 353, 28, 5);

  context.strokeStyle = "rgba(247, 215, 151, 0.8)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(169, 371, 12, Math.PI * 1.08, Math.PI * 1.92);
  context.moveTo(165, 371);
  context.lineTo(169, 367);
  context.lineTo(173, 371);
  context.stroke();
  context.restore();
}

function drawRuins() {
  if (selectedLevel.id === "temple") {
    drawAncientTemple();
    return;
  }
  drawObelisk();
  drawBrokenArch();
  drawMainSanctuary();
}

function drawAncientTemple() {
  context.save();
  context.fillStyle = "rgba(91, 52, 33, 0.22)";
  context.beginPath();
  context.ellipse(608, 354, 111, 16, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#986444";
  context.fillRect(512, 264, 192, 88);
  context.fillStyle = "#b17a50";
  context.beginPath();
  context.moveTo(500, 267);
  context.lineTo(516, 237);
  context.lineTo(700, 237);
  context.lineTo(716, 267);
  context.closePath();
  context.fill();
  context.fillStyle = "#d0a071";
  context.fillRect(507, 264, 202, 7);
  context.fillRect(518, 252, 180, 5);

  context.fillStyle = "#a8734c";
  context.fillRect(512, 344, 96, 12);
  context.fillRect(640, 344, 64, 12);
  context.fillStyle = "#c18a5d";
  context.fillRect(576, 356, 96, 7);
  context.fillRect(584, 363, 80, 7);
  context.fillRect(592, 370, 64, 7);

  context.fillStyle = "#714b37";
  context.beginPath();
  context.moveTo(608, 352);
  context.lineTo(608, 300);
  context.quadraticCurveTo(624, 276, 640, 300);
  context.lineTo(640, 352);
  context.closePath();
  context.fill();
  context.fillStyle = "rgba(43, 35, 29, 0.42)";
  context.fillRect(642, 319, 34, 33);
  context.fillStyle = "rgba(244, 200, 129, 0.55)";
  context.fillRect(642, 319, 2, 33);

  for (const x of [530, 558, 676]) {
    context.fillStyle = "#80563c";
    context.fillRect(x, 273, 13, 70);
    context.fillStyle = "#d2a071";
    context.fillRect(x - 4, 269, 21, 6);
    context.fillRect(x - 3, 340, 19, 5);
    context.fillStyle = "rgba(244, 205, 157, 0.34)";
    context.fillRect(x + 2, 281, 2, 52);
  }

  context.strokeStyle = "rgba(92, 56, 38, 0.52)";
  context.lineWidth = 1.5;
  for (const x of [550, 574, 652, 668]) {
    context.beginPath();
    context.moveTo(x, 281);
    context.lineTo(x + 4, 286);
    context.lineTo(x, 291);
    context.lineTo(x - 4, 286);
    context.closePath();
    context.stroke();
  }
  context.restore();
}

function drawRockCluster(x, y, size, shade = "#a87551") {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  context.fillStyle = "rgba(92, 56, 37, 0.18)";
  context.beginPath();
  context.ellipse(0, 3, 27, 7, 0, 0, Math.PI * 2);
  context.fill();

  const rocks = [
    { x: -18, y: -3, w: 17, h: 13 },
    { x: 0, y: -8, w: 23, h: 18 },
    { x: 19, y: -1, w: 15, h: 11 },
  ];
  for (const rock of rocks) {
    context.fillStyle = shade;
    context.beginPath();
    context.moveTo(rock.x - rock.w, rock.y + rock.h / 2);
    context.lineTo(rock.x - rock.w * 0.62, rock.y - rock.h * 0.4);
    context.lineTo(rock.x - rock.w * 0.05, rock.y - rock.h);
    context.lineTo(rock.x + rock.w * 0.65, rock.y - rock.h * 0.52);
    context.lineTo(rock.x + rock.w, rock.y + rock.h / 2);
    context.closePath();
    context.fill();

    context.fillStyle = "rgba(241, 195, 139, 0.3)";
    context.beginPath();
    context.moveTo(rock.x - rock.w * 0.62, rock.y - rock.h * 0.4);
    context.lineTo(rock.x - rock.w * 0.05, rock.y - rock.h);
    context.lineTo(rock.x + rock.w * 0.14, rock.y + rock.h * 0.05);
    context.lineTo(rock.x - rock.w * 0.35, rock.y + rock.h * 0.12);
    context.closePath();
    context.fill();
  }
  context.restore();
}

function drawRockField() {
  drawRockCluster(77, 383, 0.83, "#a87551");
  drawRockCluster(213, 358, 0.7, "#b47e57");
  drawRockCluster(344, 448, 0.92, "#9d6c4b");
  drawRockCluster(471, 372, 0.67, "#ad7954");
  drawRockCluster(638, 435, 0.88, "#a57351");
  drawRockCluster(911, 388, 1.04, "#a16d4b");
  if (selectedLevel.id === "obelisk-road") {
    drawRockCluster(242, 368, 0.68, "#a87551");
  }
  if (selectedLevel.id !== "temple") {
    drawRockCluster(597, 311, 0.62, "#b98258");
    drawRockCluster(896, 220, 0.58, "#b98258");
  }
}

function drawMovingBlockers() {
  for (const blocker of getActiveMovingBlockers()) {
    const bounds = getBlockerBounds(blocker);
    const occupiedByPlayer = circleIntersectsRect(
      player.x,
      player.y + 8,
      playerCollisionRadius,
      bounds.left,
      bounds.top,
      bounds.right,
      bounds.bottom,
    );
    const solid = isBlockerInActivePhase(blocker) && !occupiedByPlayer;
    context.save();
    if (!solid) {
      context.globalAlpha = 0.48;
      context.strokeStyle = "#fff0c7";
      context.lineWidth = 1.5;
      context.setLineDash([4, 3]);
      context.strokeRect(
        bounds.left + 1,
        bounds.top + 1,
        blocker.width - 2,
        blocker.height - 2,
      );
      context.restore();
      continue;
    }
    context.fillStyle = "rgba(83, 53, 37, 0.22)";
    context.beginPath();
    context.ellipse(
      blocker.x,
      bounds.bottom + 3,
      blocker.width * 0.8,
      4,
      0,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.fillStyle = "#79543d";
    context.fillRect(bounds.left, bounds.top, blocker.width, blocker.height);
    context.fillStyle = "#b17b51";
    context.fillRect(bounds.left + 3, bounds.top + 3, blocker.width - 6, blocker.height - 6);
    context.strokeStyle = "rgba(82, 54, 38, 0.75)";
    context.lineWidth = 1;
    context.strokeRect(bounds.left + 1, bounds.top + 1, blocker.width - 2, blocker.height - 2);
    context.beginPath();
    context.moveTo(bounds.left + 4, blocker.y);
    context.lineTo(bounds.right - 4, blocker.y);
    context.moveTo(blocker.x, bounds.top + 4);
    context.lineTo(blocker.x, bounds.bottom - 4);
    context.stroke();
    context.restore();
  }
}

function drawRelic(relic, time, index) {
  if (!relic.active || relic.collected) return;

  const pulse = 1 + Math.sin(time / 300 + index * 1.8) * 0.08;
  const bob = Math.sin(time / 460 + index * 1.4) * 2;
  context.save();
  context.translate(relic.x, relic.y);

  context.fillStyle = "rgba(87, 52, 33, 0.24)";
  context.beginPath();
  context.ellipse(0, 14, 14, 4, 0, 0, Math.PI * 2);
  context.fill();

  context.translate(0, bob);
  context.scale(pulse, pulse);

  const glow = context.createRadialGradient(0, -1, 2, 0, -1, 30);
  glow.addColorStop(0, "rgba(255, 236, 173, 0.76)");
  glow.addColorStop(0.35, "rgba(255, 208, 112, 0.28)");
  glow.addColorStop(1, "rgba(255, 195, 86, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, -1, 30, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.rotate(time / 2600 + index);
  context.strokeStyle = "rgba(255, 232, 161, 0.68)";
  context.lineWidth = 1;
  for (let ray = 0; ray < 8; ray += 1) {
    context.rotate(Math.PI / 4);
    context.beginPath();
    context.moveTo(0, -18);
    context.lineTo(0, -22 - (ray % 2) * 2);
    context.stroke();
  }
  context.restore();

  context.fillStyle = "#795038";
  context.strokeStyle = "#f4d28a";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, -1, 15, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.fillStyle = "#c78642";
  context.beginPath();
  context.ellipse(-5, 0, 6, 8, -0.22, 0, Math.PI * 2);
  context.ellipse(5, 0, 6, 8, 0.22, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#f3d48e";
  context.lineWidth = 1;
  context.stroke();

  context.fillStyle = "#a75e35";
  context.strokeStyle = "#f5d992";
  context.lineWidth = 1.5;
  context.beginPath();
  context.ellipse(0, 1, 4.2, 9.5, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.fillStyle = "#e6b964";
  context.beginPath();
  context.arc(0, -8, 3.5, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#f3d48e";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-2, -10);
  context.quadraticCurveTo(-5, -14, -7, -13);
  context.moveTo(2, -10);
  context.quadraticCurveTo(5, -14, 7, -13);
  context.stroke();

  context.strokeStyle = "rgba(255, 235, 174, 0.9)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-2, -3);
  context.lineTo(2, -3);
  context.moveTo(-2.5, 1);
  context.lineTo(2.5, 1);
  context.moveTo(-2, 5);
  context.lineTo(2, 5);
  context.stroke();

  context.fillStyle = "#8bb5a1";
  context.strokeStyle = "#e2d29a";
  context.beginPath();
  context.arc(0, -1, 2.2, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.restore();
}

function drawPlayer() {
  const stride = player.moving ? Math.sin(player.walkTime) * 4 : 0;
  const bounce = player.moving ? Math.abs(Math.sin(player.walkTime * 2)) * 1.2 : 0;
  const bump = player.bump > 0 ? Math.sin((player.bump / 0.18) * Math.PI) * 2.5 : 0;

  context.save();
  context.translate(
    player.x - player.bumpX * bump,
    player.y - bounce - player.bumpY * bump,
  );
  if (player.direction === "left") context.scale(-1, 1);

  context.fillStyle = "rgba(86, 54, 34, 0.23)";
  context.beginPath();
  context.ellipse(0, 13 + bounce, 14, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#604333";
  context.lineWidth = 3.5;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-4, 4);
  context.lineTo(-5 - stride, 12);
  context.moveTo(4, 4);
  context.lineTo(5 + stride, 12);
  context.stroke();
  context.fillStyle = "#5d4031";
  context.beginPath();
  context.ellipse(-5 - stride, 12, 3.5, 2, 0, 0, Math.PI * 2);
  context.ellipse(5 + stride, 12, 3.5, 2, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#bd8158";
  context.beginPath();
  context.moveTo(-7, -5);
  context.quadraticCurveTo(0, -9, 7, -5);
  context.lineTo(8, 5);
  context.lineTo(5, 9);
  context.lineTo(-5, 9);
  context.lineTo(-8, 5);
  context.closePath();
  context.fill();

  context.fillStyle = "#ead9bc";
  context.beginPath();
  context.moveTo(-5, -5);
  context.lineTo(0, -7);
  context.lineTo(5, -5);
  context.lineTo(4, 4);
  context.lineTo(0, 7);
  context.lineTo(-4, 4);
  context.closePath();
  context.fill();

  context.strokeStyle = "#ead9bc";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-6, -3);
  context.lineTo(-8 - stride * 0.45, 3);
  context.moveTo(6, -3);
  context.lineTo(8 + stride * 0.45, 3);
  context.stroke();

  context.fillStyle = "#754b36";
  context.beginPath();
  context.ellipse(0, -12, 5.8, 6.6, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#d8a27a";
  context.beginPath();
  context.ellipse(0, -10.8, 4.4, 5.2, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#a85d40";
  context.beginPath();
  context.ellipse(0, -16, 5.6, 3.3, 0, 0, Math.PI * 2);
  context.fill();
  context.fillRect(-8, -14, 16, 2.5);

  if (player.direction === "down") {
    context.fillStyle = "#4a352b";
    context.beginPath();
    context.arc(-2, -11, 0.65, 0, Math.PI * 2);
    context.arc(2, -11, 0.65, 0, Math.PI * 2);
    context.fill();
  } else if (player.direction === "right") {
    context.fillStyle = "#e5b184";
    context.beginPath();
    context.moveTo(3, -12);
    context.lineTo(8, -10);
    context.lineTo(3, -8);
    context.closePath();
    context.fill();
    context.fillStyle = "#4a352b";
    context.beginPath();
    context.arc(2, -12, 0.65, 0, Math.PI * 2);
    context.fill();
  } else if (player.direction === "up") {
    context.fillStyle = "#754b36";
    context.beginPath();
    context.arc(0, -10, 4.5, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = "#d18b58";
    context.beginPath();
    context.arc(0, -15, 5.5, Math.PI, Math.PI * 2);
    context.fill();
  }

  context.strokeStyle = "rgba(113, 77, 52, 0.7)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(-3, 5);
  context.lineTo(3, 5);
  context.stroke();
  context.restore();
}

function update(delta) {
  updateCollectionEffects(delta);
  updateWorldEffects(delta);
  player.bump = Math.max(0, player.bump - delta);
  collisionFeedbackCooldown = Math.max(0, collisionFeedbackCooldown - delta);
  if (gameState !== "playing") return;
  if (selectedLevel.timeLimit !== null) {
    timeRemaining = Math.max(0, timeRemaining - delta);
    const displayedSecond = Math.ceil(timeRemaining);
    if (displayedSecond !== lastDisplayedSecond) {
      lastDisplayedSecond = displayedSecond;
      hudTimer.textContent = formatTime(timeRemaining);
    }
    if (timeRemaining <= 0) {
      setGameState("game-over");
      showStateDialog("game-over");
      return;
    }
  }

  updateShiftingSand(delta);
  updateMovingBlockers(delta);
  let dx = 0;
  let dy = 0;

  if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
  if (keys.has("arrowright") || keys.has("d")) dx += 1;
  if (keys.has("arrowup") || keys.has("w")) dy -= 1;
  if (keys.has("arrowdown") || keys.has("s")) dy += 1;

  if (dx !== 0 || dy !== 0) {
    player.direction =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0 ? "right" : "left"
        : dy > 0 ? "down" : "up";
    const length = Math.hypot(dx, dy);
    const terrain = getTileAtPosition(player.x, player.y + 8);
    const speedMultiplier = {
      warning: 0.68,
      shifting: 0.42,
      settling: 0.82,
    }[terrain] ?? 1;
    const speed = player.speed * speedMultiplier;
    const previousX = player.x;
    const previousY = player.y;
    const nextX = Math.max(
      movementBounds.left,
      Math.min(movementBounds.right, player.x + (dx / length) * speed * delta),
    );
    const nextY = Math.max(
      movementBounds.top,
      Math.min(movementBounds.bottom, player.y + (dy / length) * speed * delta),
    );

    let blockedX = false;
    let blockedY = false;
    if (nextX !== player.x) {
      if (!isPlayerPathBlocked(nextX, player.y)) player.x = nextX;
      else blockedX = true;
    }
    if (nextY !== player.y) {
      if (!isPlayerPathBlocked(player.x, nextY)) player.y = nextY;
      else blockedY = true;
    }
    reportCollision(blockedX, blockedY, dx, dy);
    player.moving = player.x !== previousX || player.y !== previousY;
    if (player.moving) {
      player.walkTime += delta * 11;
      footstepSoundElapsed += delta;
      footstepDustElapsed += delta;
      if (footstepSoundElapsed >= 0.36) {
        playFootstepSound();
        footstepSoundElapsed = 0;
      }
      if (footstepDustElapsed >= 0.12) {
        spawnFootstepDust();
        footstepDustElapsed = 0;
      }
    } else {
      footstepSoundElapsed = 0;
      footstepDustElapsed = 0;
    }
  } else {
    player.moving = false;
    footstepSoundElapsed = 0;
    footstepDustElapsed = 0;
  }

  activeRelics().forEach((relic, index) => {
    if (
      !relic.collected &&
      circlesOverlap(
        player.x,
        player.y + 8,
        playerCollisionRadius,
        relic.x,
        relic.y,
        relicCollisionRadius,
      )
    ) {
      collectRelic(relic, index);
    }
  });
}

function render(time) {
  animationFrameId = null;
  if (document.hidden) {
    previousTime = null;
    updateAccumulator = 0;
    return;
  }

  const delta = previousTime === null
    ? 0
    : Math.min(Math.max((time - previousTime) / 1000, 0), 0.05);
  previousTime = time;
  if (gameState === "playing" || hasActiveEffects()) {
    updateAccumulator = Math.min(updateAccumulator + delta, fixedUpdateStep * 3);
    while (updateAccumulator >= fixedUpdateStep) {
      update(fixedUpdateStep);
      updateAccumulator -= fixedUpdateStep;
      if (gameState !== "playing" && !hasActiveEffects()) {
        updateAccumulator = 0;
        break;
      }
    }
  } else {
    updateAccumulator = 0;
  }

  const shouldContinue = gameState === "playing" || hasActiveEffects();
  if (canvasDirty || shouldContinue) {
    drawScene(time);
    canvasDirty = false;
  }
  if (shouldContinue) scheduleRender();
}

function drawScene(time) {
  drawBackground();
  drawTileMap(time);
  drawPath();
  drawRuins();
  drawRockField();
  if (selectedLevel.id === "obelisk-road") drawFinalRelicAltar();
  drawMovingBlockers();
  activeRelics().forEach((relic, index) => drawRelic(relic, time, index));
  drawPlayer();
  drawCollectionEffects();
  drawWorldEffects();
}

function hasActiveEffects() {
  return (
    collectionEffects.rings.length > 0 ||
    collectionEffects.sparks.length > 0 ||
    collectionEffects.labels.length > 0 ||
    worldEffects.particles.length > 0 ||
    worldEffects.rings.length > 0 ||
    player.bump > 0
  );
}

function scheduleRender() {
  if (animationFrameId === null && !document.hidden) {
    animationFrameId = window.requestAnimationFrame(render);
  }
}

function keyDown(event) {
  const key = event.key.toLowerCase();
  if (gameState === "playing" && (key === "escape" || key === "p")) {
    event.preventDefault();
    pauseGame();
    return;
  }
  if (
    gameState === "playing" &&
    ["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"].includes(key)
  ) {
    event.preventDefault();
    keys.add(key);
  }
}

function keyUp(event) {
  keys.delete(event.key.toLowerCase());
}

function pressTouchDirection(event) {
  if (gameState !== "playing" || event.button !== 0) return;
  event.preventDefault();
  const button = event.currentTarget;
  const key = button.dataset.touchDirection;
  touchPointerKeys.set(event.pointerId, { key, button });
  keys.add(key);
  button.classList.add("is-pressed");
  button.setPointerCapture(event.pointerId);
}

function releaseTouchDirection(event) {
  const activePointer = touchPointerKeys.get(event.pointerId);
  if (!activePointer) return;
  touchPointerKeys.delete(event.pointerId);
  if (![...touchPointerKeys.values()].some(({ key }) => key === activePointer.key)) {
    keys.delete(activePointer.key);
  }
  if (![...touchPointerKeys.values()].some(({ button }) => button === activePointer.button)) {
    activePointer.button.classList.remove("is-pressed");
  }
}

function handleVisibilityChange() {
  clearMovementInput();
  previousTime = null;
  updateAccumulator = 0;
  if (document.hidden) {
    if (gameState === "playing") pauseGame();
    return;
  }
  requestCanvasRender();
}

const canvasResizeObserver = "ResizeObserver" in window
  ? new ResizeObserver(resizeCanvas)
  : null;
if (canvasResizeObserver) canvasResizeObserver.observe(canvas);
window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", keyDown);
window.addEventListener("keyup", keyUp);
window.addEventListener("blur", clearMovementInput);
document.addEventListener("visibilitychange", handleVisibilityChange);
touchDirectionButtons.forEach((button) => {
  button.addEventListener("pointerdown", pressTouchDirection);
  button.addEventListener("pointerup", releaseTouchDirection);
  button.addEventListener("pointercancel", releaseTouchDirection);
  button.addEventListener("lostpointercapture", releaseTouchDirection);
});

document.querySelector("#play-button").addEventListener("click", () => startGame());
document.querySelector("#level-select-button").addEventListener("click", () => {
  updateLevelSelection();
  levelDialog.showModal();
});
document.querySelector("#how-to-play-button").addEventListener("click", () => {
  instructionsDialog.showModal();
});
document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    button.closest("dialog").close();
    requestCanvasRender();
  });
});
document.querySelectorAll("[data-level-id]").forEach((button) => {
  button.addEventListener("click", () => {
    const level = levels.find((item) => item.id === button.dataset.levelId);
    if (!level) return;
    startGame(level);
  });
});
pauseButton.addEventListener("click", pauseGame);
tutorialStartButton.addEventListener("click", beginTutorial);
statePrimary.addEventListener("click", handleStatePrimaryAction);
stateSecondary.addEventListener("click", returnToMenu);
stateDialog.addEventListener("cancel", (event) => event.preventDefault());
tutorialDialog.addEventListener("cancel", (event) => event.preventDefault());
soundButtons.forEach((button) => {
  button.addEventListener("click", () => setSoundEnabled(!soundEnabled));
});
[levelDialog, instructionsDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
      requestCanvasRender();
    }
  });
});
mainMenu.addEventListener("cancel", (event) => event.preventDefault());
if (!AudioContextConstructor) {
  soundButtons.forEach((button) => {
    button.disabled = true;
    button.querySelector(".sound-state").textContent = "Unavailable";
  });
}

updateLevelSelection();
resizeCanvas();
setGameState("menu");
mainMenu.showModal();
document.querySelector("#play-button").focus();
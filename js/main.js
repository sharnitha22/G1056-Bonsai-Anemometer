
// G1056 - BONSAI ANEMOMETER
// PHASE 16: Guided Level 1
// PHASE 17: Advanced Level 2
// Includes Phases 11-15 gameplay systems

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

const levelNumberElement = document.getElementById("levelNumber");
const movesLeftElement = document.getElementById("movesLeft");
const windStatusElement = document.getElementById("windStatus");
const gameMessageElement = document.getElementById("gameMessage");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const ROTATION_STEP = 30;
const TARGET_WIND_SPEED = 4.0;

let currentLevel = 1;
let selectedTowerIndex = 0;
let movesLeft = 12;
let gameWon = false;
let gameLost = false;

let towers = [];
let refundedTowers = new Set();

const clouds = [
    { x: 100, y: 80, speed: 0.25, size: 1 },
    { x: 420, y: 110, speed: 0.18, size: 0.8 },
    { x: 750, y: 65, speed: 0.22, size: 1.1 }
];

const levelSettings = {
    1: {
        moves: 12,
        title: "Guided Starter",
        description: "Learn to balance three wind towers.",
        towers: [
            { x: 220, y: 350, angle: 0, name: "TOWER 1", knotAngles: [] },
            { x: 480, y: 280, angle: 90, name: "TOWER 2", knotAngles: [60] },
            { x: 750, y: 350, angle: 270, name: "TOWER 3", knotAngles: [] }
        ]
    },

    2: {
        moves: 9,
        title: "Advanced Wind Challenge",
        description: "Balance four towers while avoiding branch knots.",
        towers: [
            { x: 130, y: 350, angle: 30, name: "TOWER 1", knotAngles: [] },
            { x: 360, y: 280, angle: 90, name: "TOWER 2", knotAngles: [60] },
            { x: 610, y: 280, angle: 270, name: "TOWER 3", knotAngles: [240] },
            { x: 840, y: 350, angle: 330, name: "TOWER 4", knotAngles: [] }
        ]
    }
};

// ---------- LEVEL SETUP ----------

function loadLevel(level) {
    currentLevel = level;

    const settings = levelSettings[level];

    towers = settings.towers.map(tower => ({
        ...tower,
        windSpeed: calculateWindSpeed(tower.angle)
    }));

    selectedTowerIndex = 0;
    movesLeft = settings.moves;

    refundedTowers = new Set();

    gameWon = false;
    gameLost = false;

    levelNumberElement.textContent = currentLevel;
    movesLeftElement.textContent = movesLeft;
    windStatusElement.textContent = "NOT BALANCED";

    startButton.textContent = "Start Game";

    if (level === 1) {
        gameMessageElement.textContent =
            "WELCOME! Select Tower 2 and press Q three times. Select Tower 3 and press E three times.";
    } else {
        gameMessageElement.textContent =
            "ADVANCED LEVEL! Four towers, 9 moves. Avoid the branch knots and balance every gauge.";
    }

    updateWindInformation();
}

function restartGame() {
    loadLevel(currentLevel);
}

// ---------- ANGLE AND OBSTACLE HELPERS ----------

function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

function isKnotAngle(tower, angle) {
    return tower.knotAngles.includes(normalizeAngle(angle));
}

// ---------- ROTOR CONTROLS ----------

function rotateSelectedTower(direction) {
    if (gameWon || gameLost) return;

    if (movesLeft <= 0) {
        loseGame();
        return;
    }

    const tower = towers[selectedTowerIndex];

    const nextAngle = normalizeAngle(
        tower.angle + direction * ROTATION_STEP
    );

    // A branch knot blocks this rotor position.
    if (isKnotAngle(tower, nextAngle)) {
        gameMessageElement.textContent =
            "BRANCH KNOT! That angle is blocked. Try the opposite direction.";
        return;
    }

    movesLeft--;
    tower.angle = nextAngle;

    const speed = calculateWindSpeed(tower.angle);

    // Refund one move when this tower first reaches the exact target.
    if (
        Math.abs(speed - TARGET_WIND_SPEED) < 0.001 &&
        !refundedTowers.has(selectedTowerIndex)
    ) {
        refundedTowers.add(selectedTowerIndex);
        movesLeft++;

        gameMessageElement.textContent =
            tower.name + " reached the exact target! One move refunded.";
    } else {
        gameMessageElement.textContent =
            tower.name + " rotated to " + tower.angle + " degrees.";
    }

    updateWindInformation();
}

// ---------- KEYBOARD INPUT ----------

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["1", "2", "3", "4", "q", "e"].includes(key)) {
        event.preventDefault();
    }

    if (key === "1" && towers.length >= 1) selectedTowerIndex = 0;
    if (key === "2" && towers.length >= 2) selectedTowerIndex = 1;
    if (key === "3" && towers.length >= 3) selectedTowerIndex = 2;
    if (key === "4" && towers.length >= 4) selectedTowerIndex = 3;

    if (key === "q" && !event.repeat) {
        rotateSelectedTower(-1);
    }

    if (key === "e" && !event.repeat) {
        rotateSelectedTower(1);
    }

    updateWindInformation();
});

// ---------- MOUSE INPUT ----------

canvas.addEventListener("click", function(event) {
    const rect = canvas.getBoundingClientRect();

    const mouseX = (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const mouseY = (event.clientY - rect.top) *
        (canvas.height / rect.height);

    towers.forEach((tower, index) => {
        const rotorY = tower.y - 75;

        const distance = Math.hypot(
            mouseX - tower.x,
            mouseY - rotorY
        );

        if (distance < 65) {
            selectedTowerIndex = index;

            gameMessageElement.textContent =
                tower.name + " selected. Use Q or E to rotate.";

            updateWindInformation();
        }
    });
});

// ---------- BUTTONS ----------

startButton.addEventListener("click", function() {
    if (gameWon && currentLevel === 1) {
        loadLevel(2);
        return;
    }

    if (gameWon && currentLevel === 2) {
        gameMessageElement.textContent =
            "Congratulations! You completed both adventure levels.";
        return;
    }

    if (gameLost) {
        restartGame();
        return;
    }

    gameMessageElement.textContent =
        "Game active! Balance every wind gauge to complete this level.";
});

restartButton.addEventListener("click", restartGame);

// ---------- WIN AND LOSE ----------

function winGame() {
    gameWon = true;
    windStatusElement.textContent = "BALANCED";

    if (currentLevel === 1) {
        gameMessageElement.textContent =
            "LEVEL 1 COMPLETE! Click Start Game to unlock the advanced Level 2.";
        startButton.textContent = "Unlock Level 2";
    } else {
        gameMessageElement.textContent =
            "VICTORY! You completed Level 2 and mastered the Bonsai Anemometer!";
        startButton.textContent = "Completed!";
    }
}

function loseGame() {
    gameLost = true;

    windStatusElement.textContent = "FAILED";

    gameMessageElement.textContent =
        "OUT OF MOVES! Click Restart to try this level again.";
}

// ---------- WIND INFORMATION ----------

function updateWindInformation() {
    if (!towers.length) return;

    const result = getWindStatus(towers);

    result.speeds.forEach((speed, index) => {
        towers[index].windSpeed = speed;
    });

    levelNumberElement.textContent = currentLevel;
    movesLeftElement.textContent = movesLeft;

    if (result.allEqual) {
        if (!gameWon) {
            winGame();
        }
        return;
    }

    if (gameLost) return;

    windStatusElement.textContent = "NOT BALANCED";

    if (movesLeft <= 0) {
        loseGame();
    }
}

// ---------- BACKGROUND ----------

function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);

    sky.addColorStop(0, "#9bd8df");
    sky.addColorStop(1, "#e2efc9");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Sun
    ctx.fillStyle = "#ffe58a";
    ctx.beginPath();
    ctx.arc(830, 95, 38, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;

        if (cloud.x > GAME_WIDTH + 70) {
            cloud.x = -70;
        }

        drawCloud(cloud.x, cloud.y, cloud.size);
    });

    // Hills
    ctx.fillStyle = "#8dbb85";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(220, 170, 420, 300);
    ctx.quadraticCurveTo(690, 160, 960, 290);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.fill();

    // Ground
    ctx.fillStyle = "#547b45";
    ctx.fillRect(0, 420, GAME_WIDTH, 120);

    // Terraces
    drawTerrace(20, 355, 300, 35);
    drawTerrace(300, 285, 370, 35);
    drawTerrace(625, 355, 315, 35);

    // Trees
    drawTree(70, 350, 0.7);
    drawTree(390, 280, 0.7);
    drawTree(850, 350, 0.8);

    drawFlowers();
}

function drawCloud(x, y, scale) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";

    ctx.beginPath();
    ctx.arc(x, y, 20 * scale, 0, Math.PI * 2);
    ctx.arc(x + 23 * scale, y - 10 * scale, 25 * scale, 0, Math.PI * 2);
    ctx.arc(x + 48 * scale, y, 19 * scale, 0, Math.PI * 2);
    ctx.fill();
}

function drawTerrace(x, y, width, height) {
    ctx.fillStyle = "#815d3d";
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = "#4c783f";
    ctx.fillRect(x, y, width, 9);

    ctx.strokeStyle = "#a77a4c";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
}

function drawTree(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#68452d";
    ctx.fillRect(-7, -65, 14, 65);

    ctx.strokeStyle = "#68452d";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(-25, -58);
    ctx.moveTo(0, -45);
    ctx.lineTo(25, -70);
    ctx.stroke();

    ctx.fillStyle = "#286b43";

    ctx.beginPath();
    ctx.arc(-25, -65, 23, 0, Math.PI * 2);
    ctx.arc(0, -85, 28, 0, Math.PI * 2);
    ctx.arc(26, -78, 23, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawFlowers() {
    for (let i = 0; i < 18; i++) {
        const x = 25 + i * 53;
        const y = 440 + (i % 3) * 18;

        ctx.fillStyle = i % 2 === 0 ? "#f4d6e8" : "#fff0a8";

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ---------- ANEMOMETER TOWERS ----------

function drawTower(tower, index) {
    const rotorY = tower.y - 75;
    const isSelected = index === selectedTowerIndex;

    if (isSelected) {
        ctx.strokeStyle = "#ffcf45";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.arc(tower.x, rotorY, 53, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Pole
    ctx.fillStyle = "#604832";
    ctx.fillRect(tower.x - 6, rotorY, 12, 105);

    // Base
    ctx.fillStyle = "#493c2e";
    ctx.fillRect(tower.x - 25, tower.y + 25, 50, 12);

    // Rotor
    ctx.save();
    ctx.translate(tower.x, rotorY);
    ctx.rotate(tower.angle * Math.PI / 180);

    ctx.strokeStyle = "#e6e9e2";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -34);
        ctx.stroke();

        ctx.fillStyle = "#d9e3e1";

        ctx.beginPath();
        ctx.ellipse(0, -39, 10, 16, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();

    // Rotor centre
    ctx.fillStyle = "#e4b94e";

    ctx.beginPath();
    ctx.arc(tower.x, rotorY, 9, 0, Math.PI * 2);
    ctx.fill();

    drawBranchKnots(tower, rotorY);

    // Labels
    ctx.fillStyle = "#173d2a";
    ctx.textAlign = "center";
    ctx.font = "bold 14px Arial";
    ctx.fillText(tower.name, tower.x, tower.y + 58);

    ctx.font = "12px Arial";
    ctx.fillText("ANGLE: " + tower.angle + "°", tower.x, tower.y + 76);

    if (refundedTowers.has(index)) {
        ctx.fillStyle = "#176a36";
        ctx.font = "bold 11px Arial";
        ctx.fillText("+1 REFUND", tower.x, tower.y + 94);
    }

    drawWindGauge(tower, rotorY + 42);
}

// ---------- BRANCH-KNOT OBSTACLES ----------

function drawBranchKnots(tower, rotorY) {
    tower.knotAngles.forEach(angle => {
        const radians = angle * Math.PI / 180;

        const knotX = tower.x + Math.cos(radians) * 57;
        const knotY = rotorY + Math.sin(radians) * 57;

        ctx.strokeStyle = "#754326";
        ctx.lineWidth = 7;

        ctx.beginPath();
        ctx.moveTo(knotX - 8, knotY + 8);
        ctx.lineTo(knotX + 8, knotY - 8);
        ctx.stroke();

        ctx.fillStyle = "#a64d38";

        ctx.beginPath();
        ctx.arc(knotX, knotY, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff4dd";
        ctx.font = "bold 10px Arial";
        ctx.fillText("!", knotX, knotY + 4);
    });
}

// ---------- WIND GAUGES ----------

function drawWindGauge(tower, y) {
    const speed = tower.windSpeed ?? calculateWindSpeed(tower.angle);

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillRect(tower.x - 43, y, 86, 30);

    ctx.strokeStyle = "#345c3c";
    ctx.lineWidth = 2;
    ctx.strokeRect(tower.x - 43, y, 86, 30);

    ctx.fillStyle = "#173d2a";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("WIND " + speed.toFixed(1), tower.x, y + 20);
}

// ---------- CONTROL PANEL ----------

function drawControlPanel() {
    ctx.fillStyle = "rgba(20, 48, 34, 0.9)";
    ctx.fillRect(15, 15, 365, 130);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = "bold 16px Arial";
    ctx.fillText("BONSAI ANEMOMETER", 30, 40);

    ctx.font = "13px Arial";
    ctx.fillText("LEVEL " + currentLevel + ": " + levelSettings[currentLevel].title, 30, 62);
    ctx.fillText("1 / 2 / 3 / 4 - Select tower", 30, 84);
    ctx.fillText("Q - Rotate left    E - Rotate right", 30, 104);
    ctx.fillText("Moves remaining: " + movesLeft, 30, 124);
    ctx.fillText("Target wind: 4.0", 220, 124);
}

// ---------- PLAYER ----------

function drawGame() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawBackground();

    towers.forEach((tower, index) => {
        drawTower(tower, index);
    });

    drawControlPanel();

    if (typeof updatePlayer === "function") {
        updatePlayer();
    }

    if (typeof drawPlayer === "function") {
        drawPlayer();
    }

    requestAnimationFrame(drawGame);
}

// ---------- INITIALIZE ----------

loadLevel(1);
drawGame();

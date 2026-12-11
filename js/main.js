
// G1056 - BONSAI ANEMOMETER
// PHASE 11: Wind speed calculation
// PHASE 12: Wind gauge equalization
// PHASE 13: Limited move budget
// PHASE 14: Exact-match move refunds
// PHASE 15: Branch-knot obstacles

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
const MAX_MOVES = 12;

let selectedTowerIndex = 0;
let movesLeft = MAX_MOVES;
let gameStarted = true;
let gameWon = false;
let gameLost = false;

const towers = [
    {
        x: 220,
        y: 350,
        angle: 0,
        name: "TOWER 1",
        knotAngles: []
    },
    {
        x: 480,
        y: 280,
        angle: 90,
        name: "TOWER 2",
        knotAngles: [60]
    },
    {
        x: 750,
        y: 350,
        angle: 270,
        name: "TOWER 3",
        knotAngles: []
    }
];

// A tower can earn its exact-match refund only once.
const refundedTowers = new Set();

const clouds = [
    { x: 100, y: 80, speed: 0.25, size: 1 },
    { x: 420, y: 110, speed: 0.18, size: 0.8 },
    { x: 750, y: 65, speed: 0.22, size: 1.1 }
];

// ---------- ANGLE HELPERS ----------

function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

function isKnotAngle(tower, angle) {
    return tower.knotAngles.includes(normalizeAngle(angle));
}

// ---------- PHASE 13, 14 AND 15: GAMEPLAY ----------

function rotateSelectedTower(direction) {
    if (!gameStarted || gameWon || gameLost) return;

    if (movesLeft <= 0) {
        loseGame();
        return;
    }

    const tower = towers[selectedTowerIndex];

    const nextAngle = normalizeAngle(
        tower.angle + direction * ROTATION_STEP
    );

    // Branch-knot collision check.
    if (isKnotAngle(tower, nextAngle)) {
        gameMessageElement.textContent =
            "Branch knot blocks this angle! Try rotating the other way.";

        return;
    }

    // Spend one move for a successful rotation.
    movesLeft--;

    tower.angle = nextAngle;

    const speed = calculateWindSpeed(tower.angle);

    // Exact-match refund: once per tower.
    if (
        Math.abs(speed - TARGET_WIND_SPEED) < 0.001 &&
        !refundedTowers.has(selectedTowerIndex)
    ) {
        refundedTowers.add(selectedTowerIndex);
        movesLeft++;

        gameMessageElement.textContent =
            tower.name + " reached exactly 4.0! One move refunded.";
    } else {
        gameMessageElement.textContent =
            tower.name + " rotated to " + tower.angle + " degrees.";
    }

    updateWindInformation();
}

// ---------- KEYBOARD CONTROLS ----------

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["1", "2", "3", "q", "e"].includes(key)) {
        event.preventDefault();
    }

    if (key === "1") selectedTowerIndex = 0;
    if (key === "2") selectedTowerIndex = 1;
    if (key === "3") selectedTowerIndex = 2;

    if (key === "q" && !event.repeat) {
        rotateSelectedTower(-1);
    }

    if (key === "e" && !event.repeat) {
        rotateSelectedTower(1);
    }

    updateWindInformation();
});

// ---------- MOUSE TOWER SELECTION ----------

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
                tower.name + " selected. Use Q and E to rotate.";

            updateWindInformation();
        }
    });
});

// ---------- START AND RESTART ----------

startButton.addEventListener("click", function() {
    if (gameWon || gameLost) {
        restartGame();
        return;
    }

    gameStarted = true;

    gameMessageElement.textContent =
        "Game started! Balance all three towers within 12 moves.";

    updateWindInformation();
});

restartButton.addEventListener("click", restartGame);

function restartGame() {
    towers[0].angle = 0;
    towers[1].angle = 90;
    towers[2].angle = 270;

    selectedTowerIndex = 0;
    movesLeft = MAX_MOVES;

    refundedTowers.clear();

    gameStarted = true;
    gameWon = false;
    gameLost = false;

    gameMessageElement.textContent =
        "New game! Avoid the branch knot and balance all wind gauges.";

    updateWindInformation();
}

// ---------- WIN AND LOSE ----------

function winGame() {
    gameWon = true;

    gameMessageElement.textContent =
        "AMAZING! All three wind gauges are exactly equal. You win!";
}

function loseGame() {
    gameLost = true;

    gameMessageElement.textContent =
        "OUT OF MOVES! Restart the game and try another route.";
}

// ---------- PHASE 12: WIND INFORMATION ----------

function updateWindInformation() {
    const result = getWindStatus(towers);

    result.speeds.forEach((speed, index) => {
        towers[index].windSpeed = speed;
    });

    levelNumberElement.textContent = "1";
    movesLeftElement.textContent = movesLeft;

    if (result.allEqual) {
        windStatusElement.textContent = "BALANCED";

        if (!gameWon) {
            winGame();
        }

        return;
    }

    windStatusElement.textContent = "NOT BALANCED";

    if (!gameWon && !gameLost && movesLeft <= 0) {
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

    // Distant hills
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

    // Bonsai terraces
    drawTerrace(20, 355, 300, 35);
    drawTerrace(300, 285, 370, 35);
    drawTerrace(625, 355, 315, 35);

    drawTree(100, 350, 0.8);
    drawTree(390, 280, 0.7);
    drawTree(850, 350, 0.85);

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
    const baseY = tower.y;
    const rotorY = baseY - 75;
    const isSelected = index === selectedTowerIndex;

    // Selection highlight
    if (isSelected) {
        ctx.strokeStyle = "#ffcf45";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.arc(tower.x, rotorY, 53, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Tower pole
    ctx.fillStyle = "#604832";
    ctx.fillRect(tower.x - 6, rotorY, 12, 105);

    // Tower base
    ctx.fillStyle = "#493c2e";
    ctx.fillRect(tower.x - 25, baseY + 25, 50, 12);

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

    // Branch knot obstacle marker
    drawBranchKnots(tower, rotorY);

    // Tower name
    ctx.fillStyle = "#173d2a";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText(tower.name, tower.x, baseY + 58);

    // Angle
    ctx.font = "13px Arial";
    ctx.fillText("ANGLE: " + tower.angle + "°", tower.x, baseY + 76);

    // Refund indicator
    if (refundedTowers.has(index)) {
        ctx.fillStyle = "#176a36";
        ctx.font = "bold 12px Arial";
        ctx.fillText("+1 REFUND", tower.x, baseY + 94);
    }

    drawWindGauge(tower, rotorY + 42);
}

// ---------- PHASE 15: BRANCH-KNOT DRAWING ----------

function drawBranchKnots(tower, rotorY) {
    tower.knotAngles.forEach(angle => {
        const radians = angle * Math.PI / 180;

        const knotX = tower.x + Math.cos(radians) * 57;
        const knotY = rotorY + Math.sin(radians) * 57;

        // Knot branch
        ctx.strokeStyle = "#754326";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(knotX - 8, knotY + 8);
        ctx.lineTo(knotX + 8, knotY - 8);
        ctx.stroke();

        // Knot leaves
        ctx.fillStyle = "#a64d38";

        ctx.beginPath();
        ctx.arc(knotX, knotY, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff4dd";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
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
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("WIND " + speed.toFixed(1), tower.x, y + 20);
}

// ---------- CONTROL PANEL ----------

function drawControlPanel() {
    ctx.fillStyle = "rgba(20, 48, 34, 0.9)";
    ctx.fillRect(15, 15, 355, 115);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = "bold 16px Arial";
    ctx.fillText("BONSAI ANEMOMETER", 30, 40);

    ctx.font = "13px Arial";
    ctx.fillText("1 / 2 / 3 - Select tower", 30, 62);
    ctx.fillText("Q - Rotate left   E - Rotate right", 30, 82);
    ctx.fillText("Moves remaining: " + movesLeft, 30, 102);
    ctx.fillText("Target wind speed: 4.0", 30, 120);
}

// ---------- PLAYER AND GAME DRAWING ----------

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

updateWindInformation();
drawGame();

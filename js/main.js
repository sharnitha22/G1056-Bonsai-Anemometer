
// G1056 - BONSAI ANEMOMETER
// PHASE 11: Wind speed calculation
// PHASE 12: Wind gauge equalization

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

let selectedTowerIndex = 0;
let gameStarted = true;
let gameWon = false;

const ROTATION_STEP = 30;

const towers = [
    { x: 220, y: 350, angle: 0, name: "TOWER 1" },
    { x: 480, y: 280, angle: 90, name: "TOWER 2" },
    { x: 750, y: 350, angle: 270, name: "TOWER 3" }
];

const clouds = [
    { x: 100, y: 80, speed: 0.25, size: 1 },
    { x: 420, y: 110, speed: 0.18, size: 0.8 },
    { x: 750, y: 65, speed: 0.22, size: 1.1 }
];

// ---------- GAME CONTROLS ----------

function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

function rotateSelectedTower(direction) {
    if (!gameStarted || gameWon) return;

    const tower = towers[selectedTowerIndex];

    tower.angle = normalizeAngle(
        tower.angle + direction * ROTATION_STEP
    );

    updateWindInformation();
}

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

// Click a tower to select it.
canvas.addEventListener("click", function(event) {
    const rect = canvas.getBoundingClientRect();

    const mouseX = (event.clientX - rect.left) *
        (canvas.width / rect.width);
    const mouseY = (event.clientY - rect.top) *
        (canvas.height / rect.height);

    towers.forEach((tower, index) => {
        const distance = Math.hypot(
            mouseX - tower.x,
            mouseY - (tower.y - 75)
        );

        if (distance < 65) {
            selectedTowerIndex = index;
            updateWindInformation();
        }
    });
});

startButton.addEventListener("click", function() {
    gameStarted = true;
    gameMessageElement.textContent =
        "Game started! Select a tower and balance all three wind gauges.";
    updateWindInformation();
});

restartButton.addEventListener("click", restartGame);

function restartGame() {
    towers[0].angle = 0;
    towers[1].angle = 90;
    towers[2].angle = 270;

    selectedTowerIndex = 0;
    gameStarted = true;
    gameWon = false;

    gameMessageElement.textContent =
        "Rotate the towers until all wind gauges show the same speed.";

    updateWindInformation();
}

// ---------- PHASE 12: WIND GAUGES ----------

function updateWindInformation() {
    const result = getWindStatus(towers);

    result.speeds.forEach((speed, index) => {
        towers[index].windSpeed = speed;
    });

    levelNumberElement.textContent = "1";
    movesLeftElement.textContent = "--";

    if (result.allEqual) {
        windStatusElement.textContent = "BALANCED";
        gameMessageElement.textContent =
            "Excellent! All three wind gauges are equal. You solved Level 1!";
        gameWon = true;
    } else {
        windStatusElement.textContent = "NOT BALANCED";

        if (!gameWon) {
            gameMessageElement.textContent =
                "Keep adjusting the rotors until all three wind speeds match.";
        }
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

    // Tower name
    ctx.fillStyle = "#173d2a";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText(tower.name, tower.x, baseY + 58);

    // Angle label
    ctx.font = "13px Arial";
    ctx.fillText("ANGLE: " + tower.angle + "°", tower.x, baseY + 76);

    drawWindGauge(tower, rotorY + 42);
}

// ---------- WIND GAUGE DISPLAY ----------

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
    ctx.fillStyle = "rgba(20, 48, 34, 0.88)";
    ctx.fillRect(15, 15, 330, 92);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = "bold 16px Arial";
    ctx.fillText("BONSAI ANEMOMETER", 30, 40);

    ctx.font = "13px Arial";
    ctx.fillText("1 / 2 / 3  - Select tower", 30, 62);
    ctx.fillText("Q - Rotate left     E - Rotate right", 30, 82);
    ctx.fillText("Selected: " + towers[selectedTowerIndex].name, 30, 100);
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

// ---------- START GAME ----------

updateWindInformation();
drawGame();


const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

let animationFrame = 0;
let selectedTowerIndex = 0;

const ROTATION_STEP = Math.PI / 12;

const clouds = [
    { x: 100, y: 75, speed: 0.25, size: 1 },
    { x: 420, y: 110, speed: 0.18, size: 0.8 },
    { x: 750, y: 65, speed: 0.3, size: 1.1 }
];

// ANEMOMETER TOWERS
const towers = [
    { x: 220, y: 350, speed: 1, angle: 0, size: 1 },
    { x: 480, y: 280, speed: 2, angle: 0, size: 1.1 },
    { x: 750, y: 350, speed: 3, angle: 0, size: 1 }
];

// KEYBOARD CONTROLS
document.addEventListener("keydown", function(event) {
    if (event.repeat) return;

    const key = event.key.toLowerCase();

    // Select tower 1, 2 or 3
    if (key === "1" || key === "2" || key === "3") {
        selectedTowerIndex = Number(key) - 1;
    }

    // Rotate selected rotor left
    if (key === "q") {
        towers[selectedTowerIndex].angle -= ROTATION_STEP;
    }

    // Rotate selected rotor right
    if (key === "e") {
        towers[selectedTowerIndex].angle += ROTATION_STEP;
    }
});

// SKY
function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    sky.addColorStop(0, "#87c9d5");
    sky.addColorStop(1, "#d7edcf");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

// CLOUDS
function drawCloud(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.arc(25, -10, 25, 0, Math.PI * 2);
    ctx.arc(50, 0, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function updateClouds() {
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;

        if (cloud.x > GAME_WIDTH + 70) {
            cloud.x = -80;
        }

        drawCloud(cloud.x, cloud.y, cloud.size);
    });
}

// HILLS
function drawHills() {
    ctx.fillStyle = "#8dbb85";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(180, 170, 350, 300);
    ctx.quadraticCurveTo(550, 180, 720, 290);
    ctx.quadraticCurveTo(850, 200, 960, 280);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.fill();
}

// TERRACES
function drawTerrace(x, y, width, height) {
    ctx.fillStyle = "#79543a";
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = "#a4bd72";
    ctx.fillRect(x, y, width, 12);

    ctx.fillStyle = "#5d3d2d";
    ctx.fillRect(x, y + height - 8, width, 8);
}

// TREES
function drawTree(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    ctx.fillStyle = "#68452d";
    ctx.fillRect(-7, -45, 14, 55);

    ctx.fillStyle = "#315f3b";
    ctx.beginPath();
    ctx.arc(0, -55, 30, 0, Math.PI * 2);
    ctx.arc(-20, -42, 22, 0, Math.PI * 2);
    ctx.arc(20, -42, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#477e4c";
    ctx.beginPath();
    ctx.arc(-8, -65, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// TOWER BASE
function drawTowerBase(x, y) {
    ctx.fillStyle = "#4b453d";
    ctx.beginPath();
    ctx.ellipse(x, y, 23, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#77756b";
    ctx.fillRect(x - 5, y - 12, 10, 12);
}

// ROTOR
function drawRotor(x, y, angle, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);

    // Central hub
    ctx.fillStyle = "#d6a84c";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    // Three rotor arms and cups
    for (let i = 0; i < 3; i++) {
        const cupAngle = (Math.PI * 2 / 3) * i;

        const armX = Math.cos(cupAngle) * 35;
        const armY = Math.sin(cupAngle) * 35;

        ctx.strokeStyle = "#555d57";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(armX, armY);
        ctx.stroke();

        ctx.strokeStyle = "#777f78";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(armX, armY);
        ctx.lineTo(
            armX + Math.cos(cupAngle) * 9,
            armY + Math.sin(cupAngle) * 9
        );
        ctx.stroke();

        ctx.save();
        ctx.translate(
            armX + Math.cos(cupAngle) * 12,
            armY + Math.sin(cupAngle) * 12
        );
        ctx.rotate(cupAngle);

        ctx.fillStyle = "#e6e1ce";
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 8, 0, -Math.PI / 2, Math.PI / 2);
        ctx.lineTo(-3, 0);
        ctx.fill();

        ctx.strokeStyle = "#8c927f";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
    }

    ctx.restore();
}

// DRAW TOWER
function drawTower(tower, index) {
    const x = tower.x;
    const y = tower.y;
    const rotorY = y - 105;
    const isSelected = index === selectedTowerIndex;

    ctx.save();

    // Selection highlight
    if (isSelected) {
        ctx.strokeStyle = "#ffe45c";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y - 55, 53, 100, 0, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Tower shadow
    ctx.fillStyle = "rgba(30, 45, 30, 0.18)";
    ctx.beginPath();
    ctx.ellipse(x + 12, y + 2, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Metal pole
    ctx.fillStyle = "#737e79";
    ctx.fillRect(x - 4, rotorY, 8, y - rotorY);

    ctx.fillStyle = "#b8c2b9";
    ctx.fillRect(x - 3, rotorY, 2, y - rotorY);

    // Rotor support
    ctx.fillStyle = "#555f5b";
    ctx.fillRect(x - 9, rotorY - 8, 18, 9);

    // Rotor
    drawRotor(x, rotorY - 12, tower.angle, tower.size);

    // Base
    drawTowerBase(x, y);

    // Tower label
    ctx.fillStyle = "#263d31";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("WIND " + (index + 1), x, rotorY - 62);

    if (isSelected) {
        ctx.fillStyle = "#fff2a6";
        ctx.font = "bold 12px Arial";
        ctx.fillText("SELECTED", x, y + 25);
    }

    ctx.restore();
}

// FLOWERS
function drawFlowers() {
    const flowerPositions = [
        [80, 410],
        [150, 340],
        [380, 410],
        [570, 340],
        [850, 410],
        [910, 350]
    ];

    flowerPositions.forEach(([x, y], index) => {
        ctx.fillStyle = "#477a42";
        ctx.fillRect(x - 1, y, 2, 10);

        ctx.fillStyle = index % 2 === 0 ? "#e9a8bd" : "#f4d47c";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#e9c34d";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

// CONTROL INFORMATION
function drawControlPanel() {
    const selectedTower = towers[selectedTowerIndex];

    const degrees = Math.round(
        ((selectedTower.angle * 180 / Math.PI) % 360 + 360) % 360
    );

    ctx.fillStyle = "rgba(28, 48, 38, 0.88)";
    ctx.fillRect(15, 15, 275, 105);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = "bold 16px Arial";
    ctx.fillText("ROTOR CONTROLS", 28, 39);

    ctx.font = "13px Arial";
    ctx.fillText("1 / 2 / 3 : Select tower", 28, 62);
    ctx.fillText("Q : Rotate left    E : Rotate right", 28, 83);

    ctx.fillStyle = "#ffe45c";
    ctx.font = "bold 14px Arial";
    ctx.fillText(
        "Tower " + (selectedTowerIndex + 1) +
        " Angle: " + degrees + "°",
        28,
        105
    );
}

// COMPLETE ENVIRONMENT
function drawEnvironment() {
    drawSky();
    updateClouds();
    drawHills();

    drawTree(90, 315, 0.8);
    drawTree(865, 300, 0.9);

    drawTerrace(35, 355, 300, 95);
    drawTerrace(300, 285, 370, 85);
    drawTerrace(625, 355, 300, 95);

    towers.forEach((tower, index) => {
        drawTower(tower, index);
    });

    drawTree(110, 355, 0.55);
    drawTree(550, 285, 0.5);
    drawTree(830, 355, 0.55);

    drawFlowers();
    drawControlPanel();
}

// MAIN GAME LOOP
function gameLoop() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawEnvironment();

    // Existing player functions
    updatePlayer();
    drawPlayer();

    // Natural rotor movement
    towers.forEach(tower => {
        tower.angle += 0.015 * tower.speed;
    });

    animationFrame++;

    requestAnimationFrame(gameLoop);
}

// START GAME
gameLoop();

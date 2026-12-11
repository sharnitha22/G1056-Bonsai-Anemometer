
/* ==========================================
   G1056 - BONSAI ANEMOMETER
   PHASE 08: GAME ENGINE + PLAYER
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

let animationFrame = 0;

const clouds = [
    { x: 100, y: 75, speed: 0.25, size: 1 },
    { x: 430, y: 110, speed: 0.18, size: 0.8 },
    { x: 760, y: 65, speed: 0.22, size: 1.1 }
];

const towers = [
    { x: 190, y: 295, speed: 1 },
    { x: 480, y: 245, speed: 1 },
    { x: 760, y: 300, speed: 1 }
];

// DRAW SKY
function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);

    sky.addColorStop(0, "#8cc8df");
    sky.addColorStop(0.65, "#c8e6c0");
    sky.addColorStop(1, "#8db879");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.beginPath();
    ctx.arc(820, 95, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe99b";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(820, 95, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#fff5c4";
    ctx.fill();
}

// DRAW CLOUDS
function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = "rgba(255,255,255,0.85)";

    ctx.beginPath();
    ctx.arc(0, 10, 22, 0, Math.PI * 2);
    ctx.arc(25, 0, 28, 0, Math.PI * 2);
    ctx.arc(52, 12, 21, 0, Math.PI * 2);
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

// DRAW HILLS
function drawHills() {
    ctx.fillStyle = "#729e73";

    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.quadraticCurveTo(180, 145, 360, 280);
    ctx.quadraticCurveTo(560, 140, 750, 270);
    ctx.quadraticCurveTo(860, 190, 960, 260);
    ctx.lineTo(960, 390);
    ctx.lineTo(0, 390);
    ctx.closePath();
    ctx.fill();
}

// DRAW TERRACE
function drawTerrace(x, y, width, height) {
    ctx.fillStyle = "#79553b";
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = "#4f9a4d";
    ctx.fillRect(x, y, width, 15);

    ctx.fillStyle = "#91c76c";
    ctx.fillRect(x, y, width, 5);

    ctx.fillStyle = "#a57b52";

    for (let i = 0; i < width; i += 32) {
        ctx.fillRect(x + i, y + 28, 5, 4);
    }

    ctx.strokeStyle = "#4c3829";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
}

// DRAW TREE
function drawTree(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#79502f";
    ctx.fillRect(-7, -55, 14, 58);

    ctx.strokeStyle = "#79502f";
    ctx.lineWidth = 8;

    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(-30, -55);
    ctx.moveTo(0, -42);
    ctx.lineTo(30, -65);
    ctx.stroke();

    const foliage = [
        [-30, -60, 27],
        [0, -88, 34],
        [30, -70, 26],
        [0, -52, 25]
    ];

    foliage.forEach(([fx, fy, radius]) => {
        ctx.beginPath();
        ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        ctx.fillStyle = "#287443";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(fx - 7, fy - 8, radius * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = "#70b85d";
        ctx.fill();
    });

    ctx.restore();
}

// DRAW WIND TOWER
function drawTower(x, y, speed, index) {
    ctx.save();

    ctx.fillStyle = "#70513a";
    ctx.fillRect(x - 5, y, 10, 75);

    ctx.fillStyle = "#3e6842";
    ctx.fillRect(x - 19, y + 68, 38, 9);

    const angle = animationFrame * 0.035 * speed;

    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.strokeStyle = "#493b2b";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(0, -29);
    ctx.lineTo(0, 29);
    ctx.moveTo(-29, 0);
    ctx.lineTo(29, 0);
    ctx.stroke();

    const cups = [
        [0, -30],
        [30, 0],
        [0, 30],
        [-30, 0]
    ];

    cups.forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#e8e5d1";
        ctx.fill();
        ctx.strokeStyle = "#75664e";
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#d7a84d";
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#173b24";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("TOWER " + (index + 1), x, y + 98);
}

// DRAW FLOWERS
function drawFlowers() {
    const flowers = [
        [90, 330],
        [360, 395],
        [600, 330],
        [875, 395],
        [280, 460],
        [700, 460]
    ];

    flowers.forEach(([x, y]) => {
        ctx.fillStyle = "#f5d76e";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff3dc";
        ctx.beginPath();
        ctx.arc(x + 5, y - 3, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

// DRAW ENVIRONMENT
function drawEnvironment() {
    drawSky();
    updateClouds();
    drawHills();

    drawTerrace(300, 285, 370, 48);
    drawTerrace(35, 355, 300, 55);
    drawTerrace(625, 355, 300, 55);
    drawTerrace(180, 455, 600, 55);

    drawTree(125, 350, 0.8);
    drawTree(390, 280, 0.65);
    drawTree(650, 350, 0.75);
    drawTree(850, 350, 0.8);
    drawTree(275, 450, 0.65);
    drawTree(720, 450, 0.65);

    towers.forEach((tower, index) => {
        drawTower(tower.x, tower.y, tower.speed, index);
    });

    drawFlowers();
}

// MAIN GAME LOOP
function gameLoop() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawEnvironment();

    // Update and draw player
    updatePlayer();
    drawPlayer();

    animationFrame++;

    requestAnimationFrame(gameLoop);
}

// START GAME
gameLoop();

console.log("Bonsai Anemometer - Phase 08 loaded!");

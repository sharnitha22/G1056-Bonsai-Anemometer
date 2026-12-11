
/* =====================================
   G1056 - BONSAI ANEMOMETER
   PHASE 08: PLAYER CHARACTER
===================================== */

const player = {
    x: 75,
    y: 313,
    width: 30,
    height: 42,

    speed: 4,
    velocityY: 0,
    gravity: 0.55,
    jumpPower: -11,

    onGround: false,
    facing: 1,
    moving: false
};

// Keyboard controls
const playerKeys = {};

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
        event.preventDefault();
    }

    playerKeys[key] = true;
});

document.addEventListener("keyup", function(event) {
    playerKeys[event.key.toLowerCase()] = false;
});

// Terrace collision surfaces
const playerPlatforms = [
    { x: 35, y: 355, width: 300 },
    { x: 300, y: 285, width: 370 },
    { x: 625, y: 355, width: 300 },
    { x: 180, y: 455, width: 600 }
];

// Update player movement and physics
function updatePlayer() {

    const previousBottom = player.y + player.height;

    player.moving = false;

    // Left movement
    if (playerKeys["arrowleft"] || playerKeys["a"]) {
        player.x -= player.speed;
        player.facing = -1;
        player.moving = true;
    }

    // Right movement
    if (playerKeys["arrowright"] || playerKeys["d"]) {
        player.x += player.speed;
        player.facing = 1;
        player.moving = true;
    }

    // Jump
    if (
        (playerKeys["arrowup"] ||
         playerKeys["w"] ||
         playerKeys[" "]) &&
        player.onGround
    ) {
        player.velocityY = player.jumpPower;
        player.onGround = false;
    }

    // Apply gravity
    player.velocityY += player.gravity;
    player.y += player.velocityY;

    // Keep player inside screen
    player.x = Math.max(
        0,
        Math.min(GAME_WIDTH - player.width, player.x)
    );

    // Platform collision
    player.onGround = false;

    playerPlatforms.forEach(platform => {

        const currentBottom = player.y + player.height;

        const horizontalOverlap =
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width;

        const crossedPlatform =
            previousBottom <= platform.y &&
            currentBottom >= platform.y;

        if (
            horizontalOverlap &&
            crossedPlatform &&
            player.velocityY >= 0
        ) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.onGround = true;
        }

    });

    // Reset if player falls out of the scene
    if (player.y > GAME_HEIGHT + 100) {
        player.x = 75;
        player.y = 313;
        player.velocityY = 0;
    }
}

// Draw player character
function drawPlayer() {

    ctx.save();

    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;

    ctx.translate(centerX, centerY);
    ctx.scale(player.facing, 1);

    // Backpack
    ctx.fillStyle = "#80502f";
    ctx.fillRect(-17, -8, 10, 20);

    // Body
    ctx.fillStyle = "#3e9c55";
    ctx.fillRect(-9, -8, 18, 23);

    // Face
    ctx.fillStyle = "#f0c28e";
    ctx.beginPath();
    ctx.arc(0, -14, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#513322";
    ctx.beginPath();
    ctx.arc(0, -20, 10, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#28231c";
    ctx.fillRect(4, -15, 2, 3);

    // Legs
    ctx.fillStyle = "#493b32";

    const legMovement = player.moving
        ? Math.sin(animationFrame * 0.2) * 4
        : 0;

    ctx.fillRect(-7, 15, 6, 10 + legMovement);
    ctx.fillRect(2, 15, 6, 10 - legMovement);

    // Shoes
    ctx.fillStyle = "#30251d";
    ctx.fillRect(-9, 23 + legMovement, 9, 4);
    ctx.fillRect(1, 23 - legMovement, 9, 4);

    ctx.restore();
}

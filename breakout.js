// Canvas and context
let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");
canvas.width = 600;
canvas.height = 500;

// Game Variables
let paddle = {
    width: 100,
    height: 10,
    x: canvas.width / 2 - 50,
    y: canvas.height - 20,
    speed: 30
};

let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 10,
    velocityX: 4,
    velocityY: -4
};

let blocks = [];
let blockRows = 3;
let blockCols = 8;
let blockWidth = 60;
let blockHeight = 20;
let blockGap = 10;
let blockTopOffset = 50;

let score = 0;
let lives = 3;
let paused = false;
let gameOver = false;

// Initialization
document.addEventListener("keydown", handleInput);
initializeBlocks();
requestAnimationFrame(update);

// Functions
function initializeBlocks() {
    blocks = [];
    for (let row = 0; row < blockRows; row++) {
        for (let col = 0; col < blockCols; col++) {
            let blockX = col * (blockWidth + blockGap) + 30;
            let blockY = row * (blockHeight + blockGap) + blockTopOffset;
            blocks.push({ x: blockX, y: blockY, broken: false });
        }
    }
}

function drawPaddle() {
    ctx.fillStyle = "#00ffcc";
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawBall() {
    ctx.fillStyle = "#fff";
    ctx.fillRect(ball.x, ball.y, ball.size, ball.size);
}

function drawBlocks() {
    ctx.fillStyle = "#1e90ff";
    blocks.forEach(block => {
        if (!block.broken) {
            ctx.fillRect(block.x, block.y, blockWidth, blockHeight);
        }
    });
}

function drawScore() {
    document.getElementById("scoreDisplay").innerText = `Score: ${score}`;
}

function drawLives() {
    document.getElementById("livesDisplay").innerText = `Lives: ${lives}`;
}

function handleInput(e) {
    if (gameOver) return;

    let moveSpeed = e.shiftKey ? paddle.speed + 5 : paddle.speed;

    if (e.key === "ArrowLeft" && paddle.x > 0) {
        paddle.x -= moveSpeed;
    } else if (e.key === "ArrowRight" && paddle.x + paddle.width < canvas.width) {
        paddle.x += moveSpeed;
    } else if (e.code === "Space") {
        togglePause();
    }
}


function togglePause() {
    paused = !paused;
    if (!paused) {
        requestAnimationFrame(update);
    }
}

function update() {
    if (paused || gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Move Ball
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Wall Collision
    if (ball.x <= 0 || ball.x + ball.size >= canvas.width) {
        ball.velocityX *= -1;
    }
    if (ball.y <= 0) {
        ball.velocityY *= -1;
    }

    // Paddle Collision
    if (
        ball.y + ball.size >= paddle.y &&
        ball.x + ball.size >= paddle.x &&
        ball.x <= paddle.x + paddle.width
    ) {
        ball.velocityY *= -1;
        ball.y = paddle.y - ball.size;
    }

    // Bottom Collision
    if (ball.y + ball.size >= canvas.height) {
        lives--;
        if (lives === 0) {
            gameOver = true;
            ctx.fillStyle = "red";
            ctx.font = "24px Arial";
            ctx.fillText("Game Over! Press Restart", canvas.width / 2 - 100, canvas.height / 2);
            return;
        } else {
            resetBall();
        }
    }

    // Block Collision
    blocks.forEach(block => {
        if (!block.broken &&
            ball.x + ball.size > block.x &&
            ball.x < block.x + blockWidth &&
            ball.y + ball.size > block.y &&
            ball.y < block.y + blockHeight) {
            block.broken = true;
            ball.velocityY *= -1;
            score += 100;
        }
    });

    // Level up
    if (blocks.every(block => block.broken)) {
        blockRows = Math.min(blockRows + 1, 8);
        initializeBlocks();
        resetBall();
    }

    drawPaddle();
    drawBall();
    drawBlocks();
    drawScore();
    drawLives();

    requestAnimationFrame(update);
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.velocityX = 4;
    ball.velocityY = -4;
}

function restartGame() {
    paddle.x = canvas.width / 2 - paddle.width / 2;
    score = 0;
    lives = 3;
    blockRows = 3;
    gameOver = false;
    paused = false;
    initializeBlocks();
    resetBall();
    requestAnimationFrame(update);
}

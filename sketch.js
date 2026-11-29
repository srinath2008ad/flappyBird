const r = require("raylib");
const b = require("./bird.js");
const o = require("./obstacle.js");

function running() {
    return !r.WindowShouldClose();
}

function setup() {

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(1200, 800, "Flappy Bird");
    r.SetTargetFPS(220);

    const cloud1 = r.LoadTexture("./clouds/cloud1.png");
    const cloud2 = r.LoadTexture("./clouds/cloud2.png");

    const cloud1Pos = {
        x: 500,
        y: 100
    }
    const cloud2Pos = {
        x: 1100,
        y: 150
    }

    const bird = {
        x: 200,
        y: 350,
        width: 40,
        height: 30,
        color: { r: 213, g: 182, b: 10, a: 255 },
        initialFlyVelocity: { x: 0, y: 0.4 * 60 * 60 },
        flyVelocity: { x: 0, y: 0 },
        isFlying: false
    }

    const sky = {
        x: 0,
        y: 0,
        width: 1200,
        height: 700,
        color: { r: 135, g: 206, b: 235, a: 255 }
    }

    const ground = {
        x: 0,
        y: 700,
        width: 1200,
        height: 100,
        color: { r: 52, g: 140, b: 49, a: 255 }
    }

    const obstaclesGap = 300;
    const obstacles = [
        {
            x: 800,
            y: 0,
            width: 100,
            height: 300,
            gap: 200,
            color: { r: 186, g: 140, b: 99, a: 255 },
            birdCrossed: false
        }
    ]

    obstacles.push(o.getRandomObstacle(obstacles.at(-1), obstaclesGap))
    obstacles.push(o.getRandomObstacle(obstacles.at(-1), obstaclesGap))
    obstacles.push(o.getRandomObstacle(obstacles.at(-1), obstaclesGap))
    obstacles.push(o.getRandomObstacle(obstacles.at(-1), obstaclesGap))

    const obstacleVelocity = 0.05 * 60 * 60;
    const gravity = { x: 0, y: 0.3 * 60 * 60 };

    const startFlying = false;
    const isOut = false;
    const score = 0;

    const gameElements = {
        sky, ground, bird, obstacles, cloud1, cloud2, cloud1Pos, cloud2Pos
    }
    const gameStatus = {
        isOut, startFlying, score
    }
    const gamePhysics = {
        gravity, obstacleVelocity
    }

    return { gameElements, gamePhysics, gameStatus };
}

function isKeyPressed() {
    return r.IsKeyPressed(r.KEY_SPACE);
}

function update(world) {

    const gameElements = world.gameElements;
    const gamePhysics = world.gamePhysics;
    const gameStatus = world.gameStatus;

    if (isKeyPressed()) {
        gameStatus.startFlying = true;
        b.startFlying(gameElements.bird);
    }

    if (gameStatus.startFlying) {
        if (gameStatus.isOut) {
            return;
        }

        const dt = r.GetFrameTime();

        moveCould(gameElements.cloud1Pos);
        moveCould(gameElements.cloud2Pos);

        b.flyBird(gameElements.bird, gamePhysics.gravity, dt);
        b.pullBird(gameElements.bird, gamePhysics.gravity, dt, gameElements.ground);

        o.moveObstacles(gameElements.obstacles, gamePhysics.obstacleVelocity, dt);

        gameStatus.isOut = b.checkCollision(gameElements.bird, gameElements.obstacles, gameElements.ground.y)
            || b.hasTouchedGround(gameElements.bird, gameElements.ground.y);

        if (b.hasCrossedPillar(gameElements.bird, gameElements.obstacles[0])) {
            gameStatus.score++;
        }
    }
}

function moveCould(cloud) {
    cloud.x -= 0.5;

    if (cloud.x < -200) {
        cloud.x = 1200;
    }
}

function draw({ gameElements, gameStatus }) {

    const { sky, cloud1, cloud2, ground, bird, obstacles, cloud1Pos, cloud2Pos } = gameElements;
    const { score, startFlying, isOut } = gameStatus;

    r.BeginDrawing();

    r.ClearBackground(r.BLACK);

    r.DrawRectangleGradientV(sky.x, sky.y, sky.width, sky.height, sky.color, r.WHITE);
    r.DrawTextureEx(cloud1, cloud1Pos, 0, 0.3, r.WHITE);
    r.DrawTextureEx(cloud2, cloud2Pos, 0, 0.3, r.WHITE);
    r.DrawRectangleRec(ground, ground.color);
    r.DrawRectangleRec(bird, bird.color);
    o.drawObstacle(obstacles, ground.y);
    r.DrawText(`SCORE ${score}`, 500, 20, 30, r.DARKBROWN);
    
    if (!startFlying) {
        r.DrawText(`Click Space to start palying`, 300, 350, 30, r.DARKBROWN)
    }

    if (isOut) {
        r.DrawText("GameOver", 350, 150, 100, r.YELLOW)
    }

    r.EndDrawing();
}

function teardown({ gameElements }) {
    r.UnloadTexture(gameElements.cloud1);
    r.UnloadTexture(gameElements.cloud2);
    r.CloseWindow();
}

module.exports = {
    running,
    setup,
    update,
    draw,
    teardown,
};
const r = require("raylib");
const b = require("./bird.js");
const o = require("./obstacle.js");
const { moveCould, isOut, hasFlyPressed, hasResetKeyPressed, resetGame, moveGround } = require("./game.js");

const running = () => {
    return !r.WindowShouldClose();
}

const setup = () => {

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(1200, 800, "Flappy Bird");
    r.SetTargetFPS(200);

    const cloud1 = r.LoadTexture("./assets/cloud1.png");
    const cloud2 = r.LoadTexture("./assets/cloud2.png");
    const birdBody = r.LoadTexture("assets/bird.png");
    const grass = r.LoadTexture("./assets/grass.png")

    grass.width = 1200;
    grass.height = 120;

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
        width: 64.8,
        height: 29.94,
        color: { r: 213, g: 182, b: 10, a: 255 },
        initialFlyVelocity: { x: 0, y: 0.4 * 60 * 60 },
        flyVelocity: { x: 0, y: 0 },
        isFlying: false,
        rotation: 0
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
        y: 672,
        width: 1200,
        height: 100,
        color: { r: 52, g: 140, b: 49, a: 255 }
    }
    const ground2 = {
        x: 1200,
        y: 672,
        width: 1200,
        height: 100,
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
    const cloudVelocity = { x: 0.03 * 60 * 60, y: 0 };

    const startFlying = false;
    const isGameOver = false;
    const hasCollided = false;
    const score = 0;

    const gameElements = {
        sky, ground, ground2, bird, obstacles, cloud1, cloud2, cloud1Pos, cloud2Pos, birdBody, grass
    }
    const gameStatus = {
        isGameOver, startFlying, score, hasCollided
    }
    const gamePhysics = {
        gravity, obstacleVelocity, cloudVelocity
    }

    const intialState = {
        bird: structuredClone(bird),
        obstacles: structuredClone(obstacles),
        cloud1Pos: structuredClone(cloud1Pos),
        cloud2Pos: structuredClone(cloud2Pos),
        startFlying: false,
        isGameOver: false,
        score: 0
    }

    return { gameElements, gamePhysics, gameStatus, intialState };
}

const update = (world) => {
    const gameElements = world.gameElements;
    const gamePhysics = world.gamePhysics;
    const gameStatus = world.gameStatus;

    if (hasFlyPressed()) {
        gameStatus.startFlying = true;
        b.startFlying(gameElements.bird);
    }

    if ((gameStatus.hasCollided || gameStatus.isGameOver) && hasResetKeyPressed()) {
        resetGame(world, world.intialState)
    }

    if (gameStatus.startFlying) {
        if (gameStatus.isGameOver) {
            return;
        }

        const dt = r.GetFrameTime();

        moveCould(gameElements.cloud1Pos, gamePhysics.cloudVelocity, dt);
        moveCould(gameElements.cloud2Pos, gamePhysics.cloudVelocity, dt);

        b.flyBird(gameElements.bird, gamePhysics.gravity, dt);
        b.pullBird(gameElements.bird, gamePhysics.gravity, dt, gameElements.sky.height);

        if (!gameStatus.hasCollided) {
            moveGround([gameElements.ground, gameElements.ground2], gamePhysics.obstacleVelocity, dt);
            o.moveObstacles(gameElements.obstacles, gamePhysics.obstacleVelocity, dt);

            gameStatus.hasCollided = b.checkCollision(gameElements.bird, gameElements.obstacles, gameElements.sky.height);
        }

        if (gameStatus.hasCollided) {
            b.makeBirdFall(gameElements.bird)
        }

        gameStatus.isGameOver = isOut(gameElements.bird, gameElements.sky.height);

        if (b.hasCrossedPillar(gameElements.bird, gameElements.obstacles[0])) {
            gameStatus.score++;
        }
    }
}


const draw = ({ gameElements, gameStatus }) => {

    const { sky, cloud1, cloud2, ground, ground2, bird, obstacles, cloud1Pos, cloud2Pos, birdBody, grass } = gameElements;
    const { score, startFlying, hasCollided } = gameStatus

    r.BeginDrawing();

    r.ClearBackground(r.BLACK);

    r.DrawRectangleGradientV(sky.x, sky.y, sky.width, sky.height, sky.color, r.WHITE);
    r.DrawTextureEx(cloud1, cloud1Pos, 0, 0.3, r.WHITE);
    r.DrawTextureEx(cloud2, cloud2Pos, 0, 0.3, r.WHITE);

    r.DrawTextureEx(grass, ground, 0, 1, r.WHITE);
    r.DrawTextureEx(grass, ground2, 0, 1, r.WHITE);
    o.drawObstacle(obstacles, sky.height);
    b.drawBird(birdBody, bird);

    r.DrawText(`SCORE ${score}`, 500, 20, 30, r.DARKBROWN);

    if (!startFlying) {
        r.DrawText(`Click Space to start palying`, 300, 350, 30, r.DARKBROWN)
    }

    if (hasCollided) {
        r.DrawText("GameOver", 350, 150, 100, r.YELLOW);
        r.DrawText("Click R to restart", 350, 260, 20, r.BROWN);
    }

    r.EndDrawing();
}

const teardown = ({ gameElements }) => {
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
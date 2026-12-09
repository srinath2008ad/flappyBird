const r = require("raylib");
const b = require("./bird.js");
const o = require("./obstacle.js");
const { moveCould, isOut, hasFlyPressed, hasResetKeyPressed, resetGame, moveGround, incrementScore, moveSun } = require("./game.js");

const running = () => {
    return !r.WindowShouldClose();
}

const setup = () => {

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(1200, 800, "Flappy Bird");
    r.SetTargetFPS(200);
    r.InitAudioDevice();

    const cloud1 = r.LoadTexture("./assets/cloud1.png");
    const cloud2 = r.LoadTexture("./assets/cloud2.png");
    const birdBody = r.LoadTexture("assets/bird.png");
    const grass = r.LoadTexture("./assets/grass.png");
    const sun = r.LoadTexture("./assets/sun.png");

    const die = r.LoadSound("./assets/sounds/01. Die.mp3")
    const hit = r.LoadSound("./assets/sounds/02. Hit.mp3")
    const point = r.LoadSound("./assets/sounds/03. Point.mp3")
    const wing = r.LoadSound("./assets/sounds/05. Wing.mp3")

    grass.width = 1200;
    grass.height = 120;

    sun.width = 100;
    sun.height = 100;

    const sunPos = {
        x: 950,
        y: 70
    }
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

    const obstaclesGap = 500;
    const obstacles = [
        {
            x: 1300,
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

    const obstacleVelocity = 0.09 * 60 * 60;
    const gravity = { x: 0, y: 0.3 * 60 * 60 };
    const cloudVelocity = { x: 0.03 * 60 * 60, y: 0 };
    const sunVelocity = { x: 0.009 * 60 * 60, y: 0 }

    const startFlying = false;
    const isGameOver = false;
    const hasCollided = false;
    const score = 0;

    const gameElements = {
        sky, sun, ground, ground2, bird, obstacles, cloud1, cloud2, sunPos, cloud1Pos, cloud2Pos, birdBody, grass
    }

    const gameSounds = {
        die, hit, wing, point
    }

    const gameStatus = {
        isGameOver, startFlying, score, hasCollided
    }
    const gamePhysics = {
        gravity, obstacleVelocity, cloudVelocity, sunVelocity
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

    return { gameElements, gamePhysics, gameStatus, intialState, gameSounds };
}

const update = (world) => {
    const gameElements = world.gameElements;
    const gamePhysics = world.gamePhysics;
    const gameStatus = world.gameStatus;
    const gameSounds = world.gameSounds
    const dt = r.GetFrameTime();

    if (hasFlyPressed()) {
        gameStatus.startFlying = true;
        b.startFlying(gameElements.bird);
    }

    if ((gameStatus.hasCollided || gameStatus.isGameOver) && hasResetKeyPressed()) {
        resetGame(world, world.intialState)
    }

    if (!gameStatus.startFlying) {
        b.animateFlying(gameElements.bird, gamePhysics.gravity, dt)
    }

    if (!(gameStatus.hasCollided || gameStatus.isGameOver)) {
        moveGround([gameElements.ground, gameElements.ground2], gamePhysics.obstacleVelocity, dt);
        moveCould(gameElements.cloud1Pos, gamePhysics.cloudVelocity, dt);
        moveCould(gameElements.cloud2Pos, gamePhysics.cloudVelocity, dt);
        moveSun(gameElements.sunPos, gamePhysics.sunVelocity, dt);
    }

    if (gameStatus.startFlying) {

        if (gameStatus.isGameOver) {
            return;
        }

        b.pullBird(gameElements.bird, gamePhysics.gravity, dt, gameElements.sky.height);
        b.flyBird(gameElements.bird, gamePhysics.gravity, dt);

        if (!gameStatus.hasCollided) {

            if (hasFlyPressed()) {
                r.PlaySound(gameSounds.wing)
            }

            o.moveObstacles(gameElements.obstacles, gamePhysics.obstacleVelocity, dt);

            gameStatus.hasCollided = b.checkCollision(gameElements.bird, gameElements.obstacles, gameElements.sky.height);
            if (gameStatus.hasCollided) {
                r.PlaySound(gameSounds.hit)
                r.PlaySound(gameSounds.die)
            }
        }

        gameStatus.isGameOver = isOut(gameElements.bird, gameElements.sky.height);

        if (gameStatus.isGameOver) {
            r.PlaySound(gameSounds.hit)
        }

        incrementScore(gameElements, gameSounds.point, gameStatus);
    }

    if (gameStatus.hasCollided || gameStatus.isGameOver) {
        b.makeBirdFall(gameElements.bird)
    }
}


const draw = ({ gameElements, gameStatus }) => {

    const { sun, sunPos, sky, cloud1, cloud2, ground, ground2, bird, obstacles, cloud1Pos, cloud2Pos, birdBody, grass } = gameElements;
    const { score, startFlying, hasCollided, isGameOver } = gameStatus

    r.BeginDrawing();

    r.ClearBackground(r.BLACK);

    r.DrawRectangleGradientV(sky.x, sky.y, sky.width, sky.height, sky.color, r.WHITE);
    r.DrawTextureEx(sun, sunPos, 0, 1, r.WHITE);
    r.DrawTextureEx(cloud1, cloud1Pos, 0, 0.3, r.WHITE);
    r.DrawTextureEx(cloud2, cloud2Pos, 0, 0.3, r.WHITE);

    o.drawObstacle(obstacles, sky.height);
    r.DrawTextureEx(grass, ground, 0, 1, r.WHITE);
    r.DrawTextureEx(grass, ground2, 0, 1, r.WHITE);
    // r.DrawRectangleRec(bird, r.RED);
    b.drawBird(birdBody, bird);

    r.DrawText(`SCORE ${score}`, 500, 20, 30, r.DARKBROWN);

    if (!startFlying) {
        r.DrawText(`Click Space to start palying`, 300, 350, 30, r.DARKBROWN)
    }

    if (hasCollided || isGameOver) {
        r.DrawText("GameOver", 350, 150, 100, r.YELLOW);
        r.DrawText("Click R to restart", 350, 260, 20, r.BROWN);
    }

    r.EndDrawing();
}

const teardown = ({ gameElements, gameSounds }) => {
    r.UnloadSound(gameSounds.die);
    r.UnloadSound(gameSounds.hit);
    r.UnloadSound(gameSounds.point);
    r.UnloadSound(gameSounds.wing);
    r.CloseAudioDevice();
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
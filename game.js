const r = require("raylib");
const b = require("./bird");

function moveCould(cloud) {
    cloud.x -= 0.5;

    if (cloud.x < -200) {
        cloud.x = 1200;
    }
}

function isOut(bird, obstacles, groundY, obstacleOffset) {
    const hasCollided = b.checkCollision(bird, obstacles, groundY, obstacleOffset);
    const hasTouchedGround = b.hasTouchedGround(bird, groundY);
    const hascrossedSky = b.hasCrossedSky(bird);

    return hasCollided || hasTouchedGround || hascrossedSky;
}

function hasFlyPressed() {
    return r.IsKeyPressed(r.KEY_SPACE);
}

function hasResetKeyPressed() {
    return r.IsKeyPressed(r.KEY_R);
}

const resetGame = (world, intialState) => {
    world.gameElements.bird = intialState.bird
    world.gameElements.obstacles = intialState.obstacles
    world.gameElements.cloud1Pos = intialState.cloud1Pos
    world.gameElements.cloud2Pos = intialState.cloud2Pos

    world.gameStatus.startFlying = intialState.startFlying
    world.gameStatus.isGameOver = intialState.isGameOver
    world.gameStatus.score = intialState.score
}

module.exports = {
    hasFlyPressed,
    isOut,
    hasResetKeyPressed,
    moveCould,
    isOut,
    resetGame
}


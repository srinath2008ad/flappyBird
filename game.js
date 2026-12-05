const r = require("raylib");
const b = require("./bird");

const moveCould = (cloud, cloudvelocity, dt) => {
    cloud.x -= cloudvelocity.x * dt;
    cloud.y -= cloudvelocity.y * dt;

    if (cloud.x < -200) {
        cloud.x = 1200;
    }
}

const moveGround = (grounds, velocity, dt) => {
    for (const ground of grounds) {
        ground.x -= velocity * dt;

        if (ground.x + ground.width <= 0) {
            ground.x = 1199;
        }
    }
}

const isOut = (bird, obstacles, groundY) => {
    const hasCollided = b.checkCollision(bird, obstacles, groundY);
    const hasTouchedGround = b.hasTouchedGround(bird, groundY);
    const hascrossedSky = b.hasCrossedSky(bird);

    return hasCollided || hasTouchedGround || hascrossedSky;
}

const hasFlyPressed = () => {
    return r.IsKeyPressed(r.KEY_SPACE);
}

const hasResetKeyPressed = () => {
    return r.IsKeyPressed(r.KEY_R);
}

const resetGame = (world, intialState) => {
    world.gameElements.bird = structuredClone(intialState.bird)
    world.gameElements.obstacles = structuredClone(intialState.obstacles)
    world.gameElements.cloud1Pos = structuredClone(intialState.cloud1Pos)
    world.gameElements.cloud2Pos = structuredClone(intialState.cloud2Pos)

    world.gameStatus.startFlying = structuredClone(intialState.startFlying)
    world.gameStatus.isGameOver = structuredClone(intialState.isGameOver)
    world.gameStatus.score = structuredClone(intialState.score)
}

module.exports = {
    hasFlyPressed,
    isOut,
    hasResetKeyPressed,
    moveCould,
    isOut,
    resetGame,
    moveGround
}


const r = require("raylib");
const { toRadians } = require("./math");

const isBirdInAir = (birdY, birdHeight, skyEnd) => {
    return (birdY + birdHeight) > skyEnd;
}

const resetBird = (bird) => {
    bird.flyVelocity.x = 0;
    bird.flyVelocity.y = 0;
    bird.isFlying = false;
}

const pullBird = (bird, gravity, dt, skyEnd) => {
    if (!isBirdInAir(bird.y, bird.height, skyEnd)) {
        bird.x += gravity.x * dt;
        bird.y += gravity.y * dt;
    }
    else {
        resetBird(bird)
    }
}

const startFlying = (bird) => {
    bird.isFlying = true;

    bird.flyVelocity.x = bird.initialFlyVelocity.x;
    bird.flyVelocity.y = bird.initialFlyVelocity.y;

}

const flyBird = (bird, gravity, dt) => {
    bird.x -= bird.flyVelocity.x * dt
    bird.y -= bird.flyVelocity.y * dt;

    bird.flyVelocity.x -= gravity.x * dt;
    bird.flyVelocity.y -= gravity.y * dt;

    if (bird.flyVelocity.y < 0) {
        resetBird(bird);
    }
}

const checkCollisionRecs = (rec1, pillar1, pillar2) => {
    const pillar1Collision = r.CheckCollisionRecs(rec1, pillar1);
    const pillar2Collision = r.CheckCollisionRecs(rec1, pillar2);

    return pillar1Collision || pillar2Collision;
}

const checkCollision = (bird, obstacles, skyHeight) => {
    for (const obstacle of obstacles) {

        const bottomPillar = {
            x: obstacle.x,
            y: obstacle.y + obstacle.height + obstacle.gap,
            width: obstacle.width
        }

        bottomPillar.height = skyHeight - bottomPillar.y

        if (checkCollisionRecs(bird, obstacle, bottomPillar)) {
            return true;
        }
    }
}

const hasCrossedSky = (bird) => {
    return bird.y < 0;
}

const hasCrossedPillar = (bird, obstacle) => {
    if (!obstacle.birdCrossed && bird.x > obstacle.x + obstacle.width) {
        obstacle.birdCrossed = true;
        return true;
    }
    return false;
}

const drawBird = (birdBody, bird) => {
    r.DrawTextureEx(birdBody, { x: bird.x, y: bird.y }, bird.rotation, 0.06, r.WHITE);
}

const makeBirdFall = (bird) => {
    bird.rotation--;
}

const animateFlying = (bird, gravity, dt) => {
    if (bird.y > 349) {
        startFlying(bird);
    }

    flyBird(bird, gravity, dt)
    pullBird(bird, gravity, dt, 700)
}

module.exports = {
    pullBird,
    startFlying,
    flyBird,
    checkCollision,
    isBirdInAir,
    hasCrossedPillar,
    hasCrossedSky,
    drawBird,
    makeBirdFall,
    animateFlying
}   
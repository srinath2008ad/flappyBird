const square = (a, b) => {
    return a ** b
}

const Distance = (x1, y1, x2, y2) => {
    return square((square((x2 - x1), 2) + square((y2 - y1), 2)), 0.5);
}

function toRadians(degree) {
    return degree * (Math.PI / 180)
}


const getRandom = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports = {
    getRandom,
    toRadians
}
// Initialize environment
const background = document.querySelector(".background");
const score = document.getElementById("score-placeholder");
score.textContent = 0;
const overlay = document.getElementById("overlay");

const obstacles = [
    `${import.meta.env.BASE_URL}assets/obstacles/box.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/rock.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/trunk.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/small_rock.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/barrel.webp`
];
const gameState = {
    isJumping: false,
    timeoutId: null,
    start: false,
    marks: 0,
}
const observer = new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;

    background.style.setProperty("--game-width", `${width}px`);
});
observer.observe(background);
const obstaclesContainer = document.getElementById("obstacles");
const runnerImg = document.getElementById("runner-img");
const runner = document.getElementById("runner");
const runnerHitbox = document.getElementById("runner-hitbox");

const wall = document.getElementById("wall");
wall.style.animationPlayState = "paused";

const obstaclesCache = [];

// Preload assets
const preloadedImages = await preloadAssets();


async function init() {
    score.textContent = gameState.marks;
    // Initialize obstacle pool
    initObstaclePool();

    // Register event listeners
    runner.addEventListener("animationend", (event) => {
        if (event.animationName === "jump") {
            runner.classList.remove("jump");
            runnerImg.classList.add("run");
            gameState.isJumping = false;
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key == "w" || event.code == "Space") {
            //jump
            jump()
        }
    })
    background.addEventListener("pointerdown", () => {
        jump();
    });
    overlay.addEventListener("click", () => {
        reset();

        startGame();

    })
}




function startGame() {
    gameState.start = true;
    wall.classList.add("scroll-ground")
    runnerImg.style.animationPlayState = "running";
    runnerImg.classList.add("run");
    spawnObstacle();
    overlay.classList.add("hidden")
    console.log(overlay.classList)
    runner.classList.remove("jump");
    runner.style.animationPlayState = "running";
    animate();
}

function jump() {
    if (!gameState.isJumping && gameState.start) {
        gameState.isJumping = true;
        runner.classList.add("jump")
        runnerImg.classList.remove("run")
    }
}

function stopGame() {
    gameState.start = false;
    runnerImg.classList.remove("run");
    runner.style.animationPlayState = 'paused';
    overlay.classList.remove("hidden")
    clearTimeout(gameState.timeoutId);
    gameState.timeoutId = null;

    wall.style.animationPlayState = 'paused';
    overlay.innerText = "Game Over! Click to Try Again."
    obstaclesCache.forEach(obs => {
        obs.obj.style.animationPlayState = 'paused';
    })
}
function initObstaclePool() {
    for (let i = 0; i < 6; i++) {
        const obstacle = document.createElement("img");
        obstacle.classList.add("inactive");
        obstaclesContainer.appendChild(obstacle);
        const cachedObject = {
            obj: obstacle,
            active: false,
        }
        obstaclesCache[i] = cachedObject;
        obstacle.addEventListener("animationend", () => {
            releaseObstacle(cachedObject);
        });
    }
}

function releaseObstacle(cachedObject) {
    cachedObject.active = false;
    cachedObject.obj.classList.add("inactive");
    cachedObject.obj.classList.remove("obstacles-img");
}

async function preloadAssets() {
    const preloadedImages = obstacles.map(src => {
        const img = new Image();
        img.src = src;
        return img;
    });

    await Promise.all(
        preloadedImages.map(img => img.decode())
    );
    return preloadedImages;
}







function checkCollisions() {
    const runnerBox = runnerHitbox.getBoundingClientRect();
    const padding = runnerBox.width * 0.4;
    for (let i = 0; i < obstaclesCache.length; i++) {
        const obstacle = obstaclesCache[i];
        if (obstacle.active === true) {
            const boundingbox = obstacle.obj.getBoundingClientRect();
            if ((runnerBox.right - padding >= boundingbox.left && runnerBox.left + padding <= boundingbox.right) && runnerBox.bottom >= boundingbox.top) {
                return true;
            }
        }
    }
    return false;
}

function reset() {
    gameState.isJumping = false;
    gameState.timeoutId = null;
    gameState.start = false;
    gameState.marks = 0;
    wall.style.removeProperty("animation-play-state");
    obstaclesCache.forEach(obstacle => {
        obstacle.obj.style.removeProperty("animation-play-state");
        releaseObstacle(obstacle)
    });
}

function spawnObstacle() {
    let index = 0;
    if (gameState.start) {
        gameState.timeoutId = setTimeout(() => {
            index = Math.floor(Math.random() * obstacles.length);

            const cachedObject = obstaclesCache.find((value) => {
                return value.active === false;
            });
            if (!cachedObject) {
                console.warn("Obstacle pool exhausted!");
                spawnObstacle();
            }
            else {
                const obstacle = cachedObject.obj;
                cachedObject.active = true;

                obstacle.src = obstacles[index];
                // obstacle.clientLeft
                obstacle.classList.add("obstacles-img");
                obstacle.classList.remove("inactive");
                spawnObstacle();
            }

        }, Math.max(1000, Math.random() * 5000));
    }
}


function animate() {
    if (gameState.start) {

        if (checkCollisions()) {
            stopGame();
            return;
        }
        gameState.marks+=0.01
        score.textContent=gameState.marks.toFixed(0);
        requestAnimationFrame(animate);
    }

}

await init();
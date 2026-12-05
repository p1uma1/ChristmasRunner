

const background = document.querySelector(".background");

const observer = new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;

    background.style.setProperty("--game-width", `${width}px`);
});

observer.observe(background);

function checkCollisions() {
    const activeObstacles = obstaclesCache.filter((obj) => obj.active === true);
    activeObstacles.forEach(obj => {
        const runnerBox = runnerHitbox.getBoundingClientRect();
        const boundingbox = obj.obj.getBoundingClientRect();
        const padding = runnerBox.width * 0.4;
        if ((runnerBox.right - padding >= boundingbox.left && runnerBox.left + padding <= boundingbox.right) && runnerBox.bottom >= boundingbox.top) {
            gameState.start = false;
            runnerImg.classList.remove("run");
            overlay.classList.remove("hidden")
            clearTimeout(gameState.timeoutId);
            runner.style.animationPlayState = 'paused';
            wall.style.animationPlayState = 'paused';
            activeObstacles.forEach(obs => {
                obs.obj.style.animationPlayState = 'paused';
            })
            overlay.innerText = "Game Over! Click to Try Again."


        }
    })
}

const obstaclesContainer = document.getElementById("obstacles");
const runnerImg = document.getElementById("runner-img");
const runner = document.getElementById("runner");
const runnerHitbox = document.getElementById("runner-hitbox");
const wall = document.getElementById("wall");
wall.style.animationPlayState = "paused";

const gameState = {
    isJumping: false,
    index: 0,
    timeoutId: null,
    start: false,
    marks: 0,
}

function reset() {
    gameState.index = 0;
    gameState.isJumping = false;
    gameState.timeoutId = null;
    gameState.start = false;
    gameState.marks = 0;
    wall.style.removeProperty("animation-play-state");
    obstaclesCache.forEach(obstacle => {
        obstacle.active = false;
        obstacle.obj.style.removeProperty("animation-play-state");
        obstacle.obj.classList.remove("obstacles-img");
        obstacle.obj.classList.add("inactive");

    });


}

const obstacles = [
    `${import.meta.env.BASE_URL}assets/obstacles/box.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/rock.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/trunk.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/small_rock.webp`,
    `${import.meta.env.BASE_URL}assets/obstacles/barrel.webp`
];

runner.addEventListener("animationend", (event) => {
    if (event.animationName === "jump") {
        runner.classList.remove("jump");
        runnerImg.classList.add("run");
        gameState.isJumping = false;
    }
});
function jump() {
    if( !gameState.isJumping)
    {gameState.isJumping = true;
    runner.classList.add("jump")
    runnerImg.classList.remove("run")}
}
document.addEventListener("keydown", (event) => {
    if (event.key == "w" ) {
        //jump
        jump()
    }
})
background.addEventListener("pointerdown", () => {
        jump();
    });
const obstaclesCache = [];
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
        cachedObject.active = false;
        obstacle.classList.add("inactive");
        obstacle.classList.remove("obstacles-img");
    });
}


function addObject() {
    if (gameState.start) {
        gameState.timeoutId = setTimeout(() => {
            gameState.index = Math.floor(Math.random() * obstacles.length);

            const cachedObject = obstaclesCache.find((value) => {
                return value.active === false;
            });
            if (!cachedObject) {
                console.warn("Obstacle pool exhausted!");
            }

            const obstacle = cachedObject.obj;
            cachedObject.active = true;

            obstacle.src = obstacles[gameState.index];
            // obstacle.clientLeft
            obstacle.classList.add("obstacles-img");
            obstacle.classList.remove("inactive");
            addObject();

        }, Math.max(1000, Math.random() * 5000));
    }
}




const overlay = document.getElementById("overlay");

overlay.addEventListener("click", () => {
    reset();

    gameState.start = true;
    wall.classList.add("scroll-ground")
    runnerImg.style.animationPlayState = "run";
    runnerImg.classList.add("run");
    addObject();
    overlay.classList.add("hidden")
    console.log(overlay.classList)
    runner.classList.remove("jump");
    runner.style.animationPlayState = "running";
    animate();
})

// function start()



function animate() {
    if (gameState.start) {
        requestAnimationFrame(animate);
        checkCollisions();

    }

}

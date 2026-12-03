const obstaclesContainer = document.getElementById("obstacles");
console.log(obstaclesContainer)

const obstacles = [
    "assets/obstacles/box.webp",
    "assets/obstacles/rock.webp"
]

// document.addEventListener("keypress", (event) => {
//     if (event.key.valueOf("space")) {
//         //jump
//     }
// })

let index = 0;
function addObject(){ setTimeout(()=>{
    index = Math.floor(Math.random() * obstacles.length);

    const obstacle = document.createElement("img");
    obstacle.src = obstacles[index];
    obstacle.classList.add("obstacles-img");
    obstaclesContainer.appendChild(obstacle);
    addObject();
},Math.max(1000,Math.random()*5000));
}

addObject();

// function animate() {
//     requestAnimationFrame(animate);
// }
// animate();
const aquarium = document.getElementById("aquarium");

const popup = document.getElementById("popup");
const popupContent = document.querySelector(".popup-content");
const input = document.getElementById("nameInput");
const saveBtn = document.getElementById("saveBtn");
const exitBtn = document.getElementById("exitBtn");

const foodBtn = document.getElementById("food");
const foodIcon = document.getElementById("foodIcon");
const floatingFoodIcon = document.getElementById("floatingFoodIcon");
const fileInput = document.getElementById("fileInput");

const catalogBtn = document.getElementById("catalog");
const catalogWindow = document.getElementById("catalogWindow");
const decorBtn = document.getElementById("decor");
const decorWindow = document.getElementById("decorWindow");

const hue1 = document.getElementById("hue1");
const hue2 = document.getElementById("hue2");
const pointsNum = document.getElementById("pointsNum");

/* ===================== */
/* STATE ENGINE VARIABLES */
/* ===================== */
let points = 0;
let placingDecor = null; // Holds reference to active cursor placeholder element

/* ===================== */
/* BACKGROUND */
/* ===================== */
function updateBackground() {
  aquarium.style.background =
    "linear-gradient(to bottom, hsl(" + hue1.value + ",50%,70%), hsl(" +
    hue2.value + ",80%,40%))";
}
hue1.oninput = updateBackground;
hue2.oninput = updateBackground;
updateBackground();

/* ===================== */
/* POINT SYSTEM */
/* ===================== */
function showPointBurst(fishWrapperEl) {
  const rect = fishWrapperEl.getBoundingClientRect();

  const burst = document.createElement("div");
  burst.className = "point-burst";
  burst.textContent = "+1";

  burst.style.position = "fixed";
  burst.style.left = (rect.left + rect.width / 2) + "px";
  burst.style.top = rect.top + "px";

  aquarium.appendChild(burst);

  setTimeout(() => {
    if (burst.parentNode) burst.remove();
  }, 800);
}

/* ===================== */
/* MULTI-FISH REGISTRY ENGINE */
/* ===================== */
let fishes = [];
let activeSelectedFish = null;

const defaultFish = document.getElementById("fish1");
setupFishBehavior(defaultFish, "דג ללא שם", window.innerWidth / 2, window.innerHeight / 2);

function setupFishBehavior(wrapperElement, defaultBaseName, initialX, initialY) {
  const fishImgInstance = wrapperElement.querySelector(".fish");
  const labelInstance = wrapperElement.querySelector(".fish-label");

  let fishState = {
    element: wrapperElement,
    img: fishImgInstance,
    label: labelInstance,
    fishName: defaultBaseName,
    fishPoints: 0,
    foodEatenCount: 0, 
    x: initialX,
    y: initialY,
    targetX: initialX,
    targetY: initialY,
    prevX: initialX,
    t: Math.random() * 100
  };

  function refreshFishLabel() {
    let currentLevel = 1 + Math.floor(fishState.foodEatenCount / 10);
    labelInstance.textContent = fishState.fishName + " - דרגה " + currentLevel;
  }

  refreshFishLabel();

  function pickRandomTarget() {
    fishState.targetX = fishState.x + (Math.random() * 160 - 80);
    fishState.targetY = fishState.y + (Math.random() * 80 - 40);
  }

  pickRandomTarget();
  setInterval(pickRandomTarget, 4000);

  function scheduleNextPoint() {
    let delay = 15000 + Math.random() * 5000;
    setTimeout(() => {
      points++;
      pointsNum.textContent = points;
      showPointBurst(wrapperElement);
      fishState.fishPoints++;
      scheduleNextPoint();
    }, delay);
  }
  scheduleNextPoint();

  wrapperElement.onclick = (e) => {
    e.stopPropagation();
    if (placingDecor) return; // Block rename popup from triggering during placement interaction

    activeSelectedFish = fishState;

    const rect = wrapperElement.getBoundingClientRect();
    popup.style.display = "flex";
    popupContent.style.left = rect.left + rect.width / 2 + "px";
    popupContent.style.top = rect.top + rect.height / 2 + "px";
    popupContent.style.transform = "translate(-50%, -50%)";

    input.value = fishState.fishName;
  };

  fishState.updateLabel = refreshFishLabel;
  fishes.push(fishState);
}

function updateFish() {
  for (let f of fishes) {
    f.x += (f.targetX - f.x) * 0.005;
    f.y += (f.targetY - f.y) * 0.005;

    f.t += 0.008;

    let fx = f.x + Math.cos(f.t * 0.8) * 1.5;
    let fy = f.y + Math.sin(f.t) * 2.5;

    f.element.style.transform = "translate(" + fx + "px," + fy + "px)";

    if (Math.hypot(f.targetX - f.x, f.targetY - f.y) < 10) {
      f.targetX = f.x + (Math.random() * 160 - 80);
      f.targetY = f.y + (Math.random() * 80 - 40);
    }

    let dx = f.x - f.prevX;
    if (dx > 0.15) f.img.style.transform = "scaleX(-1)";
    else if (dx < -0.15) f.img.style.transform = "scaleX(1)";
    f.prevX = f.x;
  }

  requestAnimationFrame(updateFish);
}
updateFish();

/* ===================== */
/* WINDOW TOGGLE LOGIC */
/* ===================== */
catalogBtn.onclick = () => {
  decorWindow.classList.remove("visible");
  catalogWindow.classList.toggle("visible");
};

decorBtn.onclick = () => {
  catalogWindow.classList.remove("visible");
  decorWindow.classList.toggle("visible");
};

/* ===================== */
/* FISH SHOP SYSTEM */
/* ===================== */
const buyButtons = document.querySelectorAll(".catalog-buy-btn");
buyButtons.forEach(btn => {
  btn.onclick = (e) => {
    e.stopPropagation();
    const fishType = btn.getAttribute("data-fish");
    const price = parseInt(btn.getAttribute("data-price"));

    if (points >= price) {
      points -= price;
      pointsNum.textContent = points;

      const newFishWrapper = document.createElement("div");
      newFishWrapper.className = "fish-wrapper";

      const newLabel = document.createElement("div");
      newLabel.className = "fish-label";
      newLabel.textContent = "דג ללא שם - דרגה 1";

      const newImg = document.createElement("img");
      newImg.className = "fish";
      newImg.src = fishType + ".png";

      newFishWrapper.appendChild(newLabel);
      newFishWrapper.appendChild(newImg);
      aquarium.appendChild(newFishWrapper);

      const paddingX = 150;
      const paddingY = 100;
      const randomSpawnX = paddingX + Math.random() * (window.innerWidth - paddingX * 2);
      const randomSpawnY = paddingY + Math.random() * (window.innerHeight - paddingY * 2);

      setupFishBehavior(newFishWrapper, "דג ללא שם", randomSpawnX, randomSpawnY);
    }
  };
});

/* ===================== */
/* DECORATION SHOP SYSTEM */
/* ===================== */
const decorBuyButtons = document.querySelectorAll(".decor-buy-btn");
decorBuyButtons.forEach(btn => {
  btn.onclick = (e) => {
    e.stopPropagation();
    
    if (placingDecor) {
      placingDecor.remove();
      placingDecor = null;
    }

    const decorType = btn.getAttribute("data-decor");
    const price = parseInt(btn.getAttribute("data-price"));

    if (points >= price) {
      points -= price;
      pointsNum.textContent = points;

      // Close selection windows so the screen layout is wide open for planting
      decorWindow.classList.remove("visible");

      const imgPreview = document.createElement("img");
      imgPreview.src = decorType + ".png";
      imgPreview.className = "floating-decor";
      
      imgPreview.style.left = "-9999px";
      imgPreview.style.top = "-9999px";
      
      aquarium.appendChild(imgPreview);
      placingDecor = imgPreview;
    }
  };
});

/* ===================== */
/* FOOD SYSTEM */
/* ===================== */
let feeding = false;
let particles = [];
let foodImage = null;
let falling = [];

foodBtn.onclick = () => {
  if (!feeding) fileInput.click();
};

fileInput.onchange = () => {
  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    foodImage = e.target.result;
    particles = [];
    for (let i = 0; i < 20; i++) {
      particles.push({ x: Math.random(), y: Math.random() });
    }
    feeding = true;
  };
  reader.readAsDataURL(file);
  fileInput.value = "";
};

/* ===================== */
/* GLOBAL INPUT SENSORS  */
/* ===================== */
document.addEventListener("mousemove", (e) => {
  if (placingDecor) {
    // Left position tracks mouse X axis. Top is permanently locked to screen height base line.
    placingDecor.style.left = e.clientX + "px";
    placingDecor.style.top = window.innerHeight + "px";
    return; 
  }

  if (!feeding) return;

  floatingFoodIcon.style.display = "flex";
  floatingFoodIcon.style.left = (e.clientX - 85) + "px";
  floatingFoodIcon.style.top = (e.clientY - 85) + "px";
});

document.addEventListener("click", (e) => {
  if (placingDecor) {
    // Drop preview opacity properties and shift to static styling
    placingDecor.className = "placed-decor";
    placingDecor.style.left = e.clientX + "px";
    placingDecor.style.top = window.innerHeight + "px";

    // Decouple tracking variable references cleanly
    placingDecor = null;
    return;
  }

  if (!feeding || particles.length === 0 || !foodImage) return;

  let count = Math.min(5, particles.length);

  for (let i = 0; i < count; i++) {
    let p = particles.pop();

    let d = document.createElement("div");
    d.className = "food-drop";

    let px = e.clientX + (Math.random() * 40 - 20);
    let py = e.clientY + (Math.random() * 40 - 20);

    d.style.left = px + "px";
    d.style.top = py + "px";

    d.style.backgroundImage = "url(" + foodImage + ")";
    d.style.backgroundSize = "2000% 2000%";
    d.style.backgroundPosition =
      (p.x * 100) + "% " + (p.y * 100) + "%";

    aquarium.appendChild(d);

    falling.push({
      el: d,
      x: px,
      y: py,
      vy: 0.4,
      drift: (Math.random() - 0.5) * 0.3
    });
  }

  if (particles.length === 0) {
    feeding = false;
    floatingFoodIcon.style.display = "none";
  }
});

/* ===================== */
/* FOOD PHYSICS & EATING */
/* ===================== */
function updateFood() {
  for (let i = falling.length - 1; i >= 0; i--) {
    let f = falling[i];
    f.y += f.vy;
    f.x += f.drift;
    f.x += Math.sin(Date.now() * 0.002) * 0.2;

    f.el.style.left = f.x + "px";
    f.el.style.top = f.y + "px";

    let particleEaten = false;
    
    const foodRadius = 20;
    const foodCenterX = f.x + foodRadius;
    const foodCenterY = f.y + foodRadius;

    for (let fishObj of fishes) {
      const rect = fishObj.element.getBoundingClientRect();
      
      if (
        foodCenterX >= rect.left &&
        foodCenterX <= rect.right &&
        foodCenterY >= rect.top &&
        foodCenterY <= rect.bottom
      ) {
        fishObj.foodEatenCount++;
        fishObj.updateLabel();
        
        if (f.el.parentNode) {
          f.el.remove();
        }
        
        falling.splice(i, 1);
        particleEaten = true;
        break; 
      }
    }

    if (!particleEaten && f.y > window.innerHeight + 50) {
      if (f.el.parentNode) f.el.remove();
      falling.splice(i, 1);
    }
  }

  requestAnimationFrame(updateFood);
}
updateFood();

/* ===================== */
/* POPUP BUTTON ACTIONS */
/* ===================== */
saveBtn.onclick = () => {
  if (activeSelectedFish) {
    activeSelectedFish.fishName = input.value;
    activeSelectedFish.updateLabel();
  }
  popup.style.display = "none";
};

exitBtn.onclick = () => {
  popup.style.display = "none";
};
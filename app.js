const app = document.querySelector(".app");
const canvas = document.querySelector("#moodCanvas");
const context = canvas.getContext("2d");
const moodGrid = document.querySelector("#moodGrid");
const moodKicker = document.querySelector("#moodKicker");
const moodTitle = document.querySelector("#moodTitle");
const moodCopy = document.querySelector("#moodCopy");
const paletteName = document.querySelector("#paletteName");
const ritualText = document.querySelector("#ritualText");
const surpriseBtn = document.querySelector("#surpriseBtn");
const energyRange = document.querySelector("#energyRange");
const modeButtons = [...document.querySelectorAll(".mode-button")];

const moods = [
  {
    id: "calm",
    name: "平静",
    title: "把噪音调小一点",
    copy: "适合慢慢整理脑子，把今天拆成几件能完成的小事。",
    palette: "薄荷雾蓝",
    ritual: "倒一杯水，先做最小的那一步。",
    colors: ["#5ee0b7", "#7aa7ff", "#ffe071", "#09110f", "#d8fff1"],
  },
  {
    id: "bright",
    name: "开心",
    title: "今天可以亮一点",
    copy: "把界面推向清爽的柑橘光，适合庆祝、聊天和开一个新坑。",
    palette: "柑橘汽水",
    ritual: "放一首快歌，然后奖励自己一个勾选。",
    colors: ["#ffb23f", "#42d6a4", "#fff2a6", "#101014", "#fff8df"],
  },
  {
    id: "focus",
    name: "专注",
    title: "把注意力收回来",
    copy: "高对比、少分心，适合写代码、看资料、清单式推进。",
    palette: "墨绿电光",
    ritual: "开 25 分钟计时，只保留一个任务。",
    colors: ["#3ddc97", "#2f80ed", "#c8ff58", "#07120d", "#eefcf4"],
  },
  {
    id: "cozy",
    name: "松弛",
    title: "进入软软的离线感",
    copy: "偏暖、低速、轻颗粒，适合晚上复盘或给自己留一口气。",
    palette: "玫瑰可可",
    ritual: "把灯调暗，写下今天还不错的一件事。",
    colors: ["#ff8fab", "#d9a36a", "#9bd7d1", "#160d12", "#fff0f4"],
  },
  {
    id: "storm",
    name: "烦躁",
    title: "把乱流导出去",
    copy: "更锋利的颜色和运动感，把焦躁变成可见、可调、可放下的东西。",
    palette: "雷雨霓虹",
    ritual: "先深呼吸三次，再删掉一个不重要的待办。",
    colors: ["#8d7cff", "#24d6ff", "#ff5f7e", "#080816", "#f2f0ff"],
  },
];

const state = {
  mood: moods[0],
  energy: Number(energyRange.value) / 100,
  mode: "breathe",
  width: 0,
  height: 0,
  time: 0,
  particles: [],
};

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

function applyMood(mood) {
  state.mood = mood;
  app.className = `app mood-${mood.id}`;

  const [accent, accentTwo, accentThree, bg, soft] = mood.colors;
  document.documentElement.style.setProperty("--accent", accent);
  document.documentElement.style.setProperty("--accent-2", accentTwo);
  document.documentElement.style.setProperty("--accent-3", accentThree);
  document.documentElement.style.setProperty("--bg", bg);
  document.documentElement.style.setProperty("--soft", soft);

  moodKicker.textContent = mood.name;
  moodTitle.textContent = mood.title;
  moodCopy.textContent = mood.copy;
  paletteName.textContent = mood.palette;
  ritualText.textContent = mood.ritual;

  document.querySelectorAll(".mood-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.mood === mood.id);
  });
}

function buildMoodButtons() {
  moods.forEach((mood) => {
    const button = document.createElement("button");
    button.className = "mood-button";
    button.type = "button";
    button.dataset.mood = mood.id;
    button.innerHTML = `
      <span class="swatch" style="--swatch-a:${mood.colors[0]};--swatch-b:${mood.colors[1]}"></span>
      <span class="mood-name">${mood.name}</span>
    `;
    button.addEventListener("click", () => applyMood(mood));
    moodGrid.append(button);
  });
}

function resize() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = Math.floor(state.width * pixelRatio);
  canvas.height = Math.floor(state.height * pixelRatio);
  canvas.style.width = `${state.width}px`;
  canvas.style.height = `${state.height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  seedParticles();
}

function seedParticles() {
  const count = Math.round(Math.min(140, Math.max(72, state.width / 10)));
  state.particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * state.width,
    y: Math.random() * state.height,
    radius: 1.5 + Math.random() * 4.5,
    phase: Math.random() * Math.PI * 2,
    speed: 0.22 + Math.random() * 0.75,
    lane: index % 5,
  }));
}

function drawBackground() {
  const { width, height, mood, energy, mode } = state;
  const [accent, accentTwo, accentThree, bg] = mood.colors;
  const c1 = hexToRgb(accent);
  const c2 = hexToRgb(accentTwo);
  const c3 = hexToRgb(accentThree);

  context.clearRect(0, 0, width, height);
  context.fillStyle = bg;
  context.fillRect(0, 0, width, height);

  const wash = context.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, `rgba(${c1.r}, ${c1.g}, ${c1.b}, ${0.18 + energy * 0.14})`);
  wash.addColorStop(0.54, `rgba(${c2.r}, ${c2.g}, ${c2.b}, ${0.10 + energy * 0.08})`);
  wash.addColorStop(1, `rgba(${c3.r}, ${c3.g}, ${c3.b}, ${0.12 + energy * 0.1})`);
  context.fillStyle = wash;
  context.fillRect(0, 0, width, height);

  const centerX = width * (0.28 + Math.sin(state.time * 0.006) * 0.08);
  const centerY = height * (0.34 + Math.cos(state.time * 0.005) * 0.07);
  const halo = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) * 0.62);
  halo.addColorStop(0, `rgba(${c1.r}, ${c1.g}, ${c1.b}, ${0.22 + energy * 0.2})`);
  halo.addColorStop(0.48, `rgba(${c2.r}, ${c2.g}, ${c2.b}, 0.08)`);
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);

  context.globalCompositeOperation = "lighter";
  state.particles.forEach((particle) => {
    const modeBoost = mode === "focus" ? 0.32 : mode === "drift" ? 1.45 : 0.78;
    const wave = state.time * 0.012 * particle.speed * modeBoost + particle.phase;
    particle.x += Math.cos(wave + particle.lane) * (0.18 + energy * 0.85) * modeBoost;
    particle.y += Math.sin(wave * 0.9) * (0.22 + energy * 0.7) * modeBoost;

    if (particle.x < -20) particle.x = width + 20;
    if (particle.x > width + 20) particle.x = -20;
    if (particle.y < -20) particle.y = height + 20;
    if (particle.y > height + 20) particle.y = -20;

    const pulse = mode === "breathe" ? 1 + Math.sin(wave) * 0.36 : 1;
    context.beginPath();
    context.fillStyle = particle.lane % 3 === 0
      ? `rgba(${c1.r}, ${c1.g}, ${c1.b}, 0.42)`
      : particle.lane % 3 === 1
        ? `rgba(${c2.r}, ${c2.g}, ${c2.b}, 0.32)`
        : `rgba(${c3.r}, ${c3.g}, ${c3.b}, 0.28)`;
    context.arc(particle.x, particle.y, particle.radius * pulse * (1 + energy), 0, Math.PI * 2);
    context.fill();
  });
  context.globalCompositeOperation = "source-over";
}

function tick() {
  state.time += 1;
  drawBackground();
  requestAnimationFrame(tick);
}

buildMoodButtons();
applyMood(state.mood);
resize();
tick();

energyRange.addEventListener("input", (event) => {
  state.energy = Number(event.target.value) / 100;
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modeButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.mode = button.dataset.mode;
  });
});

surpriseBtn.addEventListener("click", () => {
  const nextMoods = moods.filter((mood) => mood.id !== state.mood.id);
  applyMood(nextMoods[Math.floor(Math.random() * nextMoods.length)]);
  const nextEnergy = 28 + Math.round(Math.random() * 68);
  energyRange.value = nextEnergy;
  state.energy = nextEnergy / 100;
});

window.addEventListener("resize", resize);

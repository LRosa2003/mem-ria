const BASE = ["🥰","🤐","🤡","💩","👽","🎅🏼","❤️‍🔥","🥇","🦖","🍕","🧠","🎲","⚡","🐙","🌵","🪐","🔮","🥶"];

const CONFIG = {
  pairs: 18,          // 36 cartas
  peek: 380,          // tempo vendo a carta (curto!)
  lives: 6,           // erros permitidos
  time: 90,           // segundos
  shuffleEvery: 4,    // a cada N erros, embaralha o que falta
  blindAfter: 20      // após 20s, cartas erradas "esquecem" mais rápido
};

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

const game = document.querySelector(".game");
const hud = document.createElement("div");
hud.className = "hud";
game.before(hud);

let deck, open = [], lives, errors, matched, time, timer, locked = false;

function render() {
  hud.textContent = `❤️ ${lives}  |  ⏱️ ${time}s  |  ✅ ${matched}/${CONFIG.pairs}`;
}

function build() {
  deck = shuffle([...BASE.slice(0, CONFIG.pairs), ...BASE.slice(0, CONFIG.pairs)]);
  game.innerHTML = "";
  deck.forEach(emoji => {
    const box = document.createElement("div");
    box.className = "item";
    box.dataset.emoji = emoji;
    box.addEventListener("click", () => flip(box));
    game.append(box);
  });
}

function flip(box) {
  if (locked || box.classList.contains("boxOpen") || box.classList.contains("boxMath")) return;
  box.classList.add("boxOpen");
  box.textContent = box.dataset.emoji;
  open.push(box);
  if (open.length === 2) {
    locked = true;
    const delay = time < CONFIG.time - CONFIG.blindAfter ? CONFIG.peek - 130 : CONFIG.peek;
    setTimeout(check, Math.max(150, delay));
  }
}

function check() {
  const [a, b] = open;
  if (a.dataset.emoji === b.dataset.emoji) {
    [a, b].forEach(c => c.classList.replace("boxOpen", "boxMath"));
    matched++;
    time += 2; // pequeno prêmio
  } else {
    [a, b].forEach(c => { c.classList.remove("boxOpen"); c.textContent = ""; });
    lives--;
    errors++;
    time -= 3; // penalidade
    if (errors % CONFIG.shuffleEvery === 0) reshuffle();
  }
  open = [];
  locked = false;
  render();

  if (matched === CONFIG.pairs) end("🏆 Você venceu o impossível!");
  else if (lives <= 0) end("💀 Sem vidas.");
}

// embaralha só as cartas ainda não encontradas — caos puro
function reshuffle() {
  const alive = [...game.querySelectorAll(".item:not(.boxMath)")];
  const emojis = shuffle(alive.map(c => c.dataset.emoji));
  alive.forEach((c, i) => { c.dataset.emoji = emojis[i]; c.textContent = ""; });
  game.classList.add("shake");
  setTimeout(() => game.classList.remove("shake"), 400);
}

function end(msg) {
  clearInterval(timer);
  locked = true;
  setTimeout(() => { alert(msg); start(); }, 300);
}

function start() {
  clearInterval(timer);
  lives = CONFIG.lives; errors = 0; matched = 0; time = CONFIG.time;
  open = []; locked = false;
  build();
  render();
  timer = setInterval(() => {
    time--;
    render();
    if (time <= 0) end("⏰ Tempo esgotado!");
  }, 1000);
}

start();

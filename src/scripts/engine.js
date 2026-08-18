const BASE = ["🥰","🤐","🤡","💩","👽","🎅🏼","❤️‍🔥","🥇","🦖","🍕","🧠","🎲","⚡","🐙","🌵","🪐","🔮","🥶"];

const CONFIG = {
  pairs: 18,
  peek: 380,
  lives: 6,          // vidas POR JOGADOR
  time: 300,
  shuffleEvery: 4,
  blindAfter: 60,
  players: 2         // 1 a 6
};

const shuffle = a => a.map(v => [Math.random(), v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);

const game = document.querySelector(".game");
const hud = document.createElement("div");
hud.className = "hud";
game.before(hud);

const bar = document.createElement("div");
bar.className = "hud";
bar.innerHTML = "👥 Jogadores: " +
  [1,2,3,4,5,6].map(n => `<button data-p="${n}">${n}</button>`).join("");
hud.before(bar);
bar.addEventListener("click", e => {
  if (!e.target.dataset.p) return;
  CONFIG.players = +e.target.dataset.p;
  start();
});

let deck, open = [], errors, matched, time, timer, locked = false;
let score, lives, turn;

const alivePlayers = () => lives.filter(l => l > 0).length;

function render() {
  const line = score.map((p,i) => {
    const dead = lives[i] <= 0;
    const tag = dead ? "☠️" : "❤️".repeat(Math.min(lives[i], 6));
    return `${i === turn && !dead ? "▶" : ""}P${i+1}: ${p}★ ${tag}`;
  }).join("   |   ");
  const m = String(Math.floor(time/60)), s = String(time%60).padStart(2,"0");
  hud.innerHTML = `⏱️ ${m}:${s} | ✅ ${matched}/${CONFIG.pairs}<br>${line}`;
  hud.classList.toggle("danger", time <= 15 || lives[turn] <= 1);
}

function build() {
  deck = shuffle([...BASE.slice(0,CONFIG.pairs), ...BASE.slice(0,CONFIG.pairs)]);
  game.innerHTML = "";
  deck.forEach(emoji => {
    const box = document.createElement("div");
    box.className = "item";
    box.dataset.emoji = emoji;
    box.addEventListener("click", () => flip(box));
    game.append(box);
  });
}

function nextTurn() {
  if (alivePlayers() === 0) return;
  do { turn = (turn + 1) % CONFIG.players; } while (lives[turn] <= 0);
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
  const [a,b] = open;
  if (a.dataset.emoji === b.dataset.emoji) {
    [a,b].forEach(c => c.classList.replace("boxOpen","boxMath"));
    matched++; score[turn]++; time += 2;   // acertou, joga de novo
  } else {
    [a,b].forEach(c => {
      c.classList.add("wrong");
      setTimeout(() => { c.classList.remove("wrong","boxOpen"); c.textContent = ""; }, 250);
    });
    lives[turn]--; errors++; time -= 3;
    if (errors % CONFIG.shuffleEvery === 0) reshuffle();
    nextTurn();
  }
  open = []; locked = false; render();

  if (matched === CONFIG.pairs) end("🎉 Tabuleiro limpo! " + winnerMsg());
  else if (alivePlayers() === 0) end("💀 Todos sem vidas! " + winnerMsg());
}

function winnerMsg() {
  if (CONFIG.players === 1) return `🏆 Você fez ${score[0]} pares!`;
  const max = Math.max(...score);
  const top = score.map((p,i) => p === max ? `P${i+1}` : null).filter(Boolean);
  return top.length > 1
    ? `🤝 Empate entre ${top.join(" e ")} com ${max} pares!`
    : `🏆 ${top[0]} venceu com ${max} pares!`;
}

function reshuffle() {
  const alive = [...game.querySelectorAll(".item:not(.boxMath)")];
  const emojis = shuffle(alive.map(c => c.dataset.emoji));
  alive.forEach((c,i) => { c.dataset.emoji = emojis[i]; c.textContent = ""; });
  game.classList.add("shake");
  setTimeout(() => game.classList.remove("shake"), 400);
}

function end(msg) {
  clearInterval(timer); locked = true;
  setTimeout(() => { alert(msg); start(); }, 300);
}

function start() {
  clearInterval(timer);
  errors = 0; matched = 0; time = CONFIG.time;
  open = []; locked = false;
  score = Array(CONFIG.players).fill(0);
  lives = Array(CONFIG.players).fill(CONFIG.lives);
  turn = 0;
  build(); render();
  timer = setInterval(() => {
    time--; render();
    if (time <= 0) end("⏰ Tempo esgotado! " + winnerMsg());
  }, 1000);
}

start();

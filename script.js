const shipTiers = [
  { id:"yellow", label:"Gulur", buy:30000, one:1000, two:3000, three:5000, sell:24000, swatch:"#d2b100" },
  { id:"lightBlue", label:"Ljósblár", buy:50000, one:2000, two:4000, three:6000, sell:40000, swatch:"#9fdcff" },
  { id:"green", label:"Grænn", buy:70000, one:3000, two:5000, three:7000, sell:56000, swatch:"#59bb63" },
  { id:"lightYellow", label:"Ljósgulur", buy:90000, one:4000, two:6000, three:8000, sell:72000, swatch:"#f4e7a6" },
  { id:"red", label:"Rauður", buy:110000, one:5000, two:7000, three:9000, sell:88000, swatch:"#df5d4f" },
  { id:"darkPink", label:"Dökkbleikur", buy:130000, one:7000, two:10000, three:13000, sell:104000, swatch:"#ce4d8f" },
  { id:"pink", label:"Bleikur", buy:150000, one:8000, two:11000, three:14000, sell:120000, swatch:"#efc7d7" },
  { id:"olive", label:"Ólífugrænn", buy:170000, one:9000, two:13000, three:16000, sell:136000, swatch:"#c8c639" },
  { id:"blue", label:"Blár", buy:190000, one:10000, two:14000, three:18000, sell:154000, swatch:"#43a0e8" }
];

const rowsEl = document.getElementById("rows");
const referenceListEl = document.getElementById("referenceList");
const resetBtn = document.getElementById("resetBtn");
const installBtn = document.getElementById("installBtn");
const installStatus = document.getElementById("installStatus");
let deferredPrompt = null;

function formatISK(value){
  return `${value.toLocaleString("is-IS")} kr.`;
}

function renderRows(){
  rowsEl.innerHTML = shipTiers.map((tier, index) => `
    <div class="data-row tier-${tier.id}">
      <div class="color-cell">
        <span class="swatch" style="background:${tier.swatch}"></span>
        ${tier.label}
      </div>
      <div>
        <div class="ship-controls">
          <button class="ship-btn" type="button" data-index="${index}" data-action="minus">−</button>
          <input class="ship-input" id="ships-${index}" type="number" min="0" value="0" />
          <button class="ship-btn" type="button" data-index="${index}" data-action="plus">+</button>
        </div>
      </div>
      <div class="money">${formatISK(tier.one)}</div>
      <div class="money">${formatISK(tier.two)}</div>
      <div class="money">${formatISK(tier.three)}</div>
    </div>
  `).join("");
}

function renderReference(){
  referenceListEl.innerHTML = shipTiers.map((tier) => `
    <div class="reference-item">
      <span class="swatch" style="background:${tier.swatch}"></span>
      <span><strong>${tier.label}</strong> — Kaup ${formatISK(tier.buy)} / Sala ${formatISK(tier.sell)}</span>
    </div>
  `).join("");
}

function getCount(index){
  const input = document.getElementById(`ships-${index}`);
  const value = Number(input.value);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function setCount(index, value){
  const input = document.getElementById(`ships-${index}`);
  input.value = Math.max(0, Math.floor(value));
}

function saveState(){
  const counts = shipTiers.map((_, index) => getCount(index));
  localStorage.setItem("utveg-counts-icelandic", JSON.stringify(counts));
}

function loadState(){
  try {
    const counts = JSON.parse(localStorage.getItem("utveg-counts-icelandic") || "[]");
    if (Array.isArray(counts)) {
      counts.forEach((count, index) => {
        if (index < shipTiers.length) setCount(index, Number(count) || 0);
      });
    }
  } catch (e) {}
}

function calculate(){
  let total1 = 0;
  let total2 = 0;
  let total3 = 0;
  shipTiers.forEach((tier, index) => {
    const count = getCount(index);
    total1 += count * tier.one;
    total2 += count * tier.two;
    total3 += count * tier.three;
  });
  document.getElementById("total1").textContent = formatISK(total1);
  document.getElementById("total2").textContent = formatISK(total2);
  document.getElementById("total3").textContent = formatISK(total3);
  document.getElementById("mult1").textContent = formatISK(total3);
  document.getElementById("mult2").textContent = formatISK(total3 * 2);
  document.getElementById("mult3").textContent = formatISK(total3 * 3);
  saveState();
}

function handleBoardClick(event){
  const btn = event.target.closest(".ship-btn");
  if (!btn) return;
  const index = Number(btn.dataset.index);
  const current = getCount(index);
  const next = btn.dataset.action === "plus" ? current + 1 : current - 1;
  setCount(index, next);
  calculate();
}

function handleInput(event){
  if (!event.target.matches(".ship-input")) return;
  const raw = Number(event.target.value);
  event.target.value = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  calculate();
}

function resetAll(){
  shipTiers.forEach((_, index) => setCount(index, 0));
  calculate();
}

async function registerSW(){
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
      installStatus.textContent = "Appið styður notkun án nets.";
    } catch (err) {
      installStatus.textContent = "Ekki tókst að virkja offline stuðning.";
    }
  }
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove("hidden");
  installStatus.textContent = "Ýttu á 'Setja upp app' til að bæta því á símann.";
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add("hidden");
});

window.addEventListener("appinstalled", () => {
  installStatus.textContent = "Appið hefur verið sett upp.";
  installBtn.classList.add("hidden");
});

renderRows();
renderReference();
loadState();
calculate();
rowsEl.addEventListener("click", handleBoardClick);
rowsEl.addEventListener("input", handleInput);
resetBtn.addEventListener("click", resetAll);
registerSW();

const defaults = { food: 78, energy: 64, fun: 92, clean: 55, coins: 2480, sound: true };
const state = { ...defaults, ...JSON.parse(localStorage.getItem('mimo-save') || '{}') };
const messages = { food: 'Hmm, que delícia! 🍓', clean: 'Estou brilhando! ✨', energy: 'Que soninho gostoso... 🌙', fun: 'Isso foi demais! 🎉' };
const gains = { food: 20, clean: 25, energy: 30, fun: 15 };
const speech = document.querySelector('#speech');
const toast = document.querySelector('#toast');
let speechTimer;

function saveGame() {
  localStorage.setItem('mimo-save', JSON.stringify(state));
}

function renderState() {
  ['food', 'energy', 'fun', 'clean'].forEach(name => {
    document.querySelector(`#${name}Value`).textContent = `${state[name]}%`;
    document.querySelector(`#${name}Bar`).style.width = `${state[name]}%`;
  });
  document.querySelector('#coins').textContent = state.coins.toLocaleString('pt-BR');
}

function say(message) {
  speech.textContent = message;
  speech.classList.add('show');
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => speech.classList.remove('show'), 2200);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function updateStat(name, amount) {
  state[name] = Math.min(100, state[name] + amount);
  document.querySelector(`#${name}Value`).textContent = `${state[name]}%`;
  document.querySelector(`#${name}Bar`).style.width = `${state[name]}%`;
  saveGame();
  say(messages[name]);
}

document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => updateStat(button.dataset.action, gains[button.dataset.action])));
document.querySelector('#creature').addEventListener('click', () => { updateStat('fun', gains.fun); document.querySelector('#creature').animate([{transform:'rotate(-2deg)'},{transform:'rotate(2deg)'},{transform:'rotate(0)'}], {duration:400}); });
document.querySelector('#soundButton').addEventListener('click', event => { state.sound = !state.sound; event.currentTarget.textContent = state.sound ? '♪' : '∕'; saveGame(); showToast(state.sound ? 'Som ativado' : 'Som desativado'); });
document.querySelector('#settingsButton').addEventListener('click', () => showToast('Configurações salvas na nuvem ☁️'));
document.querySelector('#coinButton').addEventListener('click', () => showToast('Lúmis são moedas raras do mundo Mimo ✦'));
document.querySelector('#seeAll').addEventListener('click', () => document.querySelector('.games-grid').scrollIntoView({behavior:'smooth'}));

const modal = document.querySelector('#gameModal');
document.querySelectorAll('[data-game]').forEach(button => button.addEventListener('click', () => {
  document.querySelector('#modalTitle').textContent = button.dataset.game;
  document.querySelector('#result').textContent = 'Pronto para começar?';
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
}));
document.querySelector('.close').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); stopRound(); }

let roundTimer;
let position = 10;
let direction = 1;
function stopRound(){ clearInterval(roundTimer); roundTimer = null; }
document.querySelector('#startGame').addEventListener('click', () => {
  stopRound(); position = 10; direction = 1;
  document.querySelector('#result').textContent = 'Acerte a faixa lilás!';
  roundTimer = setInterval(() => { position += 2.2 * direction; if(position >= 82 || position <= 2) direction *= -1; document.querySelector('#playTap').style.left = `${position}%`; }, 30);
});
document.querySelector('#playTap').addEventListener('click', () => {
  if (!roundTimer) return;
  stopRound();
  const success = position >= 38 && position <= 54;
  const prize = success ? 120 : 15;
  state.coins += prize;
  saveGame();
  document.querySelector('#coins').textContent = state.coins.toLocaleString('pt-BR');
  document.querySelector('#result').textContent = success ? `Perfeito! +${prize} Lúmis ✦` : `Quase! +${prize} Lúmis`;
  updateStat('fun', success ? 12 : 4);
});

let installPrompt;
const installButton = document.querySelector('#installButton');
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});
window.addEventListener('appinstalled', () => showToast('Mimo instalado no seu celular! 💜'));

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js');
renderState();
setTimeout(() => say('Que bom te ver! 💜'), 500);

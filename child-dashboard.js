import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "../firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

document.addEventListener('DOMContentLoaded', async () => {
  const id = getQueryParam('id');
  const nameTitle = document.getElementById('child-name-title');
  const saldoEl = document.getElementById('child-saldo');
  const metaEl = document.getElementById('child-meta');
  const logoutBtn = document.getElementById('child-logout');

  if (!id) {
    nameTitle.textContent = 'Criança não informada';
    return;
  }

  const dRef = doc(db, 'criancas', id);
  let lastSaldo = null;

  // ⚡ Verifica se já exibiu animação inicial neste dispositivo
  const animationKey = `coins_shown_${id}`;
  const alreadyShown = localStorage.getItem(animationKey) === "true";

  onSnapshot(dRef, (snap) => {
    if (!snap.exists()) {
      nameTitle.textContent = 'Registro não encontrado';
      saldoEl.textContent = 'R$ 0';
      metaEl.textContent = 'R$ 0';
      return;
    }

    const data = snap.data();
    nameTitle.textContent = data.nome || 'Nome';
    const saldo = Number(data.saldo) || 0;
    const meta = Number(data.meta) || 0;
    saldoEl.textContent = formatBRL(saldo);
    metaEl.textContent = formatBRL(meta);

    // 🎉 Animação lógica:
    // 1. Primeira vez no login -> só aparece se nunca mostrou antes
    if (!alreadyShown && lastSaldo === null) {
      animateCoins();
      localStorage.setItem(animationKey, "true");
    }
    // 2. Sempre que o saldo aumentar
    else if (lastSaldo !== null && saldo > lastSaldo) {
      animateCoins();
    }

    lastSaldo = saldo;
  }, err => {
    console.error('Erro onSnapshot criança:', err);
  });

  logoutBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  function formatBRL(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  // 🎊 Função da animação de moedas
  function animateCoins() {
    const container = document.createElement('div');
    container.classList.add('coin-container');
    document.body.appendChild(container);

    for (let i = 0; i < 40; i++) {
      const coin = document.createElement('div');
      coin.classList.add('coin');
      coin.textContent = "🪙";
      coin.style.left = `${Math.random() * 100}vw`;
      coin.style.animationDelay = `${Math.random() * 2}s`;
      container.appendChild(coin);
    }

    // Remove animação após 5s
    setTimeout(() => container.remove(), 5000);
  }
});

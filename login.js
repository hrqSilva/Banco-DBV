// js/login.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "../firebase-config.js"; // relativa à index.html -> js/login.js

// Inicializa Firebase e Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('login-error');

  if (!form) {
    console.warn('Elemento #login-form não encontrado no HTML.');
    return;
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    errorEl.style.display = 'none';
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
      showError('Informe usuário e senha.');
      return;
    }

    try {
      // 1) procura na coleção "usuarios" (admin)
      const usuariosRef = collection(db, 'usuarios');
      const qAdmin = query(usuariosRef, where('login', '==', username));
      const adminSnap = await getDocs(qAdmin);

      if (!adminSnap.empty) {
        // encontrou um admin com esse login
        const docs = adminSnap.docs;
        const docData = docs[0].data();
        if (docData.senha === password) {
          // login correto -> redireciona para admin
          window.location.href = 'admin.html';
          return;
        } else {
          showError('Usuário ou senha incorretos.');
          return;
        }
      }

      // 2) se não for admin, procurar na coleção "criancas" (campo 'nome' e 'senha')
      const criancasRef = collection(db, 'criancas');
      const qCrianca = query(criancasRef, where('nome', '==', username));
      const criancaSnap = await getDocs(qCrianca);

      if (!criancaSnap.empty) {
        const cdata = criancaSnap.docs[0].data();
        if (String(cdata.senha) === String(password)) {
          // sucesso -> abrir painel da criança (passar id da criança por query string)
          const docId = criancaSnap.docs[0].id;
          window.location.href = `child-dashboard.html?id=${encodeURIComponent(docId)}`;
          return;
        } else {
          showError('Usuário ou senha incorretos.');
          return;
        }
      }

      // não encontrou em nenhum lugar
      showError('Usuário não encontrado.');
    } catch (err) {
      console.error('Erro ao verificar login:', err);
      showError('Erro ao conectar com o banco. Verifique console.');
    }
  });

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.style.display = 'block';
  }
});

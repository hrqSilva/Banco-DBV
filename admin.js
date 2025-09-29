// js/admin.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore, collection, addDoc, doc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "../firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener('DOMContentLoaded', () => {
  const childSelect = document.getElementById('child-select');
  const nameInput = document.getElementById('child-name');
  const passInput = document.getElementById('child-password');
  const metaInput = document.getElementById('child-meta');
  const saldoInput = document.getElementById('child-saldo');

  const createBtn = document.getElementById('create-child');
  const saveBtn = document.getElementById('save-child');
  const deleteBtn = document.getElementById('delete-child');
  const msgEl = document.getElementById('admin-msg');

  let currentChildId = null;

  // Real-time listener: crianças ordenadas por nome
  const criancasRef = collection(db, 'criancas');
  const q = query(criancasRef, orderBy('nome'));
  onSnapshot(q, (snapshot) => {
    // atualiza select sempre que houver mudança
    populateChildSelect(snapshot.docs);
  }, (err) => {
    console.error('Erro onSnapshot crianças:', err);
    showMsg('Erro ao conectar ao banco (ouça console).', true);
  });

  function populateChildSelect(docs) {
    // preserve selection if possible
    const prevSel = childSelect.value;
    childSelect.innerHTML = '<option value="">-- Selecione --</option>';
    docs.forEach(d => {
      const data = d.data();
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = data.nome || '(sem nome)';
      childSelect.appendChild(opt);
    });
    // try restore selection
    if (prevSel) childSelect.value = prevSel;
  }

  childSelect.addEventListener('change', async () => {
    const id = childSelect.value;
    currentChildId = id || null;
    if (!id) {
      nameInput.value = passInput.value = metaInput.value = saldoInput.value = '';
      return;
    }
    // fetch single doc (we can also use onSnapshot for the doc)
    const dRef = doc(db, 'criancas', id);
    // Use onSnapshot for this doc to update real-time the fields
    onSnapshot(dRef, snap => {
      if (!snap.exists()) {
        showMsg('Criança não encontrada (foi excluída).', true);
        childSelect.value = '';
        currentChildId = null;
        return;
      }
      const data = snap.data();
      nameInput.value = data.nome ?? '';
      passInput.value = data.senha ?? '';
      metaInput.value = data.meta ?? 0;
      saldoInput.value = data.saldo ?? 0;
    }, err => {
      console.error('Erro ao observar doc:', err);
    });
  });

  createBtn.addEventListener('click', async () => {
    const nome = nameInput.value.trim();
    const senha = passInput.value.trim();
    const meta = Number(metaInput.value) || 0;
    const saldo = Number(saldoInput.value) || 0;
    if (!nome) return showMsg('Informe o nome da criança.', true);

    try {
      const newDoc = await addDoc(collection(db, 'criancas'), {
        nome, senha, meta, saldo
      });
      showMsg('Criança cadastrada com sucesso!');
      // select será atualizado automaticamente pelo onSnapshot
      childSelect.value = newDoc.id;
      currentChildId = newDoc.id;
    } catch (err) {
      console.error('Erro ao adicionar criança:', err);
      showMsg('Erro ao cadastrar criança. Veja console.', true);
    }
  });

  saveBtn.addEventListener('click', async () => {
    if (!currentChildId) return showMsg('Selecione uma criança primeiro.', true);
    try {
      const dRef = doc(db, 'criancas', currentChildId);
      await updateDoc(dRef, {
        nome: nameInput.value.trim(),
        senha: passInput.value,
        meta: Number(metaInput.value) || 0,
        saldo: Number(saldoInput.value) || 0
      });
      showMsg('Alterações salvas com sucesso!');
      // onSnapshot atualiza automaticamente
    } catch (err) {
      console.error('Erro ao salvar alterações:', err);
      showMsg('Erro ao salvar. Veja console.', true);
    }
  });

  deleteBtn.addEventListener('click', async () => {
    if (!currentChildId) return showMsg('Selecione uma criança primeiro.', true);
    if (!confirm('Tem certeza que deseja excluir esta criança?')) return;
    try {
      await deleteDoc(doc(db, 'criancas', currentChildId));
      showMsg('Criança excluída.');
      currentChildId = null;
      childSelect.value = '';
      nameInput.value = passInput.value = metaInput.value = saldoInput.value = '';
    } catch (err) {
      console.error('Erro ao excluir criança:', err);
      showMsg('Erro ao excluir. Veja console.', true);
    }
  });

  // logout button (simplesmente volta para index)
  document.getElementById('logout-btn').addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  function showMsg(text, isError = false) {
    msgEl.textContent = text;
    msgEl.style.color = isError ? '#b00020' : '#0a620a';
    setTimeout(() => msgEl.textContent = '', 4000);
  }
});

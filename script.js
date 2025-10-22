/* script gabungan - nav, mode, chat, biodata dinamis */
document.addEventListener('DOMContentLoaded', ()=>{

  // ==== NAV MENU HAMBURGER ====
  const burger = document.getElementById('burger');
  const nav = document.getElementById('navlinks');
  if(burger && nav) burger.addEventListener('click', ()=> nav.classList.toggle('show'));
  if(burger){
    burger.addEventListener('mouseenter', ()=> burger.classList.add('hover'));
    burger.addEventListener('mouseleave', ()=> burger.classList.remove('hover'));
  }

  // ==== MODE SWITCH ====
  const modeSwitch = document.getElementById('modeSwitch');
  const current = localStorage.getItem('alia_mode') || 'light';
  applyMode(current);
  if(modeSwitch) modeSwitch.addEventListener('click', ()=>{
    const next = (localStorage.getItem('alia_mode')||'light') === 'light' ? 'dark' : 'light';
    localStorage.setItem('alia_mode', next);
    applyMode(next);
  });

  // ==== BIODATA DINAMIS ====
  const params = new URLSearchParams(location.search);
  const dev = params.get('dev');

  const data = {
    d1: { name: 'Alya Putri', role: 'Frontend Developer', bio: 'Spesialis UI/UX dan JavaScript. Suka desain minimalis.', web: 'https://alya-web.com' },
    d2: { name: 'Raka Santoso', role: 'Backend Developer', bio: 'Spesialis server dan integrasi.', web: 'https://raka-web.com' }
  };

  const el = document.getElementById('bioContent');
  const webBtn = document.querySelector('.floating-dev');

  if(dev && data[dev]){
    const info = data[dev];
    el.innerHTML = `
      <h2>${info.name}</h2>
      <p><strong>${info.role}</strong></p>
      <p>${info.bio}</p>
    `;
    if(webBtn) webBtn.href = info.web;
  } else {
    el.innerHTML = `
      <h2>Tim Pengembang ALIA CAKE</h2>
      <p>Alya Putri — Frontend Developer</p>
      <p>Raka Santoso — Backend Developer</p>
    `;
    if(webBtn) webBtn.href = 'https://aliacake-dev.web.app';
  }

  // optional: fade-in animasi
  if(el) el.style.opacity = 0;
  setTimeout(()=>{ if(el) el.style.transition = 'opacity 0.6s'; if(el) el.style.opacity = 1; }, 50);

  // ==== PRODUCT BUTTONS FOR CHAT ====
  document.querySelectorAll('[data-product]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const name = btn.getAttribute('data-product');
      const user = JSON.parse(localStorage.getItem('alia_user')||'null');
      if(!user){ 
        localStorage.setItem('alia_pending_product', name);
        localStorage.setItem('alia_return_to','komunikasi.html');
        location.href='login.html';
        return;
      }
      appendMessage({sender:'user', name:user.name, content:'Saya tertarik dengan produk: '+name, ts:Date.now()});
      location.href='komunikasi.html';
    });
  });

  // ==== CHAT FILE UPLOAD ====
  const fileInput = document.getElementById('chatFile');
  if(fileInput){
    fileInput.addEventListener('change', ()=>{
      const file = fileInput.files[0];
      if(!file) return;
      const user = JSON.parse(localStorage.getItem('alia_user')||'null');
      if(!user){ alert('Silakan login dulu untuk mengirim foto'); return; }
      const reader = new FileReader();
      reader.onload = function(e){
        appendMessage({sender:'user', name:user.name, content:'', img:e.target.result, ts:Date.now()});
        setTimeout(()=>{
          appendMessage({sender:'admin', name:'ALIA CAKE', content:'Foto diterima, terima kasih!', img:null, ts:Date.now()});
          renderChat();
        }, 900);
        renderChat();
      };
      reader.readAsDataURL(file);
      fileInput.value = '';
    });
  }

}); // end DOMContentLoaded

// ==== MODE SWITCH FUNCTION ====
function applyMode(mode){
  const html = document.documentElement;
  const nav = document.getElementById('navlinks');
  if(mode === 'dark'){
    html.classList.add('dark-mode');
    if(nav) nav.style.background = '#111';
    if(document.getElementById('modeSwitch')) document.getElementById('modeSwitch').textContent = 'Mode: Gelap';
  } else {
    html.classList.remove('dark-mode');
    if(nav) nav.style.background = getComputedStyle(document.documentElement).getPropertyValue('--headerbg');
    if(document.getElementById('modeSwitch')) document.getElementById('modeSwitch').textContent = 'Mode: Terang';
  }
}

// ==== CHAT HELPERS ====
function getMessages(){ return JSON.parse(localStorage.getItem('alia_chat_messages')||'[]'); }
function setMessages(arr){ localStorage.setItem('alia_chat_messages', JSON.stringify(arr)); }
function appendMessage(msg){ const arr = getMessages(); arr.push(msg); setMessages(arr); }

function formatTime(ts){ const d = new Date(ts); return d.toLocaleString(); }
function escapeHtml(s){ return (s||'').toString().replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

function renderChat(){
  const chatArea = document.getElementById('chatArea');
  if(!chatArea) return;
  const arr = getMessages();
  chatArea.innerHTML = '';
  arr.forEach(m=>{
    const div = document.createElement('div');
    div.className = 'msg ' + (m.sender==='user' ? 'user' : 'admin');
    const who = m.sender==='user' ? (m.name || 'Anda') : 'Admin ALIA CAKE 🍰';
    let inner = '<div style="font-weight:600;margin-bottom:6px;font-size:13px">'+escapeHtml(who)+'</div>';
    if(m.content) inner += '<div>'+escapeHtml(m.content)+'</div>';
    if(m.img) inner += '<img src="'+m.img+'" alt="image">';
    inner += '<div style="font-size:11px;color:#999;margin-top:6px">'+formatTime(m.ts)+'</div>';
    div.innerHTML = inner;
    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;
  });
}

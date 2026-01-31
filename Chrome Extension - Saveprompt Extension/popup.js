const promptInput=document.getElementById('promptInput');
const promptTitle=document.getElementById('promptTitle');
const saveBtn=document.getElementById('saveBtn');
const searchInput=document.getElementById('searchInput');
const promptsList=document.getElementById('promptsList');

const editModal=document.getElementById('editModal');
const editTitle=document.getElementById('editTitle');
const editPrompt=document.getElementById('editPrompt');
const saveEditBtn=document.getElementById('saveEditBtn');
const cancelEditBtn=document.getElementById('cancelEditBtn');

let prompts=[];let editingId=null;
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function saveToStorage(){chrome.storage.local.set({saveprompt_prompts:prompts});}
function loadFromStorage(){chrome.storage.local.get(['saveprompt_prompts'],res=>{prompts=res.saveprompt_prompts||[];renderList();});}
function addPrompt(){
  const text=promptInput.value.trim();
  if(!text)return;
  const title=promptTitle.value.trim()||null;
  const item={id:uid(),title,text,created:Date.now()};
  prompts.unshift(item);
  saveToStorage();
  promptInput.value='';promptTitle.value='';
  renderList();
}
function deletePrompt(id){
  prompts=prompts.filter(p=>p.id!==id);
  saveToStorage();
  renderList();
}
function editPromptOpen(id){
  const p=prompts.find(x=>x.id===id);
  if(!p)return;
  editingId=id;
  editTitle.value=p.title||'';
  editPrompt.value=p.text;
  editModal.classList.remove('hidden');
}
function saveEdit(){
  const p=prompts.find(x=>x.id===editingId);
  if(!p)return;
  p.title=editTitle.value.trim()||null;
  p.text=editPrompt.value.trim();
  p.updated=Date.now();
  saveToStorage();
  editingId=null;
  editModal.classList.add('hidden');
  renderList();
}
function cancelEdit(){editingId=null;editModal.classList.add('hidden');}
async function copyToClipboard(text){
  try{await navigator.clipboard.writeText(text);}
  catch(e){
    const ta=document.createElement('textarea');
    ta.value=text;document.body.appendChild(ta);
    ta.select();document.execCommand('copy');
    document.body.removeChild(ta);
  }
}
function renderList(){
  const q=searchInput.value.trim().toLowerCase();
  promptsList.innerHTML='';
  const filtered=prompts.filter(p=>{
    if(!q)return true;
    return (p.title&&p.title.toLowerCase().includes(q))||(p.text&&p.text.toLowerCase().includes(q));
  });
  if(filtered.length===0){
    const li=document.createElement('li');
    li.className='item';
    li.innerHTML='<div class="preview" style="text-align:center;color:var(--muted)">No prompts found</div>';
    promptsList.appendChild(li);
    return;
  }
  filtered.forEach(p=>{
    const li=document.createElement('li');
    li.className='item';
    li.innerHTML=`
      <div class="meta">
        <div class="title">${p.title?escapeHtml(p.title):'<span style="color:var(--muted);font-weight:600">Untitled</span>'}</div>
        <div class="meta-right"><small>${new Date(p.created).toLocaleString()}</small></div>
      </div>
      <div class="preview">${escapeHtml(shorten(p.text,300))}</div>
      <div class="controls">
        <button class="icon-btn copy-btn">Copy</button>
        <button class="icon-btn edit-btn">Edit</button>
        <button class="icon-btn delete-btn">Delete</button>
      </div>
    `;
    li.querySelector('.copy-btn').addEventListener('click',()=>copyToClipboard(p.text));
    li.querySelector('.edit-btn').addEventListener('click',()=>editPromptOpen(p.id));
    li.querySelector('.delete-btn').addEventListener('click',()=>deletePrompt(p.id));
    promptsList.appendChild(li);
  });
}
function shorten(s,n){return s.length>n?s.slice(0,n)+'…':s;}
function escapeHtml(u){if(!u)return'';return u.replace(/[&<"'>]/g,m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m]));}
saveBtn.addEventListener('click',addPrompt);
searchInput.addEventListener('input',renderList);
saveEditBtn.addEventListener('click',saveEdit);
cancelEditBtn.addEventListener('click',cancelEdit);
editModal.addEventListener('click',e=>{if(e.target===editModal)cancelEdit();});
document.addEventListener('DOMContentLoaded',loadFromStorage);

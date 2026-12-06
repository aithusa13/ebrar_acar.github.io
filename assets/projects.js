{
  const dlg=document.getElementById('modal'), body=document.getElementById('modal-body');
  let opener=null;
  function open(card){
    opener=card;
    body.replaceChildren(card.querySelector('template.detail').content.cloneNode(true));
    body.scrollTop=0;
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
    body.querySelectorAll('video').forEach(v=>{const p=v.play(); if(p&&p.catch) p.catch(()=>{});});
  }
  function close(){ if(dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  const zoom=document.getElementById('zoom');
  function unzoom(){ zoom.classList.remove('on'); zoom.replaceChildren(); }
  body.addEventListener('click',e=>{
    const m=e.target.closest('.gallery img, .gallery video'); if(!m) return;
    const c=m.cloneNode(true); c.removeAttribute('style');
    if(c.tagName==='VIDEO'){ c.muted=true; c.loop=true; c.playsInline=true; c.controls=true; }
    const cap=document.createElement('p'); cap.className='mono'; cap.textContent=(m.parentElement.querySelector('figcaption')||{}).textContent||'';
    zoom.replaceChildren(c,cap); zoom.classList.add('on');
    if(c.tagName==='VIDEO'){const p=c.play(); if(p&&p.catch) p.catch(()=>{});}
  });
  zoom.addEventListener('click',e=>{ if(e.target.tagName!=='VIDEO') unzoom(); });
  dlg.addEventListener('cancel',e=>{ if(zoom.classList.contains('on')){ e.preventDefault(); unzoom(); } });
  dlg.addEventListener('close',()=>{
    unzoom();
    body.querySelectorAll('video').forEach(v=>v.pause());
    body.replaceChildren();
    if(opener) opener.querySelector('.more').focus();
  });
  document.querySelectorAll('.card').forEach(c=>c.addEventListener('click',()=>open(c)));
  const fromHash=()=>{ const id=location.hash.slice(1); const c=/^p[1-6]$/.test(id)&&document.getElementById(id); if(c){ c.scrollIntoView({block:'center'}); open(c); } };
  fromHash(); addEventListener('hashchange',fromHash);
  dlg.querySelector('.close').addEventListener('click',close);
  dlg.addEventListener('click',e=>{ if(e.target===dlg) close(); });
}

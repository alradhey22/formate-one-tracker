(()=>{
  const button=document.getElementById('mode14');
  function paint(mode){
    document.body.dataset.light=String(mode==='light');
    const label=mode==='light'?'Dark mode':'Light mode';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+(mode==='light'?'<path d="M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>')+'</svg>';
  }
  paint(localStorage.getItem('f1-appearance')||'light');
  button.onclick=()=>{
    const mode=document.body.dataset.light==='true'?'dark':'light';
    paint(mode);
    localStorage.setItem('f1-appearance',mode);
  };
})();

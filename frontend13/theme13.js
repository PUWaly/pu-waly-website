(() => {
 let mode='auto';
 try { const p=localStorage.getItem('puwaly.theme13'); if(['light','dark'].includes(p)){mode=p;document.documentElement.dataset.theme=p;} } catch {}
 document.documentElement.classList.toggle('dim8',mode==='dark'||mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
})();

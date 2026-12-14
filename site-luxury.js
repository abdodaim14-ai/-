/* DAEM luxury loading + gentle reveal; visual-only enhancement */
(()=>{'use strict';
 const logo='https://i.postimg.cc/0yZxfgx2/Picsart-26-01-13-17-01-28-072.png';
 const mount=()=>{
  if(!document.body||document.getElementById('daaLuxuryLoader'))return;
  const loader=document.createElement('div');
  loader.id='daaLuxuryLoader';loader.setAttribute('role','status');loader.setAttribute('aria-label','جارٍ تحميل منصة داعم المواهب');
  loader.innerHTML='<div class="daa-loader-inner"><img class="daa-loader-logo" src="'+logo+'" alt="شعار داعم المواهب"><div class="daa-loader-title">داعم المواهب للقرآن الكريم</div><div class="daa-loader-sub">نُرافق صوتك في رحلته لخدمة كتاب الله</div><div class="daa-loader-line" aria-hidden="true"></div></div>';
  document.body.appendChild(loader);
  const hide=()=>{window.setTimeout(()=>loader.classList.add('is-hidden'),450);window.setTimeout(()=>loader.remove(),1200)};
  if(document.readyState==='complete')hide();else window.addEventListener('load',hide,{once:true});
  window.setTimeout(hide,6500);
  if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   const nodes=document.querySelectorAll('.glass-card,.daa-quick-links>a,.daa-steps>div,.daa-hero');
   nodes.forEach((node,index)=>{node.classList.add('daa-reveal');node.style.transitionDelay=Math.min(index%5,4)*65+'ms'});
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('daa-visible');observer.unobserve(entry.target)}
   }),{threshold:.08,rootMargin:'0px 0px -30px 0px'});
   nodes.forEach(node=>observer.observe(node));
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
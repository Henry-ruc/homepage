(() => {
  const $ = selector => document.querySelector(selector);
  const panel = $('#panel'), bar = $('.titlebar'), content = $('.contents');
  const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'});
  const tick = () => { $('.clock time').textContent=clock.format(new Date()); };
  tick();
  setInterval(tick,10000);

  // Keep the full title bar reachable after dragging or changing viewport size.
  const bounds = $('main');
  let drag = null;
  function move(dx=0,dy=0) {
    panel.style.transform = '';
    const b = panel.getBoundingClientRect(), space = bounds.getBoundingClientRect();
    dx = Math.min(space.right-b.right,Math.max(space.left-b.left,dx));
    dy = Math.min(space.bottom-b.bottom,Math.max(space.top-b.top,dy));
    panel.style.transform = 'translate('+dx+'px,'+dy+'px)';
  }
  bar.onpointerdown = e => {
    if(!e.isPrimary || e.button || e.target.closest('button,a') || getComputedStyle(bar).touchAction==='auto' || panel.classList.contains('big')) return;
    const initial = new DOMMatrix(getComputedStyle(panel).transform);
    drag = [e.clientX-initial.e,e.clientY-initial.f];
    bar.setPointerCapture(e.pointerId);
  };
  bar.onpointermove = e => {if(drag) move(e.clientX-drag[0],e.clientY-drag[1]);};
  bar.onlostpointercapture = () => {drag=null;};
  window.addEventListener('resize',()=>move());
  $('.max').onclick = function(){
    const big = panel.classList.toggle('big');
    this.title = big?'Restore window':'Maximise window';
    this.setAttribute('aria-label',this.title);
    this.setAttribute('aria-pressed',String(big));
    move();
  };
  if($('#home')){
    const opener = $('.dock a[aria-current]');
    $('.close').onclick = () => {
      panel.hidden=true;
      opener.removeAttribute('aria-current');
      opener.focus({preventScroll:true});
    };
    for(const link of [opener,$('.brand')]) link.onclick = e => {
      if(e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      panel.hidden=false;
      opener.setAttribute('aria-current','page');
      move();
      content.focus({preventScroll:true});
    };
    const items = [...document.querySelectorAll('.bulletin a')];
    let item = 0;
    document.querySelectorAll('.bulletin button').forEach((button,i)=>{
      button.onclick=()=>{
        items[item].hidden=true;
        item=(item+(i?1:-1)+items.length)%items.length;
        items[item].hidden=false;
      };
    });
    for(let i=0;i<36;i++){
      const mote=document.createElement('i');
      mote.style.left=(i*43.63%100)+'%';
      mote.style.top=(i*21.27%99)+'%';
      mote.style.animationDelay=-(i*1.77%19)+'s';
      $('.dust').append(mote);
    }
  }

  const dialog=$('#viewer'), image=$('#viewer img');
  let visible=[], position=0;
  function show(offset){
    position=(position+offset+visible.length)%visible.length;
    const link=visible[position];
    image.src=link.href;
    image.alt=link.querySelector('img')?.alt || link.dataset.caption || '';
    $('.original').href=link.href;
    $('#viewer figcaption').textContent=link.dataset.caption || image.alt;
    $('.count').textContent=(position+1)+' / '+visible.length;
    $('.previous').hidden=$('.next').hidden=visible.length===1;
  }
  for(const link of document.querySelectorAll('a[data-zoom]')){
    link.onclick=e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      visible=[...document.querySelectorAll('a[data-zoom]')].filter(a=>a.getClientRects().length);
      position=visible.indexOf(link);
      show(0);
      dialog.showModal();
    };
  }
  $('.previous').onclick=()=>show(-1);
  $('.next').onclick=()=>show(1);
  $('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog) dialog.close();};
  document.addEventListener('keydown',e=>{
    if(dialog.open){
      if(e.key==='ArrowRight') show(1);
      if(e.key==='ArrowLeft') show(-1);
      return;
    }
    if(e.key==='Escape' && !panel.hidden){
      if(panel.classList.contains('big')) $('.max').click();
      else if($('#home')) $('.close').click();
    }
  });
  let start=null;
  image.addEventListener('touchstart',e=>{ start=e.touches.length===1?e.touches[0]:null; },{passive:true});
  image.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy)) show(dx<0?1:-1);
    start=null;
  },{passive:true});
  for(const button of document.querySelectorAll('[data-copy]')){
    const initial=button.textContent;
    button.setAttribute('aria-live','polite');
    button.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent='Copied!';
      }catch{
        const range=document.createRange();
        range.selectNodeContents(button.parentElement.querySelector('a'));
        const selection=getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent='Email selected';
      }
      setTimeout(()=>{button.textContent=initial;},2100);
    };
  }
})();

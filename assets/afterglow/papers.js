(() => {
  const finder = document.querySelector('.finder');
  const input = finder.querySelector('input');
  const buttons = [...finder.querySelectorAll('[data-type]')];
  const empty = document.querySelector('.empty');
  const entries = [...document.querySelectorAll('.paper-row')].map(row => ({
    row, category:row.dataset.kind,
    keywords:[row.dataset.short, row.querySelector('h2').innerText, row.querySelector('.byline').innerText,
              row.querySelector('.meta').innerText, row.querySelector('.summary').innerText].join(' ').toLowerCase()
  }));
  let type = 'all';
  function apply(){
    const words=input.value.toLowerCase().trim().split(/\s+/);
    let count=0;
    for (const {row,category,keywords} of entries) {
      row.hidden=(type!=='all' && type!==category) || !words.every(word=>keywords.includes(word));
      if(!row.hidden) count++;
    }
    for(const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.type===type));
    document.querySelector('#count').textContent=count+(count===1?' paper':' papers');
    empty.hidden=count!==0;
  }
  finder.hidden=false;
  for(const b of buttons) b.onclick=()=>{type=b.dataset.type; apply();};
  input.addEventListener('input',apply);
  empty.querySelector('button').onclick=()=>{input.value=''; type='all'; apply();input.focus();};
  window.addEventListener('pageshow',apply);
  apply();
})();

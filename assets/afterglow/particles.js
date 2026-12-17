// Matrix Loom is aligned with the window and open book in twilight.webp.
(() => {
  const canvas=document.querySelector('#cloud'), toggle=document.querySelector('#motion');
  const room=canvas.parentElement, panel=document.querySelector('#panel');
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx){canvas.hidden=true;return;}
  toggle.hidden=false;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const sprites = new Map();
  function haze(ctx,x,y,r,color,power) {
    if(power<=0) return;
    let stamp=sprites.get(color);
    if(!stamp){
      stamp=document.createElement('canvas');
      stamp.width=stamp.height=96;
      const pen=stamp.getContext('2d');
      const radial=pen.createRadialGradient(48,48,0,48,48,48);
      for(const [d,a] of [[0,'ff'],[.16,'9f'],[.42,'44'],[.70,'11'],[1,'00']]) radial.addColorStop(d,color+a);
      pen.fillStyle=radial;
      pen.fillRect(0,0,96,96);
      sprites.set(color,stamp);
    }
    ctx.globalAlpha=Math.min(power,1);
    ctx.drawImage(stamp,x-r,y-r,r*2,r*2);
    ctx.globalAlpha=1;
  }
  function glint(ctx,x,y,r,tint,alpha=1) {
    if(alpha<=0 || r<.5) return;
    x=Math.round(x); y=Math.round(y);
    const u=Math.max(1,Math.round(.17*r));
    haze(ctx,x,y,r*2.7,tint,alpha*.46);
    ctx.fillStyle=tint; ctx.globalAlpha=Math.min(1,alpha);
    ctx.fillRect(x-r,y-u/2,2*r,u);
    ctx.fillRect(x-u/2,y-r,u,2*r);
    ctx.fillRect(x-u*1.5,y-u*1.5,u*3,u*3);
    ctx.globalAlpha=1;
  }

  // Each band mixes four neighbouring rows. The columns are shared by input and output.
  function createLoom(ctx, random) {
    const {sin,cos,PI}=Math;
    const tau=2*PI;
    const gold=['#ff9252','#ffbd64','#ffdd91'], aqua=['#36ddb6','#4ff7ce','#89ffeb'];
    const dust=Array.from({length:3000},(_,i)=>({
      row:i%12,u:random(),j:(random()-.5)*(1+20*random()**3),size:.5+random()**3*1.9,speed:.20+random()*.15
    }));
    const stars=Array.from({length:84},()=>[120+420*random(),95+260*random(),tau*random(),.25+random()]);
    const data=Array.from({length:96},()=>random()*tau);
    const sums=new Float64Array(24);
    const rows=Array.from({length:12},()=>new Float32Array(8));
    function curve(a,b,c,d,t) {
      const v=1-t;
      return v*v*v*a+3*t*v*v*b+3*t*t*v*c+t*t*t*d;
    }
    function matrix(x,y,n,colors,time,lean){
      ctx.save();
      ctx.translate(x,y);
      ctx.transform(1,lean,.045,1,0,0);
      const pitch=n===12?13:15;
      const w=pitch*8,h=pitch*n;
      haze(ctx,0,0,w,colors[0],.16);
      ctx.fillStyle=colors[1];
      for(const sign of [-1,1]){
        const a=sign*(w/2+6);
        ctx.fillRect(a-1,-h/2-5,2,h+10);
        for(const side of [-1,1]) ctx.fillRect(a,side*(h/2+5)-1,-sign*7,2);
      }
      for(let j=0;j<n;j++){
        for(let k=0;k<8;k++){
          const row=Math.floor(j/4),i=j*8+k;
          let v;
          if(n===12){
            v=.17+.83*(.5+.5*sin(data[i]+time*1.8+j*.31))**1.38;
            sums[row*8+k]+=v*.25;
          }else v=sums[i];
          const pos=(k-3.5)*pitch,high=(j-(n-1)*.5)*pitch;
          const side=Math.round(pitch*(.42+.35*v));
          const tint=colors[Math.min(2,Math.floor(v*3))];
          ctx.fillStyle=tint;
          ctx.globalAlpha=.18+.8*v;
          ctx.fillRect(pos-side/2,high-side/2,side,side);
          ctx.globalAlpha=1;
          haze(ctx,pos,high,pitch*1.4,tint,.27*v);
          if(v>.84 || (n===3 && v>.59)){
            ctx.fillStyle='#fff6c9';
            ctx.fillRect(pos-side/2,high-side/2,side*.52,1.6);
          }
        }
      }
      ctx.restore();
    }
    return (t,dx,dy)=>{
      ctx.globalCompositeOperation='lighter';
      const ax=169+dx*17,ay=250+dy*14+sin(t*.75)*5;
      const bx=482+dx*28,by=172+dy*32+sin(t*.75-1.7)*6;
      const mx=322+dx*38+sin(.8*t)*6,my=(ay+by)*.5-9+dy*38;
      const tilt=.22+dx*.23+.07*sin(t*.84);
      // A broad stream from the book feeds the input table.
      for(let i=0;i<1040;i++){
        const p=dust[i],u=(p.u+t*p.speed*.76)%1;
        const a=u*8-t*1.12+(p.row%4)*PI*.5;
        const x=curve(267,290,139,ax,u)+sin(a)*(3+24*u)+p.j*(.65+u);
        const y=curve(521,446,421,ay+77,u)+cos(a)*8+p.j;
        ctx.fillStyle=gold[i%3];
        ctx.globalAlpha=(.34+.58*sin(u*PI))*(.8+.2*cos(8*u+t));
        ctx.fillRect(x,y,p.size,p.size);
      }
      ctx.globalAlpha=1;
      haze(ctx,267,513,51,'#ff9b48',.6);
      // A narrow moving eye catches each stream before its four threads meet.
      ctx.save();ctx.translate(mx,my);ctx.rotate(tilt);
      haze(ctx,0,0,75,'#67efd0',.15);
      for(let i=0;i<2;i++){
        ctx.strokeStyle=i?'#ffefb3':'#75ffdc';
        ctx.globalAlpha=i?.8:.48;
        ctx.lineWidth=i?1.1:.8;
        ctx.beginPath();ctx.ellipse(0,0,19+i*5,64+i*8,0,0,tau);ctx.stroke();
      }
      for(let i=0;i<480;i++){
        const p=dust[i],a=p.u*tau+t*.48;
        const x=(24+p.j*.58)*cos(a),y=(72+p.j*.58)*sin(a);
        ctx.globalAlpha=.74-.22*sin(a);
        ctx.fillStyle=a%tau<PI?'#ffb956':'#a1ffeb';
        ctx.fillRect(x,y,p.size,p.size);
      }
      for(let i=0;i<4;i++){
        const a=i*PI*.5+t*.67;
        glint(ctx,24*cos(a),72*sin(a),i%2?3:5,'#ffe4a2');
      }
      ctx.restore();
      const x0=ax+61,x1=bx-69;
      const color=ctx.createLinearGradient(x0,0,x1,0);
      color.addColorStop(0,'#ff9a47');color.addColorStop(.47,'#ffedab');color.addColorStop(.65,'#88ffde');color.addColorStop(1,'#2decdb');
      for(let i=0;i<12;i++){
        const group=Math.floor(i/4)-1, band=i%4-1.5;
        const h=rows[i], twist=t*.91+i*.61;
        h[0]=ay+(i-5.5)*13-7;
        h[1]=h[0]+sin(twist)*11-6;
        h[2]=my+group*11+band*3.3+sin(twist)*4;
        h[3]=my+group*8+band*2+sin(twist)*3;
        h[4]=my+group*10+cos(twist)*6;
        h[5]=by+group*15+4+sin(twist)*5;
        h[6]=by+group*15+5;
        ctx.strokeStyle=color;
        ctx.globalAlpha=.41;ctx.lineWidth=.72;
        ctx.beginPath();ctx.moveTo(x0,h[0]);
        ctx.bezierCurveTo(x0+49,h[1],mx-27,h[2],mx,h[3]);
        ctx.bezierCurveTo(mx+26,h[4],x1-50,h[5],x1,h[6]);ctx.stroke();
      }
      ctx.fillStyle=color;
      for(const p of dust){
        const u=(p.u+t*p.speed)%1,h=rows[p.row];
        const a=u<.5,v=a?2*u:2*u-1;
        const x=a?curve(x0,x0+49,mx-27,mx,v):curve(mx,mx+26,x1-50,x1,v);
        const y=a?curve(h[0],h[1],h[2],h[3],v):curve(h[3],h[4],h[5],h[6],v);
        const f=a?1:.52;
        ctx.globalAlpha=(.18+.38*p.size)*f;
        ctx.fillRect(x,y+p.j*f,p.size,p.size);
      }
      ctx.globalAlpha=1;
      haze(ctx,mx,my,40,'#ffcd76',.77);
      sums.fill(0);
      matrix(ax,ay,12,gold,t,-.117+.025*dy);
      matrix(bx,by,3,aqua,t,-.082+.04*dy);
      for(const [x,y,a,s] of stars){
        const u=(.5+.5*sin(a+t*1.23))**5;
        glint(ctx,x+dx*9+4*sin(a+.33*t),y+5*cos(a+.45*t),s*(1+3.7*u),x<mx?'#ffda89':'#9affed',.3+.68*u);
      }
    };
  }

  let seed=73, drag=null;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const scene=createLoom(ctx,random);
  const blur=document.createElement('canvas'), soft=blur.getContext('2d',{alpha:false});
  let sized=false, visible=false, playing=!still.matches, raf, last, time=0, x=0, y=0;
  function draw(){
    if(!canvas.width) return;
    const w=canvas.width,h=canvas.height;
    ctx.fillStyle='#000';
    ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.setTransform(w/640,0,0,h/580,0,0);
    scene(time,x,y);
    ctx.restore();
    // Two glow scales keep pinpoint pixels sharp even on a small display.
    soft.drawImage(canvas,0,0,blur.width,blur.height);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.55;
    ctx.drawImage(blur,0,0,w,h);
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }
  function size(){
    const box=canvas.getBoundingClientRect();
    if(!box.width || !box.height) return;
    const scale=Math.min(1.8,devicePixelRatio,1120/box.width,1020/box.height);
    const w=Math.round(box.width*scale),h=Math.round(box.height*scale);
    if(canvas.width===w && canvas.height===h && sized) return;
    sized=true;
    canvas.width=w; canvas.height=h;
    blur.width=Math.ceil(w/9); blur.height=Math.ceil(h/9);
    draw();
  }
  function tick(now){
    const elapsed=now-last;
    if(elapsed >= 26){
      time+=Math.min(100,elapsed)/1000;
      last=now;
      draw();
    }
    raf=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(raf);
    if(playing && visible && !document.hidden){
      last=performance.now();
      raf=requestAnimationFrame(tick);
    }
  }
  function move(a,b){
    const limit=n=>Math.min(1,Math.max(-1,n));
    x=limit(a); y=limit(b);
    if(!playing) draw();
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  size();

  const small=matchMedia('(max-width:775px), (max-aspect-ratio:9/10),(max-width:900px) and (max-aspect-ratio:11/10)');
  function fitRoom(){
    if(!small.matches || panel.hidden || panel.classList.contains('big'))return;
    const gap=panel.getBoundingClientRect().top-room.parentElement.getBoundingClientRect().top;
    room.style.setProperty('--illustration-height',Math.max(innerWidth*.742,gap/.739)+'px');
  }
  new ResizeObserver(fitRoom).observe(panel);
  window.addEventListener('resize',fitRoom);
  document.fonts.ready.then(fitRoom);
  fitRoom();

  function motion(flag){
    playing=flag;
    document.body.classList.toggle('is-still',!playing);
    toggle.dataset.playing=String(playing);
    toggle.title=playing?'Pause particles':'Play particles';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.querySelector('use').setAttribute('href',playing?'#pause':'#play');
    schedule();
  }
  toggle.onclick=()=>motion(!playing);
  still.addEventListener('change',()=>motion(!still.matches));
  motion(playing);
  canvas.onpointerdown=e=>{
    if(e.button || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag=[x,y,e.clientX,e.clientY];
  };
  canvas.onpointermove=e=>{
    if(!drag || !e.isPrimary)return;
    const s=5.7/canvas.getBoundingClientRect().width;
    move(drag[0]+(e.clientX-drag[2])*s,drag[1]+(e.clientY-drag[3])*s);
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.ondblclick=()=>move(0,0);
  canvas.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    switch(e.key){
      case 'ArrowLeft':move(x-.2,y);break;
      case 'ArrowRight':move(x+.2,y);break;
      case 'ArrowUp':move(x,y-.2);break;
      case 'ArrowDown':move(x,y+.2);break;
      case 'Home':move(0,0);break;
      case ' ':motion(!playing);break;
      default:return;
    }
    e.preventDefault();
  });
})();

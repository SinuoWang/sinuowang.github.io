/* Ink, tide and gulls. The HTML illustration remains the still fallback.
   All paths below use its 2141 × 734 coordinate system. */
(() => {
  'use strict';
  const W = 2141, H = 734, horizon = 315;
  const {PI, cos, sin, abs, exp, floor, min, max} = Math;
  const tau = 2 * PI;
  const sat = x => max(0, min(1, x));
  const smooth = x => (x = sat(x), x*x*(3-2*x));
  const bell = x => exp(-x*x);
  const phase = n => n - floor(n);
  const ink = '#2b2724', paper = '#fffaf2';

  function generator(seed) {
    return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  }
  // A static sky layer hides the three printed birds only while the new
  // flight paths are displayed. No part of the print is stretched or animated.
  function makeSky(image, makeCanvas) {
    const sky = makeCanvas(266, 130), ctx = sky.getContext('2d');
    ctx.drawImage(image, 1759, 38, 266, 130, 0, 0, 266, 130);
    ctx.globalCompositeOperation = 'destination-in';
    for (const [x,y] of [[266,0],[0,130]]) {
      const edge = ctx.createLinearGradient(0,0,x,y);
      edge.addColorStop(0, 'transparent');
      edge.addColorStop(.12, '#000');
      edge.addColorStop(.89, '#000');
      edge.addColorStop(1, 'transparent');
      ctx.fillStyle = edge;
      ctx.fillRect(0,0,266,130);
    }
    return sky;
  }

  // The flight circuit is an ellipse in horizontal space. The heading sets
  // foreshortening, depth changes the apparent span, and each bird banks
  // through the turns. The outer primaries trail the wrist on the upstroke.
  const flock = [
    {cx:1426, rx:491, angle:.53, y:155, r:57, beat:1.46, seed:.35},
    {cx:1355, rx:431, angle:1.31, y:217, r:39, beat:1.72, seed:2.7},
    {cx:1499, rx:475, angle:.02, y:268, r:30, beat:1.58, seed:4.7}
  ];
  function gull(ctx, b, t, compact) {
    const k=b.seed, a=b.angle+t*.164 + .068*sin(t*.51+k);
    const near=sin(a), turn=cos(a);
    const heading=Math.atan2(-near,turn*1.91);
    const fx=sin(heading), fz=cos(heading);
    const scale = b.r*(.90+.1*near)*(1+.18*compact);
    const cycle=t*b.beat*tau+k+.26*sin(.83*t+k);
    const power=smooth((sin(t*1.15+k)+.24*sin(t*1.79+.77*k)+.10)*1.95);
    const pitch=.12+.055*sin(.73*t+k);
    const bank=-.26*turn+.16*sin(.68*t+k);
    const swing=.26 + power*(.038+.57*sin(cycle));
    const tip=swing*.63-.32+power*(.33*sin(cycle-.76)-.06);
    const x=890+(b.cx+b.rx*turn+17*sin(.53*t+k)-890)*(1-.355*compact);
    const y=b.y+9*sin(.164*t+.96)+6*sin(.54*t+k)+2*sin(t*.95+k)
              +power*scale*.036*sin(cycle+1.92);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.lineCap='round'; ctx.lineJoin='round';
    // Project a point specified in bird-local forward, right and up axes.
    const project=(f,r,h) => {
      const lateral = r*cos(bank)-h*sin(bank);
      const up = r*sin(bank)+h*cos(bank);
      return [f*fx+lateral*fz, -up+pitch*(f*fz-lateral*fx)];
    };
    const pt = (p,q,s) => [p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s];
    const width = max(.026,(1.55+.56*compact)/scale);
    function wing(side) {
      const wristR=.54*cos(swing), wristH=.54*sin(swing);
      const pull = power*max(0,cos(cycle));
      const wingPoint=(f,r,h)=>project(f,r*side,h);
      const elbow=wingPoint(-.023,.30*cos(swing),.30*sin(swing)+.055);
      const wrist=wingPoint(.095-.09*pull,wristR,wristH);
      const peak=wingPoint(.142-.105*pull,wristR,wristH+.04);
      const end=wingPoint(-.173-.16*pull,wristR+.48*cos(tip),wristH+.48*sin(tip)-.034);
      const edge=wingPoint(-.115-.09*pull,wristR*.92,wristH-.052);
      const root=wingPoint(.063,.035,.023);
      const back=wingPoint(-.142,.034,-.022);
      const knuckle=pt(peak,end,.32);
      knuckle[1]-=.043;
      const feather=pt(edge,end,.66);
      feather[1]+=.012;
      ctx.beginPath();
      ctx.moveTo(...root);
      ctx.quadraticCurveTo(...elbow,...peak);
      ctx.quadraticCurveTo(...knuckle,...end);
      ctx.quadraticCurveTo(...feather,...edge);
      ctx.quadraticCurveTo(...pt(back,edge,.44),...back);
      ctx.closePath();
      ctx.fillStyle=side*fx>0?'#d6ccc0':'#f9f4eb';
      ctx.strokeStyle=ink;
      ctx.lineWidth=width;
      ctx.fill(); ctx.stroke();
      // Dark primary tips outlined against a white wing.
      ctx.beginPath();
      ctx.moveTo(...pt(peak,end,.42));
      ctx.quadraticCurveTo(...pt(knuckle,end,.50),...end);
      ctx.lineTo(...pt(edge,end,.34));
      ctx.quadraticCurveTo(...pt(wrist,end,.23),...pt(peak,end,.42));
      ctx.fillStyle=ink;
      ctx.fill();
    }
    const far = fx>0 ? 1 : -1;
    wing(far);
    ctx.beginPath();
    ctx.moveTo(...project(-.08,0,.025));
    ctx.lineTo(...project(-.34,-.077,-.024));
    ctx.lineTo(...project(-.285,0,-.055));
    ctx.lineTo(...project(-.34,.077,-.024));
    ctx.closePath();
    ctx.fillStyle=ink; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(...project(-.267,0,-.008));
    ctx.quadraticCurveTo(...project(-.02,-.088,.117),...project(.12,-.01,.056));
    ctx.quadraticCurveTo(...project(.235,.021,.112),...project(.256,.028,.026));
    ctx.lineTo(...project(.353,0,.001));
    ctx.lineTo(...project(.221,-.006,-.008));
    ctx.quadraticCurveTo(...project(.04,.07,-.162),...project(-.267,0,-.008));
    ctx.fillStyle=paper;ctx.strokeStyle=ink;ctx.lineWidth=width*1.15;
    ctx.fill();ctx.stroke();
    wing(-far);
    ctx.restore();
  }

  // Beach coordinates at the dry edge of the ink drawing. Waves begin
  // well behind the figure. The cap on run-up keeps the foreground dry.
  const beach = [[744,414],[840,431],[945,450],[1038,460],[1085,480],
    [1195,502],[1244,524],[1357,537],[1398,559],[1470,569],[1540,581],
    [1630,595],[1695,612],[1795,621],[1850,639],[1945,648],[2000,661],[2142,684]];
  function coast(x) {
    let k=1;
    while(k<beach.length-1 && x>beach[k][0]) k++;
    const [x0,a]=beach[k-1], [x1,b]=beach[k];
    return a+(b-a)*sat((x-x0)/(x1-x0));
  }
  // Continuous, seeded wave texture. A fixed collection of knots drifts
  // with the wave instead of being randomized at every frame.
  const rnd=generator(698247);
  const knots=Float32Array.from({length:2048},()=>2*rnd()-1);
  function noise(t) {
    const k=floor(t), s=smooth(t-k);
    return knots[k&2047]*(1-s)+knots[(k+1)&2047]*s;
  }
  function strip(ctx, x, dx, top, bottom, color, alpha) {
    if(alpha<.003)return;
    const last=top.length-1;
    ctx.fillStyle=color;
    ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.moveTo(x,top[0]);
    for(let k=1;k<=last;k++)ctx.lineTo(x+dx*k,top[k]);
    for(let k=last;k>=0;k--)ctx.lineTo(x+dx*k,bottom[k]);
    ctx.closePath();ctx.fill();
  }
  // Use one space for all surf geometry, measured in original print units.
  const start=665, step=5, count=297;
  const coastY=Float32Array.from({length:count},(_,j)=>coast(start+j*step));
  const field=()=>new Float32Array(count);
  const ridge=field(), base=field(), lip=field(), white=field(),
        shoulder=field(), rim=field(), intensity=field(), breaking=field();
  function clipWater(ctx) {
    ctx.beginPath();
    ctx.moveTo(683,316);ctx.lineTo(W,316);
    for(let j=beach.length-1;j>=0;j--) ctx.lineTo(beach[j][0],beach[j][1]-3);
    ctx.lineTo(728,407);ctx.lineTo(706,365);ctx.lineTo(695,351);ctx.closePath();
    ctx.moveTo(143,363);ctx.lineTo(405,318);ctx.lineTo(491,318);
    ctx.lineTo(438,371);ctx.lineTo(415,407);ctx.lineTo(145,367);
    ctx.closePath();
    ctx.clip();
  }
  // Perspective compresses distant wave spacing. Swells steepen on the
  // shoal, curl over, and shed flecks of foam as their height decays.
  function swell(ctx,t,number,d) {
    const n=number*24.137, s=d/168;
    const life=smooth((d-12)/20)*smooth((490-d)/110);
    if(life<=0) return;
    const length=94+76*s;
    const weight=.28+.72*smooth(d/110);
    const slip=n+sin(n*14.1)*2.4;
    const age=t*.62+slip;
    for(let j=0;j<count;j++) {
      const x=start+j*step;
      const p=(x-1370)/length+slip+t*.086;
      const z=d*(1+.000145*(x-1690)+.00015*(x-1750)*min(1.35,s));
      const ground=(z/(coastY[j]-horizon));
      const outer=smooth(ground*2.9);
      const taper=smooth((1.035-ground)*6);
      const v=sin(p*1.9+age*.3)*.41+noise(p)*.91+.23*noise(3*p-.31*t);
      const amp=(.5+.5*sin(.74*p+1.5*n+.34*t));
      const size=(1.5+min(34,z*.116))*(1.03+v*.28)*taper;
      const fold=smooth((.60+v*.34+amp*.27+outer*.16-.68)*3.5);
      const foam=(.08+.92*fold)*outer*(.25+.75*smooth((ground-.28)*3.7))*taper;
      const slope=(.62+.75*fold)*size;
      const y=horizon+z*(1+.045*sin(p*1.4+.11*age)+.034*noise(2*p)+.012*noise(6*p));
      const edgeNoise=weight*(noise(21*p-.12*t)*1.3+.89*noise(41*p));
      const y1=y-slope*.61+edgeNoise;
      ridge[j]=y1;
      base[j]=y1+slope*1.29;
      shoulder[j]=y1+slope*.49;
      lip[j]=y1-.34-foam*size*.19+edgeNoise*.40;
      white[j]=y1+.25+foam*(size*(.20+.11*noise(9*p))+.85);
      rim[j]=y1-.48-(.2+foam)*weight*1.5;
      intensity[j]=size;
      breaking[j]=foam;
    }
    // Etched faces have a sharp dark leading edge and taper out below it.
    strip(ctx,start,step,ridge,base,'#635848',life*.21);
    strip(ctx,start,step,ridge,shoulder,'#302c28',life*.36);
    strip(ctx,start,step,rim,ridge,'#231f1c',life*.82);
    ctx.beginPath();
    for(let j=1;j<count-1;j++){
      const x=start+step*j;
      const f=knots[(j*13+number*41)&2047], h=intensity[j];
      const crest=ridge[j], c=breaking[j];
      const length=(.50+.47*f)*h;
      const off=length*(.27+.06*sin(x*.056+t)+c*.42);
      if(h<1)continue;
      const thick=(1.03+.45*f)*weight;
      ctx.moveTo(x,crest+.3);
      ctx.quadraticCurveTo(x-1.6*off,crest+length*.77,x-2.3*off-2,crest+length*1.1);
      ctx.quadraticCurveTo(x-1.27*off+thick,crest+length*.75,x+thick,crest+.3);
      ctx.closePath();
    }
    ctx.fillStyle='#282320';ctx.globalAlpha=life*.64;ctx.fill();
    strip(ctx,start,step,lip,white,paper,life*.96);
    // Small scallops and sheets of spray move with the breaking crest.
    ctx.beginPath();
    for(let j=1;j<count-1;j++) {
      const c=breaking[j];
      if(c<.095)continue;
      const x=start+step*j, y=ridge[j], h=intensity[j];
      const m=j*7+number*89, f=knots[m&2047], q=knots[(m+1)&2047];
      const reach=min(19,c*(.24+.17*f)*h);
      const drift=sin(t*1.6+f*4)*1.4;
      const x1=x+drift, y1=y+(f-.11)*reach;
      const r=(1.7+.62*q+.075*h)*c;
      ctx.moveTo(x1-1.77*r,y1);
      ctx.quadraticCurveTo(x1,y1-2*r,x1+1.77*r,y1+.1*r);
      ctx.quadraticCurveTo(x1,y1+1.8*r,x1-1.77*r,y1);
      const age=phase(t*.88+q);
      const lift=4*age*(1-age);
      const dot=lift*c*(1.02+f*.59);
      const px=x-6*age, py=lip[j]-lift*(reach*1.65+2.7);
      if(dot>.36){
        ctx.moveTo(px+dot,py);ctx.lineTo(px,py-dot);
        ctx.lineTo(px-dot,py);ctx.lineTo(px,py+dot);ctx.closePath();
      }
      if(q>.13) {
        const drip=h*c*(.23+.16*f);
        ctx.moveTo(x,white[j]-1);
        ctx.quadraticCurveTo(x-2,white[j]+drip*.75,x-drip*1.27,white[j]+drip);
        ctx.lineTo(x-2.3*c,white[j]-1);ctx.closePath();
      }
    }
    ctx.fillStyle=paper;ctx.globalAlpha=life*.98;ctx.fill();
  }
  // Broken horizontal marks knit the moving ridges into the printed sea.
  const scratch=Array.from({length:465},()=>{
    const seed=rnd(), spread=rnd();
    const x=rnd()<.087 ? 160+rnd()*320 : 680+rnd()*1470;
    return {x,y0:seed*seed*(coast(x)-horizon),l:spread*spread*75+6,a:rnd()*tau,w:.36+rnd()*1.2};
  });
  function ripples(ctx,t){
    for(let k=0;k<2;k++){
      ctx.beginPath();
      for(let j=k;j<scratch.length;j+=2){
        const r=scratch[j], roll=sin(r.a+t*1.35), q=cos(r.a+t*.74);
        const y=horizon+r.y0+roll*(1.2+r.y0*.026);
        const x=r.x+q*8;
        const w=(.68+.30*roll)*r.l, thick=(1.13+r.y0*.006)*r.w*(.65+.36*q);
        ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+w*.4,y-thick*1.4,x+w,y+(thick+.3)*roll);
        ctx.quadraticCurveTo(x+w*.61,y+.81*thick,x,y);
      }
      ctx.globalAlpha=k?.78:.47;
      ctx.fillStyle=k?paper:ink;ctx.fill();
    }
  }
  const glints=Array.from({length:380},(_,i)=>{
    const z=rnd()**1.4;
    return {x:1550+(i<315?60+176*z:480)*(rnd()+rnd()-1),y:317+z*231,
      l:(4+rnd()*26)*(.51+z),h:(.92+2.4*z)*(.79+rnd()*.65),
      offset:rnd()*tau, speed:1.22+rnd()*2.35};
  });
  function sunlight(ctx,t,pointer) {
    ctx.fillStyle='#fffdf4';
    for(const g of glints){
      const roll=sin(.068*g.y+.016*g.x-t*1.67);
      let glint=(.5+.5*sin(g.offset+g.speed*t+.73*roll))**3;
      if(pointer){
        glint+=pointer.strength*bell((g.x-pointer.x)/97)*bell((g.y-pointer.y)/37)*(.71+.29*roll);
      }
      if(glint<.035) continue;
      glint=min(1,glint);
      const x=g.x+6*roll, y=g.y+sin(t*1.34+g.offset)*(g.y-horizon)*.024+1.2*roll;
      ctx.beginPath();
      ctx.globalAlpha=glint;
      ctx.ellipse(x,y,g.l*(.32+.68*glint),g.h,.012*roll,0,tau);
      ctx.fill();
    }
    ctx.globalAlpha=1;
  }

  // The last sheet of water rushes in, slows on the sand and recedes.
  // Keep the edge irregular and leave broken lace inside the thin wash.
  const shoreX=790, shoreDX=4, shoreN=340;
  const swash=()=>new Float32Array(shoreN);
  const shore=Float32Array.from({length:shoreN},(_,i)=>coast(shoreX+i*shoreDX));
  const edge=swash(), shade=swash(), core=swash(), back=swash(), damp=swash(), lace=swash();
  const room=Float32Array.from(shore,(a,i)=>{
    const x=shoreX+shoreDX*i;
    return max(1,min(32,(x-815)*.038+5, 33-25*bell((x-1557)/109)-10*bell((x-1300)/87)-6*bell((x-1690)/104)));
  });
  function surf(ctx,t) {
    const wave=t*tau/5.65;
    for(let i=0;i<shoreN;i++){
      const x=shoreX+i*shoreDX;
      const q=wave+x*.0051+.78*sin(x*.009-t*.26)+.23*noise(x/62+t*.13);
      const wash=sat(.5+.45*sin(q)+.106*sin(q*2+.035));
      const v=noise(x/47+.24*t)*4.1+noise(x/18+.17*t)*2.4+noise(x/5+.46*t)*1.21;
      const gate=smooth((x-shoreX)/115);
      const advance=gate*(room[i]*(wash*.98)-4+v*.9);
      const d=gate*(8+wash*11+.004*(x-900));
      edge[i]=shore[i]+advance;
      shade[i]=edge[i]+gate*(1.55+.71*noise(x/22+.33*t));
      damp[i]=edge[i]+gate*(3.3+room[i]*.19*(1-wash));
      core[i]=edge[i]-d*(.32+.11*noise(x/14+.63*t));
      back[i]=edge[i]-d*(1.38+.27*noise(x/21-t*.54));
      lace[i]=edge[i]-d*(.89+.18*noise(x/32+t*.63));
    }
    strip(ctx,shoreX,shoreDX,edge,damp,'#a28163',.15);
    strip(ctx,shoreX,shoreDX,edge,shade,'#47392d',.68);
    strip(ctx,shoreX,shoreDX,back,edge,'#a49484',.35);
    strip(ctx,shoreX,shoreDX,lace,edge,'#fdf7ed',.76);
    strip(ctx,shoreX,shoreDX,core,edge,'#fffaf1',.93);
    ctx.beginPath();
    for(let j=4;j<shoreN;j++){
      const j0=j*17, n=knots[j0&2047], m=knots[(j0+1)&2047];
      const dx=3*sin(1.45*t+n);
      const x=shoreX+j*shoreDX+dx,y=core[j]+(back[j]-core[j])*(.53+.47*m);
      const len=(.30+.7*smooth(j/35))*(.45+n*.27)*(9+6*sin(m*4+t*.91));
      ctx.moveTo(x-len,y);
      ctx.quadraticCurveTo(x,y+1.7+.11*len,x+len,y+len*.38);
      ctx.quadraticCurveTo(x,y-.22*len,x-len,y);ctx.closePath();
      ctx.moveTo(x,core[j]);
      ctx.quadraticCurveTo(x+2.3,core[j]-3.1,x+len*1.24,y);
      ctx.quadraticCurveTo(x+2.4,core[j]+.32,x-1,core[j]+1);
    }
    ctx.fillStyle=paper;ctx.globalAlpha=.91;ctx.fill();
    ctx.beginPath();
    for(let j=24;j<shoreN-3;j++) {
      const i=knots[(j*29+7)&2047], f=knots[(j*11)&2047];
      const x=shoreX+j*shoreDX+3.5*sin(i*10+t);
      const y=core[j]+(edge[j]-core[j])*(.42+.42*f);
      const size=(.24+.68*(i+.97))*(.63+.32*sin(2.1*t+f*8));
      ctx.moveTo(x-1.8*size,y);ctx.quadraticCurveTo(x,y-size,x+1.8*size,y+.24*size);
      ctx.quadraticCurveTo(x,y+1.2*size,x-1.8*size,y);
    }
    ctx.fillStyle='#756658';ctx.globalAlpha=.37;ctx.fill();
    ctx.globalAlpha=1;
  }

  function createScene(image, makeCanvas) {
    const sky=makeSky(image,makeCanvas);
    return function paint(ctx,t,pointer,compact=0) {
      ctx.clearRect(0,0,W,H);
      ctx.drawImage(sky,1759,175);
      for (const b of flock) gull(ctx,b,t,compact);
      ctx.save();
      clipWater(ctx);
      ripples(ctx,t);
      const f=t/5.65;
      for(let n=-floor(f)-1;n<=8-floor(f);n++) {
        const depth=16*exp((n+f)*.49);
        swell(ctx,t,n,depth);
      }
      sunlight(ctx,t,pointer);
      ctx.restore();
      surf(ctx,t);
    };
  }

  if(typeof document==='undefined'){
    if(typeof module!=='undefined') module.exports=createScene;
    return;
  }
  const canvas=document.getElementById('ocean');
  const button=document.getElementById('toggleOcean');
  const home=document.getElementById('home-view');
  if(!canvas||!button||!home) return;
  const sea=canvas.parentElement, image=sea.querySelector('img');
  const ctx=canvas.getContext('2d');
  if(!ctx||!image) return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!motion.matches, visible=true, paint=null, pointer=null;
  let time=0,last=0,id=0,compact=0;
  function draw(){
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    paint(ctx,time,pointer,compact);
  }
  function size(){
    if(!paint||home.hidden)return;
    const box=sea.getBoundingClientRect();
    if(!box.width||!box.height)return;
    // The narrow crop cuts off the far right of the print.
    compact=smooth((575-box.width)/245);
    const factor=min(.89,max(.38,max(box.width/W,box.height/H)*max(1.55,window.devicePixelRatio||1)));
    const width=Math.ceil(W*factor);
    if(canvas.width!==width){
      canvas.width=width;canvas.height=Math.round(width*H/W);
    }
    draw();
  }
  function tick(now) {
    if(!last)last=now;
    if(now-last>=1000/30-1) {
      time+=min((now-last)/1000,.095);
      last=now;
      if(pointer) {
        pointer.strength+=(pointer.target-pointer.strength)*.16;
        if(!pointer.target && pointer.strength<.01)pointer=null;
      }
      draw();
    }
    id=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(id);
    last=0;
    button.hidden=!paint;
    button.dataset.motion=playing?'on':'off';
    button.title=playing?'Pause waves and gulls':'Play waves and gulls';
    button.setAttribute('aria-label',button.title);
    if(paint&&playing&&visible&&!document.hidden&&!home.hidden)id=requestAnimationFrame(tick);
  }
  function init(){
    // The image header can arrive before the sky is ready to draw.
    if(paint||!image.complete||!image.naturalWidth)return;
    paint=createScene(image,(w,h)=>{
      const c=document.createElement('canvas');c.width=w;c.height=h;return c;
    });
    size();sync();
  }
  sea.addEventListener('pointermove',e=>{
    if(!playing||e.pointerType==='touch')return;
    const b=sea.getBoundingClientRect();
    const scale=max(b.width/W,b.height/H);
    const [ax,ay]=getComputedStyle(canvas).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const x=(e.clientX-b.left+ax*(W*scale-b.width))/scale;
    const y=(e.clientY-b.top+ay*(H*scale-b.height))/scale;
    pointer={x,y,strength:pointer?pointer.strength:0,target:1};
  });
  sea.addEventListener('pointerleave',()=>{if(pointer)pointer.target=0;});
  button.addEventListener('click',()=>{playing=!playing;sync();});
  motion.addEventListener('change',()=>{playing=!motion.matches;sync();});
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(sea);
  }
  if('ResizeObserver' in window)new ResizeObserver(size).observe(sea);
  else window.addEventListener('resize',size);
  window.addEventListener('pagechange',()=>{size();sync();});
  document.addEventListener('visibilitychange',sync);
  image.addEventListener('load',init);
  init();
})();

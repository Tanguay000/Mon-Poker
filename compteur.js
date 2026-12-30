(function(){
/* Compteur qui défile après « Enregistrer » : le total, puis les autres stats une après l'autre. */
var ctx=null;
function son(){try{if(!ctx){if(navigator.audioSession)try{navigator.audioSession.type='ambient';}catch(e){}var A=window.AudioContext||window.webkitAudioContext;if(A)ctx=new A();}if(ctx&&ctx.state==='suspended')ctx.resume();}catch(e){ctx=null;}}
var NB=null,OUT=null;
function prep(){if(!ctx||NB)return;var n=Math.floor(ctx.sampleRate*0.06);NB=ctx.createBuffer(1,n,ctx.sampleRate);var d=NB.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);
  var c=ctx.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=6;var hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=320;hp.connect(c);c.connect(ctx.destination);OUT=hp;}
function nz(t,dur,type,f,q,vol){var s=ctx.createBufferSource();s.buffer=NB;var b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;var g=ctx.createGain();
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(b);b.connect(g);g.connect(OUT);s.start(t);s.stop(t+dur+0.01);}
/* Cliquet métallique léger */
function clic(up,v){if(!ctx)return;try{prep();var t=ctx.currentTime+0.005,m=v||1;nz(t,0.03,'bandpass',up?7000:6400,8,0.40*m);nz(t,0.025,'bandpass',up?9500:8800,10,0.22*m);}catch(e){}}
var NUM=/[+\-\u2212]?\d[\d\u202f\u00a0 ]*(?:,\d+)?/g;
function nums(t){var m=t.match(NUM)||[];return m.map(function(x){var y=x.replace(/[\s\u202f\u00a0]+$/,''),sg=/^[+\-\u2212]/.test(y),neg=/^[\-\u2212]/.test(y),z=y.replace(/^[+\-\u2212]/,'');
  return {sg:sg,v:(neg?-1:1)*parseFloat(z.replace(/[\s\u202f\u00a0]/g,'').replace(',','.')),d:(z.split(',')[1]||'').length};});}
function fill(tpl,vals){var i=0;return tpl.replace(NUM,function(x){var tail=x.match(/[\s\u202f\u00a0]+$/);var o=vals[i++];return o+(tail?tail[0]:'');});}
function fmtN(v,d,sg){var r=Math.abs(v).toFixed(d),z=parseFloat(r)===0,s=r.split('.'),a=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');return (sg&&!z?(v<0?'\u2212':'+'):(!sg&&v<0&&!z?'\u2212':''))+(d?a+','+s[1]:a);}
function ease(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;}
function apres(o){
  var el=o.el,gain=o.gain,up=gain>=0,a=o.before,b=o.after,stop=false,fx=false,list=(o.stats||[]).filter(function(x){return x.from!==x.to;});
  function effets(){fx=true;}
  function finAll(){stop=true;el.textContent=o.fmt(b);el.style.color='';el.style.textShadow='';el.style.transform='';list.forEach(function(x){x.el.textContent=x.to;x.el.style.color='';});document.removeEventListener('pointerdown',finAll,true);effets();}
  if(!el||!o.visible){effets();return;}
  document.addEventListener('pointerdown',finAll,true);
  var col=up?'var(--win)':'var(--loss)';
  function roll(dur,steps,draw,vol,done){var t0=null,k=-1;function f(now){if(stop)return;if(t0===null)t0=now;var p=Math.min(1,(now-t0)/dur),s=Math.floor(ease(p)*steps);
      if(s!==k){k=s;draw(s/steps);clic(up,vol);}if(p<1)requestAnimationFrame(f);else done();}requestAnimationFrame(f);}
  function stats(i){if(stop)return;if(i>=list.length){document.removeEventListener('pointerdown',finAll,true);return;}
    var x=list[i],A=nums(x.from),B=nums(x.to);x.el.style.transition='color .3s';x.el.style.color=col;
    if(A.length!==B.length||!B.length){x.el.textContent=x.to;setTimeout(function(){x.el.style.color='';stats(i+1);},500);return;}
    roll(2000,12,function(p){x.el.textContent=fill(x.to,B.map(function(q,j){return fmtN(A[j].v+(q.v-A[j].v)*p,q.d,q.sg||A[j].sg);}));},0.7,function(){x.el.textContent=x.to;setTimeout(function(){x.el.style.color='';},400);stats(i+1);});}
  if(a===b){effets();stats(0);return;}
  var steps=Math.max(16,Math.min(40,Math.round(Math.abs(b-a)/4)));
  el.style.transition='transform .08s';el.style.color=col;el.style.textShadow='0 0 22px '+(up?'rgba(61,220,132,.45)':'rgba(255,93,108,.45)');
  list.forEach(function(x){x.el.textContent=x.from;});el.textContent=o.fmt(a);
  setTimeout(function(){roll(6500,steps,function(p){el.textContent=o.fmt(Math.round(a+(b-a)*p));el.style.transform='scale(1.06)';setTimeout(function(){el.style.transform='';},70);},1,function(){
    el.textContent=o.fmt(b);setTimeout(function(){el.style.color='';el.style.textShadow='';el.style.transition='';},600);effets();stats(0);});},250);
}
window.MPSon=son;window.MPApres=apres;
})();

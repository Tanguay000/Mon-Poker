(function(){
/* Solver : chances de gagner main contre main (calcul exact, ou simulation si une main est au hasard). */
var RK='23456789TJQKA',SU=['\u2660','\u2665','\u2666','\u2663'],SC=['sp','he','di','cl'];
var STR=new Int8Array(8192),BC=new Int8Array(8192),HI=new Int8Array(8192),m,h,r;
for(m=0;m<8192;m++){var t=0;for(h=12;h>=4;h--){var w=0x1F<<(h-4);if((m&w)===w){t=h+1;break;}}if(!t&&(m&0x100F)===0x100F)t=4;STR[m]=t;}
for(m=1;m<8192;m++){BC[m]=BC[m>>1]+(m&1);r=12;while(!(m>>r&1))r--;HI[m]=r;}
var sm=new Int32Array(4),rc=new Int8Array(13);
function top(m,k){var v=0,i;for(i=0;i<k;i++){var r=HI[m];v=v<<4|r;m&=~(1<<r);}for(;i<5;i++)v<<=4;return v;}
function ev(c,n){
  sm[0]=sm[1]=sm[2]=sm[3]=0;var i,r,s;for(i=0;i<13;i++)rc[i]=0;
  for(i=0;i<n;i++){var x=c[i];r=x>>2;sm[x&3]|=1<<r;rc[r]++;}
  for(i=0;i<4;i++)if(BC[sm[i]]>=5){var f=sm[i];s=STR[f];return s?8<<20|(s-1)<<16:5<<20|top(f,5);}
  var q=-1,t1=-1,t2=-1,p1=-1,p2=-1,all=sm[0]|sm[1]|sm[2]|sm[3];
  for(r=12;r>=0;r--){var k=rc[r];if(k===4)q=r;else if(k===3){if(t1<0)t1=r;else if(t2<0)t2=r;}else if(k===2){if(p1<0)p1=r;else if(p2<0)p2=r;}}
  if(q>=0)return 7<<20|q<<16|HI[all&~(1<<q)]<<12;
  if(t1>=0){var pp=t2>p1?t2:p1;if(pp>=0)return 6<<20|t1<<16|pp<<12;}
  s=STR[all];if(s)return 4<<20|(s-1)<<16;
  if(t1>=0)return 3<<20|t1<<16|top(all&~(1<<t1),2)>>8;
  if(p2>=0)return 2<<20|p1<<16|p2<<12|HI[all&~(1<<p1)&~(1<<p2)]<<8;
  if(p1>=0)return 1<<20|p1<<16|top(all&~(1<<p1),3)>>4;
  return top(all,5);
}
var PL=['2','3','4','5','6','7','8','9','10','valets','dames','rois','as'],SG=['2','3','4','5','6','7','8','9','10','valet','dame','roi','as'];
function de(r){return r===12?'d\u2019as':'de '+PL[r];}
function au(r){return r===12?'\u00e0 l\u2019as':r===10?'\u00e0 la dame':'au '+SG[r];}
function name(s){var c=s>>20,a=s>>16&15,b=s>>12&15;
  return [function(){return 'Carte haute '+(a===12?'as':SG[a]);},function(){return 'Paire '+de(a);},function(){return 'Deux paires, '+PL[a]+' et '+PL[b];},function(){return 'Brelan '+de(a);},function(){return 'Suite '+au(a);},function(){return 'Couleur '+au(a);},function(){return 'Full, '+PL[a]+' par les '+PL[b];},function(){return 'Carr\u00e9 '+de(a);},function(){return a===12?'Quinte flush royale':'Quinte flush '+au(a);}][c]();}

/* Calcul d'une étape : hands = [[c,c],[c,-1],...], board = cartes connues. cb(res) avec res = {win:[],tie:[],eq:[],n,exact} */
function job(hands,board,dead){
  var P=hands.length,used={},i,j;hands.forEach(function(hh){hh.forEach(function(c){if(c>=0)used[c]=1;});});board.forEach(function(c){used[c]=1;});(dead||[]).forEach(function(c){used[c]=1;});
  var deck=[];for(i=0;i<52;i++)if(!used[i])deck.push(i);
  var miss=[];for(i=0;i<P;i++)for(j=0;j<2;j++)if(hands[i][j]<0)miss.push(i*7+j);
  var nb=board.length,k=5-nb,arr=[];for(i=0;i<P;i++){var a=new Int32Array(7);a[0]=hands[i][0];a[1]=hands[i][1];for(j=0;j<nb;j++)a[2+j]=board[j];arr.push(a);}
  var win=new Float64Array(P),tie=new Float64Array(P),eq=new Float64Array(P),sc=new Int32Array(P),n=0,exact=!miss.length,done=false;
  function score(){var best=-1,cnt=0,p;for(p=0;p<P;p++){var v=ev(arr[p],7);sc[p]=v;if(v>best){best=v;cnt=1;}else if(v===best)cnt++;}
    for(p=0;p<P;p++)if(sc[p]===best){if(cnt===1)win[p]++;else tie[p]++;eq[p]+=1/cnt;}n++;}
  var D=deck.length,idx=[];for(i=0;i<k;i++)idx.push(i);
  if(exact&&k===0){score();done=true;}
  var pool=new Int32Array(deck),MAXN=200000;
  function step(budget){
    var c=0,p,q,x;
    if(exact){
      while(c<budget&&!done){for(q=0;q<k;q++){x=deck[idx[q]];for(p=0;p<P;p++)arr[p][2+nb+q]=x;}score();c++;
        q=k-1;while(q>=0&&idx[q]===D-k+q)q--;if(q<0){done=true;break;}idx[q]++;for(p=q+1;p<k;p++)idx[p]=idx[p-1]+1;}
    }else{
      var need=miss.length+k;
      while(c<budget&&n<MAXN){
        for(q=0;q<need;q++){var z=q+Math.floor(Math.random()*(D-q));x=pool[z];pool[z]=pool[q];pool[q]=x;}
        for(q=0;q<miss.length;q++){p=miss[q];arr[(p/7)|0][p%7]=pool[q];}
        for(q=0;q<k;q++){x=pool[miss.length+q];for(p=0;p<P;p++)arr[p][2+nb+q]=x;}
        score();c++;}
      if(n>=MAXN)done=true;
    }
    return done;
  }
  return {step:step,isDone:function(){return done;},res:function(){var o={win:[],tie:[],eq:[],n:n,exact:exact};for(var p=0;p<P;p++){o.win.push(n?win[p]/n*100:0);o.tie.push(n?tie[p]/n*100:0);o.eq.push(n?eq[p]/n*100:0);}return o;},stop:function(){done=true;}};
}
function runSync(hands,board){var j=job(hands,board);while(!j.step(1e7));return j.res();}
window.MPSolverEngine={ev:ev,name:name,run:runSync};

/* ---------- Interface ---------- */
var hands=[[-1,-1],[-1,-1]],board=[-1,-1,-1,-1,-1],act='h0-0',token=0,res={},built=false;
function $(i){return document.getElementById(i);}
function card(c,cls){return c<0?'':'<span class="cr '+SC[c&3]+(cls||'')+'"><b>'+(RK[c>>2]==='T'?'10':RK[c>>2])+'</b><i>'+SU[c&3]+'</i></span>';}
function slot(id,c){return '<button type="button" class="slot'+(act===id?' act':'')+(c<0?' emp':'')+'" data-slot="'+id+'" aria-label="'+(c<0?'Choisir une carte':'Carte '+RK[c>>2]+SU[c&3])+'">'+(c<0?'?':card(c))+'</button>';}
function who(i){return i===0?'Toi':'Adv. '+i;}
function order(){var o=[],i;for(i=0;i<hands.length;i++)o.push('h'+i+'-0','h'+i+'-1');for(i=0;i<5;i++)o.push('b'+i);return o;}
function get(id){if(id[0]==='b')return board[+id[1]];var p=id.slice(1).split('-');return hands[+p[0]][+p[1]];}
function set(id,c){if(id[0]==='b')board[+id[1]]=c;else{var p=id.slice(1).split('-');hands[+p[0]][+p[1]]=c;}}
function usedSet(){var u={};hands.forEach(function(h){h.forEach(function(c){if(c>=0)u[c]=1;});});board.forEach(function(c){if(c>=0)u[c]=1;});return u;}
function nbBoard(){if(board[0]<0||board[1]<0||board[2]<0)return 0;if(board[3]<0)return 3;return board[4]<0?4:5;}
function draw(){
  var u=usedSet(),h='';
  h+='<div class="sec"><span>Les mains</span><small>Laisse une main vide pour une main au hasard</small></div><div class="sv-hands">';
  hands.forEach(function(hh,i){h+='<div class="sv-hand'+(i===0?' me':'')+'"><div class="sv-who">'+who(i)+'</div>'+slot('h'+i+'-0',hh[0])+slot('h'+i+'-1',hh[1])+(i>1?'<button type="button" class="sv-x" data-rm="'+i+'" aria-label="Enlever '+who(i)+'">\u00d7</button>':'')+'</div>';});
  h+=(hands.length<9?'<button type="button" class="sv-add" id="svAdd">+ Adversaire</button>':'')+'</div>';
  h+='<div class="sec"><span>Le board</span></div><div class="sv-board"><div class="sv-grp"><small>Flop</small><div>'+slot('b0',board[0])+slot('b1',board[1])+slot('b2',board[2])+'</div></div><div class="sv-grp"><small>Turn</small><div>'+slot('b3',board[3])+'</div></div><div class="sv-grp"><small>River</small><div>'+slot('b4',board[4])+'</div></div></div>';
  h+='<div class="sv-pick" role="group" aria-label="Choisir une carte">';
  for(var s=0;s<4;s++)for(var r=12;r>=0;r--){var c=r*4+s;h+='<button type="button" data-card="'+c+'"'+(u[c]&&get(act)!==c?' disabled':'')+(get(act)===c?' class="cur"':'')+'>'+card(c)+'</button>';}
  h+='</div><div class="sv-acts"><button type="button" class="link" id="svClr">Retirer cette carte</button><button type="button" class="link" id="svBoard">Effacer le board</button><button type="button" class="link" id="svAll">Tout recommencer</button></div>';
  h+='<div id="svRes" aria-live="polite"></div><div class="small">C\u2019est une calculatrice de chances : elle passe toutes les cartes qui restent pour donner le % de chaque main. Ce n\u2019est pas un solver GTO qui dit quoi jouer.</div>';
  $('pgSolver').innerHTML=h;built=true;compute();
}
function pc(v){return (Math.round(v*10)/10).toFixed(1).replace('.',',')+' %';}
function showRes(){
  var el=$('svRes');if(!el)return;
  if(hands[0][0]<0||hands[0][1]<0){el.innerHTML='<div class="empty">Choisis tes 2 cartes, puis celles de ton adversaire.</div>';return;}
  var nb=nbBoard(),st=[[0,'Avant le flop']];if(nb>=3)st.push([3,'Flop']);if(nb>=4)st.push([4,'Turn']);if(nb===5)st.push([5,'River']);
  var approx=false,h='<div class="sv-tab"><table><thead><tr><th></th>';
  st.forEach(function(s){h+='<th>'+s[1]+'</th>';});h+='</tr></thead><tbody>';
  hands.forEach(function(hh,i){h+='<tr><th>'+who(i)+(hh[0]<0&&hh[1]<0?'<small>au hasard</small>':'')+'</th>';
    st.forEach(function(s){var r=res[s[0]];if(!r){h+='<td class="wait">\u2026</td>';return;}if(!r.exact)approx=true;var best=Math.max.apply(null,r.eq),lead=r.eq[i]===best&&best>0;
      if(s[0]===5&&r.exact){var t=r.win[i]>0?'Gagne':r.tie[i]>0?'Partage':'Perd';h+='<td class="'+(r.win[i]>0?'lead':r.tie[i]>0?'tie':'')+'"><b>'+t+'</b></td>';return;}
      h+='<td class="'+(lead?'lead':'')+'"><b>'+(r.exact?'':'\u2248 ')+pc(r.win[i])+'</b>'+(r.tie[i]>=0.05?'<small>\u00e9galit\u00e9 '+pc(r.tie[i])+'</small>':'')+'</td>';});
    h+='</tr>';});
  h+='</tbody></table></div>';
  if(nb>=3){var b=board.slice(0,nb);h+='<div class="sv-names">';hands.forEach(function(hh,i){if(hh[0]<0||hh[1]<0)return;var a=hh.concat(b);h+='<div><span>'+who(i)+'</span>'+name(ev(a,a.length))+'</div>';});h+='</div>';}
  if(!nb&&board.some(function(c){return c>=0;}))h+='<div class="small">Ajoute les 3 cartes du flop pour voir les chances au flop.</div>';
  else if(nb===3&&board[4]>=0)h+='<div class="small">Ajoute le turn pour que la river compte.</div>';
  h+=outs(nb);
  if(approx)h+='<div class="small">\u2248 : une main est au hasard, alors c\u2019est une simulation de 200 000 coups (marge d\u2019environ 0,2 %).</div>';
  el.innerHTML=h;
}
function outs(nb){
  if((nb!==3&&nb!==4)||hands.length!==2)return '';var A=hands[0],B=hands[1];if(A[1]<0||B[0]<0||B[1]<0)return '';
  var b=board.slice(0,nb),a1=A.concat(b),a2=B.concat(b),s1=ev(a1,a1.length),s2=ev(a2,a2.length);if(s1===s2)return '';
  var tr=s1<s2?0:1,u=usedSet(),o=[];a1.push(0);a2.push(0);
  for(var c=51;c>=0;c--){if(u[c])continue;a1[a1.length-1]=c;a2[a2.length-1]=c;var x=ev(a1,a1.length),y=ev(a2,a2.length);if(tr===0?x>y:y>x)o.push(c);}
  o.sort(function(p,q){return (q>>2)-(p>>2)||(p&3)-(q&3);});
  return '<div class="sv-outs"><div><b>'+who(tr)+'</b> a <b>'+o.length+' out'+(o.length>1?'s':'')+'</b> pour passer devant '+(nb===3?'au turn':'\u00e0 la river')+'.</div>'+(o.length?'<div class="sv-ol">'+o.map(function(c){return card(c,' sm');}).join('')+'</div>':'')+'</div>';
}
function compute(){
  var my=++token;res={};showRes();
  if(hands[0][0]<0||hands[0][1]<0)return;
  var nb=nbBoard(),st=[];if(nb===5)st.push(5);if(nb>=4)st.push(4);if(nb>=3)st.push(3);st.push(0);
  var hs=hands.map(function(h){return h.slice();}),i=0,cur=null;
  function next(){if(my!==token)return;if(i>=st.length)return;var s=st[i];cur=job(hs,board.slice(0,s));tick();}
  function tick(){if(my!==token)return;var t0=Date.now();while(Date.now()-t0<30){if(cur.step(4000))break;}
    if(cur.isDone()){res[st[i]]=cur.res();i++;showRes();setTimeout(next,0);}else setTimeout(tick,0);}
  setTimeout(next,30);
}
function advance(){var o=order(),k=o.indexOf(act);for(var j=1;j<=o.length;j++){var id=o[(k+j)%o.length];if(get(id)<0){act=id;return;}}}
var root=null;
function bind(){root=$('pgSolver');if(!root)return;
  root.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||t.disabled)return;
    var s=t.getAttribute('data-slot'),c=t.getAttribute('data-card'),rm=t.getAttribute('data-rm');
    if(s){act=s;draw();return;}
    if(c!==null){c=+c;if(get(act)===c)return;set(act,c);advance();draw();return;}
    if(rm!==null){hands.splice(+rm,1);if(act[0]==='h'&&+act.slice(1).split('-')[0]>=hands.length)act='h0-0';draw();return;}
    if(t.id==='svAdd'){hands.push([-1,-1]);act='h'+(hands.length-1)+'-0';draw();return;}
    if(t.id==='svClr'){set(act,-1);draw();return;}
    if(t.id==='svBoard'){board=[-1,-1,-1,-1,-1];act='b0';draw();return;}
    if(t.id==='svAll'){hands=[[-1,-1],[-1,-1]];board=[-1,-1,-1,-1,-1];act='h0-0';draw();return;}
  });
}
window.MPSolver={show:function(){if(!root)bind();if(!built)draw();}};
})();

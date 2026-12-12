/* תרגול להיום: בחירה לפי תוכנית הלימוד. אין טקסט חופשי ואין Gemini. אירועי פעילות בלבד. */
window.PLAN=(function(){
var K='matplan-v1',API='https://avichai-tutor.kazmikidev.workers.dev';
var TAUGHT={alg:['expressions','substitution','equations','xeqdist','xeqminus','xeqword','ratio','xratio','xpythag','xtriangle','tables','word','geometry','xangles','powers'],geo:['solids','circle','pythagoras','triangles','lines','area','basics']};
var EXAM={alg:['equations','xeqdist','xeqminus','xeqword','substitution','tables','xtriangle','xpythag'],geo:['pythagoras']};
var EXAM_DATE='2026-12-27',PRE_DAYS=7;
var LV={'בסיסי':0,'ביניים':1,'בינוני':1,'מתקדם':2,'אתגר':3};
function rd(k,d){try{var o=JSON.parse(localStorage.getItem(k));return o==null?d:o}catch(e){return d}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function st(){var s=rd(K,null)||{};s.seen=s.seen||{};s.nt=s.nt||{};s.ntt=s.ntt||{};if(typeof s.L!=='number')s.L=1;return s}
function sv(s){wr(K,s)}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function daysToExam(){var a=new Date(today()+'T00:00:00'),b=new Date(EXAM_DATE+'T00:00:00');return Math.round((b-a)/864e5)}
function preExam(){var d=daysToExam();return d>=0&&d<=PRE_DAYS}
function tk(q){return q.sid+':'+q.topic}
function isTaught(q){return (TAUGHT[q.sid]||[]).indexOf(q.topic)>=0}
function isExam(q){return (EXAM[q.sid]||[]).indexOf(q.topic)>=0}
function lvl(q){var v=LV[q.diff];return v==null?1:v}
function pool(){
 var s=st(),B=window.MIXED_BANK,qs=B.questions.slice();
 var H=window.HARD_BANK;if(H&&H.held===false)qs=qs.concat(H.questions.filter(function(q){return !/^hardalg(?:19|2[0-3])$/.test(q.id)}));
 return qs.filter(function(q){return isTaught(q)&&!s.nt[q.id]&&(s.ntt[tk(q)]||0)<2});
}
function weakSet(){var w=window.MIXED.weakTopics(),o={};w.alg.forEach(function(t){o['alg:'+t.id]=1});w.geo.forEach(function(t){o['geo:'+t.id]=1});return o}
function sample(a){return a[Math.floor(Math.random()*a.length)]}
function pickFor(slot,used,target){
 var s=st(),P=pool().filter(function(q){return used.indexOf(q.id)<0}),W=weakSet(),now=Date.now();
 var C=P.filter(function(q){return slot==='weak'?W[tk(q)]:slot==='exam'?isExam(q):true});
 if(!C.length)C=P;
 var best=null,bs=1e9;
 C.forEach(function(q){var sc=Math.abs(lvl(q)-target)*1.5+Math.random();var t=s.seen[q.id];if(t)sc+=(now-t<7*864e5)?2.5:1;if(sc<bs){bs=sc;best=q}});
 return best;
}
function slots(n){
 var pre=preExam(),w=pre?.25:.5,e=pre?.55:.3,nw=Math.round(n*w),ne=Math.round(n*e),a=[];
 var W=weakSet();if(!Object.keys(W).length){ne+=nw;nw=0}
 for(var i=0;i<nw;i++)a.push('weak');for(i=0;i<ne;i++)a.push('exam');while(a.length<n)a.push('mix');
 for(i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a;
}
var cur=null;
function build(n){
 var s=st(),sl=slots(n),diag=!s.diag,D=[1,1,0,2,2,1],set=[],used=[];
 for(var i=0;i<n;i++){var q=pickFor(sl[i],used,diag&&i<D.length?D[i]:Math.round(s.L));if(!q)break;set.push(q);used.push(q.id)}
 cur={slots:sl,t0:Date.now(),diag:diag,n:n};
 return set;
}
function refine(set,i){
 if(!cur||i>=set.length)return;var s=st(),used=set.map(function(q){return q.id}).filter(function(_,k){return k!==i});
 var D=[1,1,0,2,2,1],tgt=(cur.diag&&i<D.length)?D[i]:Math.round(s.L);
 var q=pickFor(cur.slots[i]||'mix',used,tgt);if(q)set[i]=q;
}
function dayData(d){var o=rd('matplan-day-'+d,null)||{n:0,ok:0,nt:0,ntl:[],topics:{},sessions:[],hints:0,wrong:[]};return o}
function push(d){
 var code=localStorage.getItem('tcode')||'';if(!code)return;
 try{fetch(API+'/api/act',{method:'POST',headers:{'X-Code':code,'Content-Type':'application/json'},body:JSON.stringify({day:d,src:'mat',data:dayData(d)}),keepalive:true}).catch(function(){})}catch(e){}
}
function result(q,first,hints){
 var s=st(),d=today(),D=dayData(d);
 s.seen[q.id]=Date.now();s.L=Math.max(0,Math.min(3,s.L+(first?0.4:-0.6)));sv(s);
 D.n++;if(first)D.ok++;D.hints+=hints||0;var t=D.topics[tk(q)]=D.topics[tk(q)]||{n:0,ok:0};t.n++;if(first)t.ok++;
 if(!first&&D.wrong.indexOf(q.id)<0)D.wrong.push(q.id);
 wr('matplan-day-'+d,D);push(d);
}
function notYet(q){
 var s=st(),d=today(),D=dayData(d);s.nt[q.id]=Date.now();s.ntt[tk(q)]=(s.ntt[tk(q)]||0)+1;sv(s);
 D.nt++;D.ntl.push(q.id);wr('matplan-day-'+d,D);push(d);
}
function finish(ok,total){
 var s=st(),d=today(),D=dayData(d);s.diag=true;sv(s);
 D.sessions.push({mode:preExam()?'pre':'routine',n:total,ok:ok,sec:cur?Math.round((Date.now()-cur.t0)/1000):0,L:Math.round(s.L*10)/10,diag:!!(cur&&cur.diag)});
 wr('matplan-day-'+d,D);push(d);cur=null;
}
return{build:build,refine:refine,result:result,notYet:notYet,finish:finish,preExam:preExam,daysToExam:daysToExam,pool:pool,isTaught:isTaught,lvl:lvl,st:st};
})();

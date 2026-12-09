/* 앱에서 읽는 모든 글을 모아 tools/audio-list.json 으로 저장: [{k:파일이름, l:'ja'|'ko', t:읽을 글}] */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const {jaT,koT,ttsKey}=require(path.join(root,'tts.js'));
const src=['kana.js','words.js','words2.js','talk.js','talk-yt.js','talk-yt2.js','fun.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const D=new Function(src+';return {KANA_ROWS,KANA_MARKS,CONFUSE,WORD_CATS,TALK_CATS,QUOTES,PROVERBS,ONOMA}')();
const out=new Map();const add=(l,t)=>{if(!t)return;const k=ttsKey(l,t);if(!out.has(k))out.set(k,{k,l,t:l==='ja'?jaT(t):koT(t)})};
for(const m in D.KANA_ROWS)D.KANA_ROWS[m].forEach(([lab,cells])=>cells.forEach(c=>{if(!c)return;const[h,k,ro,ko,hw,hk,hm,kw,km]=c.split('|');add('ja',h);add('ja',k==='ヲ'?'を':k);add('ja',hw);add('ja',kw)}));
D.KANA_MARKS.forEach(m=>m.ex.forEach(([w])=>add('ja',w.split(' → ').pop())));
D.CONFUSE.forEach(g=>{g.items.forEach(i=>add('ja',i[0]==='ヲ'?'を':i[0]));g.ex.forEach(([w])=>add('ja',w))});
D.WORD_CATS.forEach(([n,i,a])=>a.forEach(s=>{const[w,r,m,ex,exm]=s.split('|');add('ja',r||w);add('ko',m);add('ja',ex);add('ko',exm)}));
D.TALK_CATS.forEach(a=>{const arr=a[2]==='pre'?a[3]:a[2];arr.forEach(s=>{const[j,r,k,ra,rk]=s.split('|');add('ja',j);add('ko',k);add('ja',ra);add('ko',rk)})});
D.QUOTES.forEach(q=>{add('ja',q[2]);add('ko',q[4]);add('ja',q[6]);add('ko',q[7])});
D.PROVERBS.forEach(p=>{add('ja',p[0]);add('ko',p[3])});
D.ONOMA.forEach(o=>{add('ja',o[0]);add('ko',o[1]);add('ja',o[2]);add('ko',o[3])});
['こんにちは、よろしくお願いします。','おはようございます','こんにちは','こんばんは'].forEach(t=>add('ja',t));
fs.writeFileSync(path.join(__dirname,'audio-list.json'),JSON.stringify([...out.values()]));
console.log('items',out.size);

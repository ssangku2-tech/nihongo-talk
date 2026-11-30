/* 읽을 글자 다듬기 + 음성 파일 이름(해시). 앱과 음성 파일 만드는 스크립트(tools/)가 같이 씀 */
const FIX=[[/辛/g,'から'],[/Wi-Fi/g,'ワイファイ'],[/Mサイズ/g,'エムサイズ'],[/[〜~]/g,''],[/\s*\/\s*/g,'、'],[/ヲ/g,'を'],[/十キロ/g,'じゅっキロ']];
const jaT=t=>{FIX.forEach(([a,b])=>t=t.replace(a,b));return t};
const koT=t=>t.replace(/\(.*?\)/g,'').replace(/\s*\/\s*/g,', ').trim();
/* 말할 글 → 파일 이름 (FNV-1a 32비트, 16진수 8자리) */
function ttsKey(lang,text){const s=lang+'|'+(lang==='ja'?jaT(text):koT(text));let h=0x811c9dc5;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
if(typeof module!=='undefined')module.exports={jaT,koT,ttsKey};

'use strict';
let bank={l:[],s:[],r:[],w:[]},voiceOn=true;

/* ===== Humanized audio & richer reading explanations ===== */
const VOICES = {en: [], vi: []};
function pickVoice(lang){
  const pool = VOICES[lang] || [];
  if(!pool.length) return null;
  const pref = lang==='en'
    ? /(Google UK English|Google US English|Samantha|Daniel|Karen|Moira|Microsoft Aria|Microsoft Guy|Microsoft Zira|Natural)/i
    : /(Google Tiếng Việt|Microsoft An|An -|Linh|Hoai)/i;
  return pool.find(v=>pref.test(v.name)) || pool[0];
}
function loadVoices(){
  if(!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices()||[];
  VOICES.en = vs.filter(v=>/^en/i.test(v.lang));
  VOICES.vi = vs.filter(v=>/^vi/i.test(v.lang));
}
if('speechSynthesis' in window){ loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
window.__speakStop = ()=>{ try{speechSynthesis.cancel()}catch{} };
window.__speak = (text, lang, rate, onend)=>{
  if(!('speechSynthesis' in window)){ onend && onend(); return false; }
  try{ speechSynthesis.cancel(); }catch{}
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(lang||'en-US');
  if(v) u.voice = v;
  u.lang = lang || 'en-US';
  u.rate = rate || .94;
  u.pitch = 1.02;
  u.volume = 1;
  u.onend = ()=>{ window.__speakToken = null; onend && onend(); };
  u.onerror = ()=>{ window.__speakToken = null; onend && onend(); };
  window.__speakToken = u;
  speechSynthesis.speak(u);
  return true;
};

function tipBlock(x){
  const t = x.tip;
  if(!t) return '';
  return '<div class="tipbox">'
    + '<div class="tip-main">💡 ' + esc(t.tip) + '</div>'
    + (t.why ? '<p><b>Vì sao chọn ' + abc[x.k] + ':</b> ' + esc(t.why) + '</p>' : '')
    + (t.vi ? '<div class="tip-vi">🇻🇳 ' + esc(t.vi) + '</div>' : '')
    + (t.cue ? '<div class="tip-cue">📌 ' + esc(t.cue) + '</div>' : '')
    + (t.trap ? '<div class="tip-trap">⚠️ ' + esc(t.trap) + '</div>' : '')
    + '</div>';
}

/* ===== Patched helpers ===== */


const names={l:'Nghe',s:'Nói',r:'Đọc',w:'Viết'},keys=Object.keys(names),$=id=>document.getElementById(id),main=$('main'),pop=$('popup'),abc='ABCD',storageKey='b1-buddy-01'
const total=484,esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const lookup=id=>bank[id[0]][Number(id.slice(1))]
let data={seen:{},cycles:{},tries:0,hits:0},session,track,canSave=true,audioMode="tts"
try{let raw=JSON.parse(localStorage.getItem(storageKey));if(raw&&raw.seen&&raw.cycles)data=raw}catch{canSave=false}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{canSave=false}}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const ids=k=>bank[k].map((_,i)=>k+i),miss=()=>Object.keys(data.seen).filter(id=>!data.seen[id]&&lookup(id))
function nav(){
 $('stats').innerHTML=ic('stats')+'<span>Thống kê</span>'
 $('stats').setAttribute('aria-label','Thống kê')
 $('missed').innerHTML=ic('review')+'Ôn câu sai <b class="'+(miss().length?'active':'')+'">'+miss().length+'</b>'
}
function show(title,html){
 if(track)track.pause()
 pop.innerHTML='<div class="between"><h2 id="popTitle">'+title+'</h2><button class="x" aria-label="Đóng" id="close">'+ic('close')+'</button></div>'+html
 $('close').onclick=()=>pop.close()
 pop.showModal()
}
pop.onclick=e=>{if(e.target===pop){let r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}}
function stats(){
 let html=keys.map(k=>{
 let done=ids(k).filter(id=>id in data.seen),n=done.length,c=done.filter(id=>data.seen[id]).length
 return '<div class="metric '+k+'"><div class="between"><b>'+names[k]+'</b><span>'+n+' / '+bank[k].length+' câu</span></div><div class="track"><div style="width:'+n*100/bank[k].length+'%"></div></div><p class="mini">'+c+' câu đúng · '+(n-c)+' câu cần ôn</p></div>'
 }).join('')
 show('Thống kê','<p>'+(data.tries?'<strong>'+Math.round(100*data.hits/data.tries)+'% chính xác</strong> · '+data.hits+' / '+data.tries+' lượt trả lời đúng.':'Bạn chưa trả lời câu nào.')+'</p>'+html+'<p class="mini">Mỗi câu được tính theo lần làm gần nhất. '+(canSave?'Tiến độ được lưu trên trình duyệt này.':'Trình duyệt đang chặn lưu tiến độ.')+'</p>')
}
function about(){show('Về bộ câu hỏi','<p>Dựa trên <strong>Đề cương B1 (3rd ed.)</strong>. Mỗi lượt có tối đa 10 câu ngẫu nhiên. Câu đã làm chỉ xuất hiện lại khi bạn đã ôn hết một vòng hoặc chọn ôn câu sai.</p><p><strong>Nghe</strong> có 24 câu theo ảnh gốc, 25 câu hỏi đáp soạn thêm và 72 câu theo phần hội thoại. Tất cả âm thanh đều là giọng máy đọc lời thoại mô phỏng vì PDF không kèm bản ghi âm.</p><p><strong>Nói và Viết</strong> luyện cách chọn câu trả lời mẫu đúng trọng tâm. Ứng dụng không chấm phát âm hoặc bài tự luận.</p><p><strong>Đọc</strong> gồm 4 đề, mỗi đề 50 câu. Với đoạn điền từ, các ô còn lại đã được điền để bạn tập trung vào một câu. Đề 3 câu 34 chấp nhận B và C.</p><p class="mini">Số trang tính theo trang in. Dùng phím A–D để chọn, Enter để tiếp tục.</p>')}
function stop(){if(track){track.pause();track.removeAttribute('src');track.load();track=null}}
function stop(){
 if(window.__speakStop) window.__speakStop();
 if(track){track.pause();track.removeAttribute('src');track.load();track=null}
}
function about(){show('Về bộ câu hỏi','<p>Dựa trên <strong>Đề cương B1 (3rd ed.)</strong>. Mỗi lượt có tối đa 10 câu ngẫu nhiên. Câu đã làm chỉ xuất hiện lại khi bạn đã ôn hết một vòng hoặc chọn ôn câu sai.</p><p><strong>Nghe</strong>: 24 câu theo ảnh gốc, 25 câu hỏi đáp thêm và 72 câu theo phần hội thoại. PDF không kèm file âm thanh nên app dùng <strong>giọng đọc máy tự nhiên (TTS)</strong> đọc trực tiếp lời thoại có trong đề cương / lời mô phỏng, kèm nút đọc chậm và xem lời thoại.</p><p><strong>Đọc</strong>: 4 đề × 50 câu, có bài đọc đầy đủ và giải thích chi tiết từng câu (mẹo nhớ, dịch nghĩa, bẫy thường gặp). Đề 3 câu 34 chấp nhận B và C.</p><p><strong>Nói &amp; Viết</strong>: luyện chọn câu trả lời đúng trọng tâm theo đề cương; không chấm phát âm hay bài tự luận.</p><p class="mini">Dùng phím A–D để chọn, Enter để tiếp tục. Nhấn biểu tượng 🔊 để nghe phát âm từ/câu tiếng Anh.</p>')}
function topPage(){window.scrollTo(0,0);main.setAttribute('tabindex','-1');main.focus({preventScroll:true});main.style.outline='none'}
function home(){
 stop();session=null;nav()
 let done=Object.keys(data.seen).length
 main.innerHTML='<section class="hero"><div class="intro"><h1>Luyện thi <span>tiếng Anh B1</span></h1><p>Luyện từng câu, xem kết quả và giải thích ngay sau mỗi lần trả lời.</p></div><img src="data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMzg4IDIxOCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSJub25lIj4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0iZmVhdGhlcnMiIHgxPSIuMSIgeDI9Ii44IiB5MT0iMCIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiM2ZDkyZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM0MzYyZGEiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InllbGxvdyIgeDI9Ii40IiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iI2ZmZGY2OCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmYjEyYyIvPjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KPHBhdGggZD0iTTM5IDIxM0M1IDE2NiAzNCA5NCA5OCAxMDhDOTIgNDcgMTY0IDEwIDIxNCA1N0MyNjQgMiAzNDggNTIgMzM0IDExNUMzOTcgMTI5IDM5MSAxOTUgMzYwIDIxOEg0MCIgZmlsbD0iI2Q5ZTNmZiIvPgo8cGF0aCBkPSJNOCAxMjdDNDcgMTM1IDU3IDEwMSA0MyA5OUMyNyA5MyAzNCAxNDIgMTAxIDY5IiBzdHJva2U9IiM4NTlmZTAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWRhc2hhcnJheT0iNSA2Ii8+CjxnIHRyYW5zZm9ybT0icm90YXRlKC05IDk2IDY0KSIgc3Ryb2tlPSIjMzk1M2EyIiBzdHJva2Utd2lkdGg9IjIuNiI+PHBhdGggZD0iTTU5IDU0TDEyMyA0Mkw4NSA5MEw4MiA2OFoiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNODIgNjhMMTIzIDQyTDk0IDc0TDg1IDkwWiIgZmlsbD0iIzhlYWVmZiIvPjxwYXRoIGQ9Ik0xMjMgNDJMOTQgNzRMMTEzIDg4WiIgZmlsbD0iI2ZjZmRmZiIvPjwvZz4KPGcgc3Ryb2tlPSIjMjYzZjg3IiBzdHJva2Utd2lkdGg9IjMuNiI+CjxwYXRoIGZpbGw9IiMzNjViY2MiIGQ9Ik0xMTkgMTIyQzEwNSA0IDI3NyAtMTIgMjgyIDExOEwyNzIgMTI5QzI2NiA2IDExNyAzMyAxMzAgMTEyWiIvPgo8cGF0aCBmaWxsPSJ1cmwoI2ZlYXRoZXJzKSIgZD0iTTEyNiAxMTNRMTE3IDg0IDEyOSA2OEwxMjYgMzlRMTI4IDMyIDEzNSAzN0wxNjEgNTJRMTk2IDQxIDIzMiA1MkwyNTggMzVRMjY1IDMyIDI2NCA0MkwyNjIgNjdRMjgyIDkxIDI2NCAxMzJRMjgzIDE2NiAyNjUgMjAyTDEzMCAyMDNRMTA5IDE2OCAxMjYgMTEzWiIvPgo8cGF0aCBmaWxsPSIjZjVmYWZmIiBzdHJva2U9Im5vbmUiIGQ9Ik0xNDQgMTk0QzE0MyAxMDYgMjQ0IDEwMSAyNDggMTk0WiIvPgo8cGF0aCBkPSJNMTg3IDE1MWw3IDUgNy01bS0zMiA4IDYgNCA2LTRtMjcgMSA2IDQgNi00IiBzdHJva2U9IiNiMmM5ZjkiIHN0cm9rZS13aWR0aD0iMyIvPgo8cGF0aCBmaWxsPSIjZmZmIiBzdHJva2U9Im5vbmUiIGQ9Ik0xOTUgNzdDMTYzIDM5IDExNyA3NCAxMzEgMTEzQzEzOSAxMzkgMTcxIDE0NiAxOTUgMTMwQzIxOSAxNDggMjUzIDEzNSAyNjAgMTExQzI3MiA2OCAyMjIgNDMgMTk1IDc3WiIvPgo8ZyBmaWxsPSIjMjMzODY4IiBzdHJva2U9Im5vbmUiPjxlbGxpcHNlIGN4PSIxNjUiIGN5PSIxMDIiIHJ4PSIxMyIgcnk9IjE2Ii8+PGVsbGlwc2UgY3g9IjIyNSIgY3k9IjEwMiIgcng9IjEzIiByeT0iMTYiLz48ZyBmaWxsPSJ3aGl0ZSI+PGNpcmNsZSBjeD0iMTY5IiBjeT0iOTYiIHI9IjUiLz48Y2lyY2xlIGN4PSIyMjkiIGN5PSI5NiIgcj0iNSIvPjxjaXJjbGUgY3g9IjE2MCIgY3k9IjEwNiIgcj0iMiIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEwNiIgcj0iMiIvPjwvZz48L2c+CjxlbGxpcHNlIGN4PSIxNDUiIGN5PSIxMTgiIHJ4PSIxMCIgcnk9IjUiIGZpbGw9IiNmZmFiOTEiIHN0cm9rZT0ibm9uZSIvPjxlbGxpcHNlIGN4PSIyNDUiIGN5PSIxMTgiIHJ4PSIxMCIgcnk9IjUiIGZpbGw9IiNmZmFiOTEiIHN0cm9rZT0ibm9uZSIvPgo8cGF0aCBkPSJNMTg0IDExNlExOTUgMTA0IDIwNiAxMTZRMjA0IDEyNiAxOTUgMTMwUTE4NyAxMjYgMTg0IDExNloiIGZpbGw9InVybCgjeWVsbG93KSIgc3Ryb2tlPSIjNzEzZjI4IiBzdHJva2Utd2lkdGg9IjIuNyIvPgo8ZyBmaWxsPSIjMjYzZTg4Ij48cmVjdCB4PSIxMDMiIHk9Ijg1IiB3aWR0aD0iMjYiIGhlaWdodD0iNDUiIHJ4PSIxMiIvPjxyZWN0IHg9IjI2MiIgeT0iODUiIHdpZHRoPSIyNiIgaGVpZ2h0PSI0NSIgcng9IjEyIi8+PC9nPgo8ZyBmaWxsPSJ1cmwoI3llbGxvdykiPjxyZWN0IHg9Ijk5IiB5PSI4NyIgd2lkdGg9IjIxIiBoZWlnaHQ9IjM5IiByeD0iMTAiLz48cmVjdCB4PSIyNzEiIHk9Ijg3IiB3aWR0aD0iMjEiIGhlaWdodD0iMzkiIHJ4PSIxMCIvPjwvZz4KPHBhdGggZD0iTTEwNSAxMDR2N20xNzMtMTB2MTAiIHN0cm9rZT0iI2ZmZjJhMSIgc3Ryb2tlLXdpZHRoPSI0Ii8+CjxwYXRoIGZpbGw9IiM3MDk1ZmYiIGQ9Ik0xMzMgMTM3UTEwOCAxMzAgODcgMTcwTDExOSAxOTVMMTUyIDE2OCIvPgo8ZyB0cmFuc2Zvcm09InJvdGF0ZSgyNyAzMDIgMTIzKSIgc3Ryb2tlLXdpZHRoPSIzIj48cmVjdCB4PSIyOTIiIHk9IjcyIiB3aWR0aD0iMjEiIGhlaWdodD0iOTgiIHJ4PSI0IiBmaWxsPSJ1cmwoI3llbGxvdykiLz48cGF0aCBkPSJNMjkyIDE3MEwzMDIgMTk0TDMxMyAxNzBaIiBmaWxsPSIjZmZlYWNjIi8+PHBhdGggZD0iTTI5OSAxODZMMzAyIDE5NEwzMDYgMTg2WiIgZmlsbD0iIzIwMzU3NCIvPjxwYXRoIGQ9Ik0yOTIgODlIMzEzVjc2UTMxMyA3MCAzMDcgNzBIMjk4UTI5MiA3MCAyOTIgNzZaIiBmaWxsPSIjZmY5MTdjIi8+PHBhdGggZD0iTTI5MiA4OEgzMTNWOThIMjkyWiIgZmlsbD0iI2ZmZiIvPjxwYXRoIGQ9Ik0yOTggMTAzdjU1IiBzdHJva2U9IiNmZmYzYTMiLz48L2c+CjxwYXRoIGQ9Ik0yNTQgMTM5QzI3NyAxMjggMzAyIDE0NyAyOTMgMTY4QzI5MCAxNzYgMjc2IDE4OCAyNTkgMTg2TDI0NSAxNTYiIGZpbGw9IiM3MDk1ZmYiLz4KPHBhdGggZD0iTTI3MCAxNDVRMjg1IDE1MCAyODQgMTYyIiBzdHJva2U9IiNhYmM3ZmYiIHN0cm9rZS13aWR0aD0iNCIvPgo8cGF0aCBkPSJNOTUgMTY1SDI5NEwyNzggMjIzSDEwN1oiIGZpbGw9IiMzODUzY2EiLz4KPHBhdGggZD0iTTE5NSAxODNRMTYyIDE1OSAxMDAgMTU5TDExNCAyMTlRMTU3IDIwNyAxOTUgMjI3UTIyOCAyMTAgMjc2IDIyMEwyOTIgMTU5UTIzMiAxNTggMTk1IDE4MyIgZmlsbD0iI2IwYzdmZSIgc3Ryb2tlLXdpZHRoPSIzIi8+CjxwYXRoIGQ9Ik0xOTUgMTc5UTE2MiAxNTIgMTA3IDE1MUwxMjAgMjExUTE1NiAyMDMgMTk1IDIyNFEyMjkgMjA0IDI3MSAyMTJMMjg0IDE1MVEyMzIgMTUxIDE5NSAxNzlaIiBmaWxsPSIjZmZmZGY1IiBzdHJva2Utd2lkdGg9IjMiLz4KPHBhdGggZD0iTTE5NSAxODBWMjIyIiBzdHJva2Utd2lkdGg9IjMiLz4KPHBhdGggZD0iTTEyNyAxNzFRMTU1IDE3MCAxNzkgMTg0TTEzMSAxODNRMTU1IDE4MiAxNzQgMTk0TTIxMCAxODRRMjMyIDE3MSAyNjIgMTcxTTIxNSAxOTRRMjM4IDE4MyAyNTkgMTgzIiBzdHJva2U9IiNiNmM4ZWYiIHN0cm9rZS13aWR0aD0iMyIvPgo8cGF0aCBkPSJNODQgMTY0UTg0IDE0OSA5OSAxNTBRMTE0IDE1MCAxMTkgMTY5QzEyMyAxODIgMTE1IDE5MiAxMDQgMTkwUTg0IDE4NiA4NCAxNjRaIiBmaWxsPSIjNmI5M2ZmIi8+CjxwYXRoIGQ9Ik05NCAxNjFROTQgMTc0IDEwNCAxNzkiIHN0cm9rZT0iI2FlY2FmZiIgc3Ryb2tlLXdpZHRoPSI0Ii8+CjwvZz4KPGcgZmlsbD0iIzU0NzlkZiI+PHBhdGggZD0iTTMyMSA2N1YzN2wyMy02djI5aC00VjQybC0xNSA0djIxWiIvPjxlbGxpcHNlIGN4PSIzMTciIGN5PSI2NyIgcng9IjgiIHJ5PSI2IiB0cmFuc2Zvcm09InJvdGF0ZSgtMjAgMzE3IDY3KSIvPjxlbGxpcHNlIGN4PSIzMzYiIGN5PSI2MSIgcng9IjgiIHJ5PSI2IiB0cmFuc2Zvcm09InJvdGF0ZSgtMjAgMzM2IDYxKSIvPjwvZz4KPHBhdGggZD0iTTU3IDEzOWw1IDggOSAxLTYgNyAxIDktOS00LTggNCAxLTktNi03IDktMVoiIGZpbGw9IiNmZmNmNDciIHN0cm9rZT0iI2RiOTUyYSIgc3Ryb2tlLXdpZHRoPSIyIi8+CjxjaXJjbGUgY3g9IjM1NiIgY3k9IjE0NCIgcj0iNiIgZmlsbD0iI2ZmYWU4MCIvPjxjaXJjbGUgY3g9Ijg3IiBjeT0iMjMiIHI9IjQiIGZpbGw9IiM5MWFmZmYiLz4KPC9nPjwvc3ZnPgo=" alt=""></section>'+
 '<div class="title"><h2>Chọn kỹ năng</h2><div class="row"><span class="ring" style="--p:'+100*done/total+'%"></span>'+done+' / '+total+' câu đã làm</div></div>'+
 '<div class="grid">'+keys.map(k=>'<button class="card '+k+'" id="pick'+k+'"><span class="image">'+drawing(k)+'</span><span><span class="name">'+names[k]+'</span><span class="count">'+bank[k].length+' câu hỏi</span></span><span class="go">'+ic('play')+'</span></button>').join('')+'</div><button id="info" class="info">'+ic('info')+'Về bộ câu hỏi</button>'
 keys.forEach(k=>$('pick'+k).onclick=()=>start(k))
 $('info').onclick=about
 topPage()
}
function start(mode){
 let pool
 if(mode==='review'){
 pool=miss()
 if(!pool.length){show('Ôn câu sai','<p>Bạn chưa có câu nào cần ôn. Khi bạn chọn sai, câu hỏi sẽ được lưu ở đây cho đến khi bạn trả lời đúng.</p>');return}
 }else{
 let done=new Set(data.cycles[mode]||[])
 pool=ids(mode).filter(id=>!done.has(id))
 if(!pool.length){data.cycles[mode]=[];pool=ids(mode)}
 }
 session={mode,deck:shuffle(pool).slice(0,10),pos:0,score:0,answered:false}
 ask()
}
function setupAudio(x){
 const a=$('audio');track=a
 const play=$('play'),seek=$('seek'),rate=$('rate')
 let playing=false,timer=null,pos=0,dur=0
 const talk=x.script||''
 // Estimate natural duration (~2.4 words/sec at 0.94x)
 const words=(talk.match(/\S+/g)||[]).length
 dur=Math.max(3,Math.round(words/2.4))
 const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function paint(){
   play.innerHTML=ic(playing?'pause':'play')
   play.setAttribute('aria-label',playing?'Tạm dừng':'Phát bài nghe')
   seek.value=dur?pos/dur*1000:0
   $('time').textContent=fmt(pos)+' / '+fmt(dur)
 }
 function tick(){
   clearInterval(timer)
   timer=setInterval(()=>{
     pos+=.25
     if(pos>=dur){pos=dur;playing=false;clearInterval(timer);window.__speakToken=null;paint();return}
     paint()
   },250)
 }
 function playFrom(){
   if(!talk)return
   playing=true;paint();tick()
   const r=parseFloat(rate.textContent)||1
   if(!voiceOn){playing=false;clearInterval(timer);paint();return}
   window.__speak(talk,'en-US',r*.94,()=>{playing=false;pos=dur;clearInterval(timer);paint()})
 }
 play.onclick=()=>{
   if(!voiceOn){voiceOn=true;const b=$('voiceToggle');if(b)b.textContent='🔊 Giọng đọc tự nhiên';playFrom();return}
   if(playing){playing=false;clearInterval(timer);window.__speakStop();paint()}
   else{if(pos>=dur)pos=0;playFrom()}
 }
 rate.onclick=()=>{
   const r=parseFloat(rate.textContent)||1
   const next=r===1?.75:r===.75?1.15:1
   rate.textContent=next+'×'
   if(playing)playFrom()
 }
 seek.oninput=()=>{pos=dur*seek.value/1000;if(playing)playFrom();else paint()}
 $('audioerror').textContent=''
 const vb=document.createElement('button');vb.id='voiceToggle';vb.className='voiceBtn'
 vb.textContent='🔊 Giọng đọc tự nhiên'
 vb.onclick=()=>{voiceOn=!voiceOn;vb.textContent=voiceOn?'🔊 Giọng đọc tự nhiên':'🔇 Chỉ xem lời thoại';if(!voiceOn)window.__speakStop()}
 $('audioerror').appendChild(vb)
 paint()
 // Auto-play on first interaction so it feels like a real listening test
 const auto=()=>{if(voiceOn&&!playing&&pos===0)playFrom();document.removeEventListener('pointerdown',auto);document.removeEventListener('keydown',auto)}
 document.addEventListener('pointerdown',auto,{once:true})
 document.addEventListener('keydown',auto,{once:true})
}

function ask(){
 stop()
 const z=session,id=z.deck[z.pos],k=id[0],x=lookup(id),few=k==='l'&&x.a<49
 z.answered=false
 let order=x.o.map((_,i)=>i)
 if(k==='s'||k==='w')shuffle(order)
 z.order=order
 let meta=k==='l'?(x.a<24?'Mô tả ảnh':few?'Hỏi đáp':'Hội thoại')+' · Nghe mô phỏng':k==='s'?'Phần '+x.part+' · '+(x.part===3?'Nói theo chủ đề':esc(x.topic)):k==='w'?(x.part===1?'Viết thư':'Viết đoạn văn'):'Đề '+x.t+' · Câu '+x.n
 let hint=k==='s'?(x.part===3?esc(x.topic):'Chọn câu trả lời phù hợp nhất.'):k==='w'?(x.part===1?'Chọn câu trả lời phù hợp để viết thư cho bạn.':'Chọn câu mở đoạn đúng trọng tâm nhất.'):''
 if(k==='l'){
   if(x.a<24&&x.o)x.script=x.o[x.k]
   else if(x.heard)x.script=x.heard
   else x.script=''
  }
 let html=(hint?'<p class="hint">'+hint+'</p>':'')+'<h2 class="question" lang="'+(few||!x.q?'vi':'en')+'">'+(esc(x.q)||'Chọn đáp án cho chỗ trống ('+x.n+').')+'</h2>'
 if(k==='l'){
 if(x.img!=null)html+='<img class="photo" src="media/p'+String(x.img).padStart(2,'0')+'.jpg" alt="Ảnh cho câu hỏi nghe số '+x.n+'">'
 html+='<div class="player voice"><audio id="audio" preload="metadata"></audio><button id="play"></button><input type="range" id="seek" aria-label="Tua bài nghe" min="0" max="1000" value="0"><time id="time"></time><button class="speed" id="rate" aria-label="Đổi tốc độ nghe">1×</button></div><div id="audioerror" role="status"></div>'
 }
 if(k==='r'&&x.ctx)html+='<div class="context" lang="en">'+esc(x.ctx).replace(/\n(?=[a-z])/g,' ').replace(/\((\d+)\)____/g,'<mark>($1) ____</mark>')+'</div>'
 if(k==='w'&&x.ctx)html+='<details><summary>Xem đề viết đầy đủ</summary><div class="context" lang="en">'+esc(x.ctx)+'\n\nWrite at least 60 words. You are not allowed to use Vietnamese names.</div></details>'
 const options=order.map((v,i)=>'<div class="optrow"><button class="option" data-no="'+i+'"><span class="letter">'+abc[i]+'</span>'+(few?'':'<span lang="en">'+esc(x.o[v])+'</span>')+'</button>'+((k==='l'||k==='s'||k==='w')&&x.o[v]?'<button class="speak" data-say="'+esc(x.o[v])+'" aria-label="Nghe phát âm">'+ic('play')+'</button>':'')+'</div>').join('')
 let source=x.pg?'Trang '+(x.pg-2)+' · Đề cương B1'+(k==='l'?' · Đề '+x.t+', câu '+x.n:''):'Bài hỏi đáp mô phỏng theo phần Nghe 2'
 main.innerHTML='<div class="quiz '+k+'"><div class="between"><div class="row"><span class="image">'+drawing(k)+'</span><h1>'+(z.mode==='review'?'Ôn câu sai':names[k])+'</h1></div><span class="mini">Câu '+(z.pos+1)+' / '+z.deck.length+'</span><button class="ghost" id="back">'+ic('home')+'Trang chủ</button></div><div class="track"><div id="bar" style="width:'+100*z.pos/z.deck.length+'%"></div></div><section class="panel"><div class="meta"><span>'+meta+'</span><span id="score">'+z.score+' đúng</span></div>'+html+'<div class="options '+(few?'short':'')+'">'+options+'</div><div id="result" aria-live="polite"></div></section><p class="source">'+source+'</p></div>'
 $('back').onclick=home
 if(k==='l')setupAudio(x)
 document.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>answer(i))
 document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{window.__speak(b.dataset.say,'en-US',.9)})

 topPage()
}
function answer(i){
 const z=session
 if(!z||z.answered||i>=z.order.length)return
 z.answered=true
 const id=z.deck[z.pos],k=id[0],x=lookup(id),valid=v=>v===x.k||v===x.alt,ok=valid(z.order[i])
 if(ok){z.score++;data.hits++}
 data.tries++;data.seen[id]=ok
 if(z.mode!=='review')(data.cycles[k]??=[]).push(id)
 save();nav()
 $('score').textContent=z.score+' đúng'
 $('bar').style.width=100*(z.pos+1)/z.deck.length+'%'
 document.querySelectorAll('.optrow .option').forEach((b,j)=>{
 b.disabled=true
 if(valid(z.order[j])){b.classList.add('good');b.insertAdjacentHTML('beforeend',ic('check'));b.setAttribute('aria-label',b.innerText.trim().replace(/\s+/g,' ')+' · Đáp án đúng')}
 else if(i===j){b.classList.add('bad');b.insertAdjacentHTML('beforeend',ic('close'));b.setAttribute('aria-label',b.innerText.trim().replace(/\s+/g,' ')+' · Bạn chọn sai')}
 })
 let letter=abc[z.order.indexOf(x.k)],trans=''
 if(k==='l'){
 let content=x.heard?'<p lang="en">'+esc(x.heard).replaceAll('\n','<br>')+'</p>':''
 if(x.a<49)content+=x.o.map((v,j)=>'<p lang="en">'+abc[j]+'. '+esc(v)+'</p>').join('')
 trans='<details><summary>Xem lời thoại</summary><div class="notes">'+content+'</div></details>'
 }
 let headline=ok?'Chính xác!':'Chưa đúng. Đáp án '+(x.alt!=null?'B hoặc C':letter)
 $('result').innerHTML='<div class="feedback '+(ok?'good':'bad')+'"><h3>'+ic(ok?'check':'close')+headline+'</h3>'+(k==='l'&&x.a<49?'<p lang="en"><b>'+letter+'. '+esc(x.o[x.k])+'</b></p>':'')+'<p>'+esc(x.e)+'</p>'+tipBlock(x)+'</div>'+trans+'<button class="primary wide" id="next">'+(z.pos+1===z.deck.length?'Xem kết quả':'Câu tiếp theo')+'</button>'
 $('next').onclick=()=>{if(++z.pos<z.deck.length)ask();else finish()}
 $('next').scrollIntoView({block:'nearest'})
}
function finish(){
 stop()
 let z=session;session=null
 let more=z.mode!=='review'||miss().length>0
 main.innerHTML='<div class="quiz"><section class="panel end"><img src="data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMzg4IDIxOCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSJub25lIj4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0iZmVhdGhlcnMiIHgxPSIuMSIgeDI9Ii44IiB5MT0iMCIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiM2ZDkyZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM0MzYyZGEiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InllbGxvdyIgeDI9Ii40IiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iI2ZmZGY2OCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmYjEyYyIvPjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KPHBhdGggZD0iTTM5IDIxM0M1IDE2NiAzNCA5NCA5OCAxMDhDOTIgNDcgMTY0IDEwIDIxNCA1N0MyNjQgMiAzNDggNTIgMzM0IDExNUMzOTcgMTI5IDM5MSAxOTUgMzYwIDIxOEg0MCIgZmlsbD0iI2Q5ZTNmZiIvPgo8cGF0aCBkPSJNOCAxMjdDNDcgMTM1IDU3IDEwMSA0MyA5OUMyNyA5MyAzNCAxNDIgMTAxIDY5IiBzdHJva2U9IiM4NTlmZTAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWRhc2hhcnJheT0iNSA2Ii8+CjxnIHRyYW5zZm9ybT0icm90YXRlKC05IDk2IDY0KSIgc3Ryb2tlPSIjMzk1M2EyIiBzdHJva2Utd2lkdGg9IjIuNiI+PHBhdGggZD0iTTU5IDU0TDEyMyA0Mkw4NSA5MEw4MiA2OFoiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNODIgNjhMMTIzIDQyTDk0IDc0TDg1IDkwWiIgZmlsbD0iIzhlYWVmZiIvPjxwYXRoIGQ9Ik0xMjMgNDJMOTQgNzRMMTEzIDg4WiIgZmlsbD0iI2ZjZmRmZiIvPjwvZz4KPGcgc3Ryb2tlPSIjMjYzZjg3IiBzdHJva2Utd2lkdGg9IjMuNiI+CjxwYXRoIGZpbGw9IiMzNjViY2MiIGQ9Ik0xMTkgMTIyQzEwNSA0IDI3NyAtMTIgMjgyIDExOEwyNzIgMTI5QzI2NiA2IDExNyAzMyAxMzAgMTEyWiIvPgo8cGF0aCBmaWxsPSJ1cmwoI2ZlYXRoZXJzKSIgZD0iTTEyNiAxMTNRMTE3IDg0IDEyOSA2OEwxMjYgMzlRMTI4IDMyIDEzNSAzN0wxNjEgNTJRMTk2IDQxIDIzMiA1MkwyNTggMzVRMjY1IDMyIDI2NCA0MkwyNjIgNjdRMjgyIDkxIDI2NCAxMzJRMjgzIDE2NiAyNjUgMjAyTDEzMCAyMDNRMTA5IDE2OCAxMjYgMTEzWiIvPgo8cGF0aCBmaWxsPSIjZjVmYWZmIiBzdHJva2U9Im5vbmUiIGQ9Ik0xNDQgMTk0QzE0MyAxMDYgMjQ0IDEwMSAyNDggMTk0WiIvPgo8cGF0aCBkPSJNMTg3IDE1MWw3IDUgNy01bS0zMiA4IDYgNCA2LTRtMjcgMSA2IDQgNi00IiBzdHJva2U9IiNiMmM5ZjkiIHN0cm9rZS13aWR0aD0iMyIvPgo8cGF0aCBmaWxsPSIjZmZmIiBzdHJva2U9Im5vbmUiIGQ9Ik0xOTUgNzdDMTYzIDM5IDExNyA3NCAxMzEgMTEzQzEzOSAxMzkgMTcxIDE0NiAxOTUgMTMwQzIxOSAxNDggMjUzIDEzNSAyNjAgMTExQzI3MiA2OCAyMjIgNDMgMTk1IDc3WiIvPgo8ZyBmaWxsPSIjMjMzODY4IiBzdHJva2U9Im5vbmUiPjxlbGxpcHNlIGN4PSIxNjUiIGN5PSIxMDIiIHJ4PSIxMyIgcnk9IjE2Ii8+PGVsbGlwc2UgY3g9IjIyNSIgY3k9IjEwMiIgcng9IjEzIiByeT0iMTYiLz48ZyBmaWxsPSJ3aGl0ZSI+PGNpcmNsZSBjeD0iMTY5IiBjeT0iOTYiIHI9IjUiLz48Y2lyY2xlIGN4PSIyMjkiIGN5PSI5NiIgcj0iNSIvPjxjaXJjbGUgY3g9IjE2MCIgY3k9IjEwNiIgcj0iMiIvPjxjaXJjbGUgY3g9IjIyMCIgY3k9IjEwNiIgcj0iMiIvPjwvZz48L2c+CjxlbGxpcHNlIGN4PSIxNDUiIGN5PSIxMTgiIHJ4PSIxMCIgcnk9IjUiIGZpbGw9IiNmZmFiOTEiIHN0cm9rZT0ibm9uZSIvPjxlbGxpcHNlIGN4PSIyNDUiIGN5PSIxMTgiIHJ4PSIxMCIgcnk9IjUiIGZpbGw9IiNmZmFiOTEiIHN0cm9rZT0ibm9uZSIvPgo8cGF0aCBkPSJNMTg0IDExNlExOTUgMTA0IDIwNiAxMTZRMjA0IDEyNiAxOTUgMTMwUTE4NyAxMjYgMTg0IDExNloiIGZpbGw9InVybCgjeWVsbG93KSIgc3Ryb2tlPSIjNzEzZjI4IiBzdHJva2Utd2lkdGg9IjIuNyIvPgo8ZyBmaWxsPSIjMjYzZTg4Ij48cmVjdCB4PSIxMDMiIHk9Ijg1IiB3aWR0aD0iMjYiIGhlaWdodD0iNDUiIHJ4PSIxMiIvPjxyZWN0IHg9IjI2MiIgeT0iODUiIHdpZHRoPSIyNiIgaGVpZ2h0PSI0NSIgcng9IjEyIi8+PC9nPgo8ZyBmaWxsPSJ1cmwoI3llbGxvdykiPjxyZWN0IHg9Ijk5IiB5PSI4NyIgd2lkdGg9IjIxIiBoZWlnaHQ9IjM5IiByeD0iMTAiLz48cmVjdCB4PSIyNzEiIHk9Ijg3IiB3aWR0aD0iMjEiIGhlaWdodD0iMzkiIHJ4PSIxMCIvPjwvZz4KPHBhdGggZD0iTTEwNSAxMDR2N20xNzMtMTB2MTAiIHN0cm9rZT0iI2ZmZjJhMSIgc3Ryb2tlLXdpZHRoPSI0Ii8+CjxwYXRoIGZpbGw9IiM3MDk1ZmYiIGQ9Ik0xMzMgMTM3UTEwOCAxMzAgODcgMTcwTDExOSAxOTVMMTUyIDE2OCIvPgo8ZyB0cmFuc2Zvcm09InJvdGF0ZSgyNyAzMDIgMTIzKSIgc3Ryb2tlLXdpZHRoPSIzIj48cmVjdCB4PSIyOTIiIHk9IjcyIiB3aWR0aD0iMjEiIGhlaWdodD0iOTgiIHJ4PSI0IiBmaWxsPSJ1cmwoI3llbGxvdykiLz48cGF0aCBkPSJNMjkyIDE3MEwzMDIgMTk0TDMxMyAxNzBaIiBmaWxsPSIjZmZlYWNjIi8+PHBhdGggZD0iTTI5OSAxODZMMzAyIDE5NEwzMDYgMTg2WiIgZmlsbD0iIzIwMzU3NCIvPjxwYXRoIGQ9Ik0yOTIgODlIMzEzVjc2UTMxMyA3MCAzMDcgNzBIMjk4UTI5MiA3MCAyOTIgNzZaIiBmaWxsPSIjZmY5MTdjIi8+PHBhdGggZD0iTTI5MiA4OEgzMTNWOThIMjkyWiIgZmlsbD0iI2ZmZiIvPjxwYXRoIGQ9Ik0yOTggMTAzdjU1IiBzdHJva2U9IiNmZmYzYTMiLz48L2c+CjxwYXRoIGQ9Ik0yNTQgMTM5QzI3NyAxMjggMzAyIDE0NyAyOTMgMTY4QzI5MCAxNzYgMjc2IDE4OCAyNTkgMTg2TDI0NSAxNTYiIGZpbGw9IiM3MDk1ZmYiLz4KPHBhdGggZD0iTTI3MCAxNDVRMjg1IDE1MCAyODQgMTYyIiBzdHJva2U9IiNhYmM3ZmYiIHN0cm9rZS13aWR0aD0iNCIvPgo8cGF0aCBkPSJNOTUgMTY1SDI5NEwyNzggMjIzSDEwN1oiIGZpbGw9IiMzODUzY2EiLz4KPHBhdGggZD0iTTE5NSAxODNRMTYyIDE1OSAxMDAgMTU5TDExNCAyMTlRMTU3IDIwNyAxOTUgMjI3UTIyOCAyMTAgMjc2IDIyMEwyOTIgMTU5UTIzMiAxNTggMTk1IDE4MyIgZmlsbD0iI2IwYzdmZSIgc3Ryb2tlLXdpZHRoPSIzIi8+CjxwYXRoIGQ9Ik0xOTUgMTc5UTE2MiAxNTIgMTA3IDE1MUwxMjAgMjExUTE1NiAyMDMgMTk1IDIyNFEyMjkgMjA0IDI3MSAyMTJMMjg0IDE1MVEyMzIgMTUxIDE5NSAxNzlaIiBmaWxsPSIjZmZmZGY1IiBzdHJva2Utd2lkdGg9IjMiLz4KPHBhdGggZD0iTTE5NSAxODBWMjIyIiBzdHJva2Utd2lkdGg9IjMiLz4KPHBhdGggZD0iTTEyNyAxNzFRMTU1IDE3MCAxNzkgMTg0TTEzMSAxODNRMTU1IDE4MiAxNzQgMTk0TTIxMCAxODRRMjMyIDE3MSAyNjIgMTcxTTIxNSAxOTRRMjM4IDE4MyAyNTkgMTgzIiBzdHJva2U9IiNiNmM4ZWYiIHN0cm9rZS13aWR0aD0iMyIvPgo8cGF0aCBkPSJNODQgMTY0UTg0IDE0OSA5OSAxNTBRMTE0IDE1MCAxMTkgMTY5QzEyMyAxODIgMTE1IDE5MiAxMDQgMTkwUTg0IDE4NiA4NCAxNjRaIiBmaWxsPSIjNmI5M2ZmIi8+CjxwYXRoIGQ9Ik05NCAxNjFROTQgMTc0IDEwNCAxNzkiIHN0cm9rZT0iI2FlY2FmZiIgc3Ryb2tlLXdpZHRoPSI0Ii8+CjwvZz4KPGcgZmlsbD0iIzU0NzlkZiI+PHBhdGggZD0iTTMyMSA2N1YzN2wyMy02djI5aC00VjQybC0xNSA0djIxWiIvPjxlbGxpcHNlIGN4PSIzMTciIGN5PSI2NyIgcng9IjgiIHJ5PSI2IiB0cmFuc2Zvcm09InJvdGF0ZSgtMjAgMzE3IDY3KSIvPjxlbGxpcHNlIGN4PSIzMzYiIGN5PSI2MSIgcng9IjgiIHJ5PSI2IiB0cmFuc2Zvcm09InJvdGF0ZSgtMjAgMzM2IDYxKSIvPjwvZz4KPHBhdGggZD0iTTU3IDEzOWw1IDggOSAxLTYgNyAxIDktOS00LTggNCAxLTktNi03IDktMVoiIGZpbGw9IiNmZmNmNDciIHN0cm9rZT0iI2RiOTUyYSIgc3Ryb2tlLXdpZHRoPSIyIi8+CjxjaXJjbGUgY3g9IjM1NiIgY3k9IjE0NCIgcj0iNiIgZmlsbD0iI2ZmYWU4MCIvPjxjaXJjbGUgY3g9Ijg3IiBjeT0iMjMiIHI9IjQiIGZpbGw9IiM5MWFmZmYiLz4KPC9nPjwvc3ZnPgo=" alt=""><h1>Bạn đúng '+z.score+' / '+z.deck.length+' câu</h1><p>'+(z.score===z.deck.length?'Bạn đã trả lời đúng toàn bộ lượt này.':'Các câu chưa đúng đã được lưu vào mục Ôn câu sai.')+'</p><div class="row">'+(more?'<button class="primary" id="again">'+(z.mode==='review'?'Ôn tiếp câu sai':'Luyện tiếp phần '+names[z.mode])+'</button>':'')+'</div><button class="ghost" id="back">Về trang chủ</button></section></div>'
 if(more)$('again').onclick=()=>start(z.mode)
 $('back').onclick=home;topPage()
}
$('logo').onclick=home;$('stats').onclick=stats;$('missed').onclick=()=>start('review')
document.addEventListener('keydown',e=>{
 if(!session||pop.open||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(/^[a-d]$/i.test(e.key)){e.preventDefault();answer(abc.indexOf(e.key.toUpperCase()))}
 if(e.key==='Enter'&&session.answered&&!e.target.closest('button,summary,input')){e.preventDefault();$('next').click()}
})
fetch('bank.json').then(r=>r.json()).then(b=>{bank=b;home()}).catch(e=>{console.error(e);document.getElementById('main').innerHTML='<p style="padding:30px">Không tải được dữ liệu. Thử tải lại trang.</p>'})

/* B1 Flash — mobile-first one-question-at-a-time UI */
(function(){
  const D=window.B1_DATA, E=window.B1_EXPLAIN, C=window.B1_CONTENT, X=window.B1_EXTRA||{};
  const KEY='b1_flash_v2';
  const def={tab:'home',sec:'reading',test:1,seq:[],idx:0,answers:{},done:{},right:0,seen:0,
             wIdx:0,sIdx:0,sSub:0,texts:{},sf:0};
  let S=Object.assign({},def);
  try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');S=Object.assign(S,o);}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
  const $=(s)=>document.querySelector(s);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L=['A','B','C','D'];
  const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};

  function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800);}

  function buildDeck(sec,test){
    const t=(sec==='listening'?D.listening:D.reading).find(x=>x.test===test)||(sec==='listening'?D.listening[0]:D.reading[0]);
    const out=[];
    [1,2,3].forEach(p=>{
      const arr=t.parts[String(p)]||t.parts[p]||[];
      arr.forEach(item=>{
        if(item&&Array.isArray(item.questions)){
          item.questions.forEach(q=>out.push({...q,part:p,passage:item}));
        }else if(item&&item.num){out.push({...item,part:p});}
      });
    });
    return shuffle(out);
  }
  function qId(q){return (S.sec[0].toUpperCase())+S.test+'-'+q.part+'-'+q.num;}
  function ensureDeck(){
    const want=S.sec+'-'+S.test;
    if(S.deckKey!==want||!S.seq.length){S.deckKey=want;S.seq=buildDeck(S.sec,S.test).map(q=>qId(q));S.idx=0;}
    if(S.idx>=S.seq.length)S.idx=S.seq.length-1;
  }
  function findQ(id){
    const t=(S.sec==='listening'?D.listening:D.reading).find(x=>x.test===S.test);
    if(!t)return null;
    for(const p of [1,2,3]){
      const arr=t.parts[String(p)]||t.parts[p]||[];
      for(const item of arr){
        if(item&&Array.isArray(item.questions)){
          const q=item.questions.find(x=>x.num===+id.split('-').pop());
          if(q)return {...q,part:p,passage:item};
        }else if(item&&item.num){if(item.num===+id.split('-').pop())return {...item,part:p};}
      }
    }
    return null;
  }

  function tick(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1500);}

  function render(){
    ensureDeck();
    const tabNames=[['home','Trang chủ'],['reading','Đọc'],['listening','Nghe'],['writing','Viết'],['speaking','Nói'],['source','Đề gốc']];
    $('#appbar').innerHTML=`<div class="bar-top">
      <div class="logo"><b>B1</b><span>Flash</span></div>
      <div class="bar-title">${tabNames.find(x=>x[0]===S.tab)[1]}</div>
      <button class="icon-btn" id="btn-reset" title="Làm lại">↺</button>
    </div>`;
    $('#bottombar').innerHTML=tabNames.map(([id,label])=>
      `<button class="nav ${S.tab===id?'active':''}" data-go="${id}"><span class="ic">${({'home':'⌂','reading':'📖','listening':'🎧','writing':'✍️','speaking':'🎤','source':'📄'})[id]}</span><span>${label}</span></button>`).join('');
    $('#bottombar').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.go;save();render();window.scrollTo(0,0);});
    $('#btn-reset').onclick=()=>{
      if(S.tab==='reading'||S.tab==='listening'){
        S.seq=buildDeck(S.sec,S.test).map(q=>qId(q));S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();tick('Đã xáo trộn & làm lại');
      }else if(S.tab==='writing'){S.texts={};save();render();tick('Xóa nháp');}
      else if(S.tab==='speaking'){S.sIdx=0;S.sSub=0;save();render();}
    };
    const sc=$('#screen');
    if(S.tab==='home')sc.innerHTML=homeView();
    else if(S.tab==='reading'||S.tab==='listening')sc.innerHTML=quizView();
    else if(S.tab==='writing')sc.innerHTML=writingView();
    else if(S.tab==='speaking')sc.innerHTML=speakingView();
    else sc.innerHTML=sourceView();
    bindScreen();
  }

  function homeView(){
    const total=D.reading.reduce((a,t)=>a+[1,2,3].reduce((b,p)=>b+((t.parts[String(p)]||[]).reduce((c,x)=>c+(Array.isArray(x.questions)?x.questions.length:1),0)),0),0);
    return `<div class="home">
      <div class="hero"><div class="hero-badge">ĐỀ CƯƠNG B1 · 3RD ED.</div>
        <h1>Học B1 từng câu một</h1>
        <p>Khoanh đáp án → hiện ngay Đúng/Sai + giải thích tiếng Việt ngắn gọn, dễ nhớ. Câu tiếp theo xuất hiện ngẫu nhiên.</p>
      </div>
      <div class="start-grid">
        <button class="start-card primary" data-start="reading"><span class="sc-ic">📖</span><b>Đọc (Reading)</b><small>4 đề · ${total} câu · có giải thích từng câu</small><span class="go">Bắt đầu →</span></button>
        <button class="start-card" data-start="listening"><span class="sc-ic">🎧</span><b>Nghe (Listening)</b><small>4 đề · ảnh Part 1 + đáp án đề in</small><span class="go">Bắt đầu →</span></button>
        <button class="start-card" data-start="writing"><span class="sc-ic">✍️</span><b>Viết (Writing)</b><small>16 đề thư + 14 đề đoạn · đếm từ</small><span class="go">Xem đề →</span></button>
        <button class="start-card" data-start="speaking"><span class="sc-ic">🎤</span><b>Nói (Speaking)</b><small>Part 1–4 · 13 chủ đề + 12 thẻ</small><span class="go">Xem đề →</span></button>
      </div>
      <div class="note"><b>📌 Kiểm chứng nguồn:</b> Toàn bộ câu hỏi, bài đọc, ảnh và đáp án lấy trực tiếp từ <b>ĐỀ CƯƠNG B1 (3rd ed.) (1).pdf</b>. Đề không kèm audio/transcript nên phần Nghe chỉ hiển thị ảnh + câu hỏi + đáp án chính thức, <b>không chế transcript</b>. Lỗi in <code>49. S</code> ở Listening Test 2 được bỏ qua, không đoán. <a href="#" id="open-src">Xem trang PDF gốc →</a></div>
    </div>`;
  }

  function quizView(){
    ensureDeck();
    const qid=S.seq[S.idx], q=findQ(qid);
    if(!q)return `<div class="empty">Không tìm thấy câu. <button class="btn primary" id="redo">Làm lại</button></div>`;
    const ans=S.answers[qid], done=!!S.done[qid], key=qId(q), ex=E[key], extra=X[key];
    const pic=(S.sec==='listening'&&q.part===1)?D.pictures['L'+S.test+'_Q'+q.num]:null;
    const opts=Object.entries(q.options||{});
    const progress=Math.round(S.seen/Math.max(1,S.seq.length)*100);
    return `<div class="quiz">
      <div class="qbar">
        <div class="qbar-row"><span class="chip">${S.sec==='reading'?'📖 Đọc':'🎧 Nghe'} · Đề ${S.test} · Part ${q.part}</span><span class="cnt">${Math.min(S.idx+1,S.seq.length)} / ${S.seq.length}</span></div>
        <div class="pbar"><i style="width:${progress}%"></i></div>
        <div class="qbar-row small"><span>Đã làm <b>${S.seen}</b> · Đúng <b style="color:var(--ok)">${S.right}</b></span>
          <select id="sel-test">${[1,2,3,4].map(n=>`<option value="${n}" ${S.test===n?'selected':''}>Đề ${n}</option>`).join('')}</select></div>
      </div>
      ${q.passage?`<details class="passage" ${q.passage? '':''}><summary>📄 Xem bài đọc (câu ${q.passage.questions?q.passage.questions[0].num:''}${q.passage.questions?'–'+q.passage.questions[q.passage.questions.length-1].num:''})</summary><div class="ptext">${esc(q.passage.text)}</div></details>`:''}
      <div class="card qcard">
        <div class="qnum">Câu ${q.num}</div>
        ${pic?`<div class="pic"><img src="${pic}" alt="Ảnh câu ${q.num}"><small>Ảnh gốc · Listening Test ${S.test}, Q${q.num}</small></div>`:''}
        <div class="prompt">${q.prompt?esc(q.prompt):'<span class="muted">(Điền vào chỗ trống trong bài đọc phía trên)</span>'}</div>
        ${opts.length?optsBlock(q,opts,ans,done):`<div class="warn">⚠️ ${esc(q.sourceNote||'Câu này không có phương án trong đề in.')}</div>`}
        ${done?feedback(q,ex,extra,ans):''}
        ${!done&&opts.length?`<button class="btn primary full" id="btn-check" ${ans?'':'disabled'}>Kiểm tra →</button>`:''}
        ${done?`<button class="btn primary full" id="btn-next">Câu tiếp theo →</button>`:''}
      </div>
      <div class="qfoot"><button class="btn ghost sm" id="btn-src">📄 Trang PDF gốc</button><button class="btn ghost sm" id="btn-shuffle">🔀 Trộn lại</button></div>
    </div>`;
  }

  function optsBlock(q,opts,ans,done){
    return '<div class="opts">'+opts.map(([Lk,txt])=>{
      let cls='';
      if(done){if(Lk===q.answer)cls='right';else if(ans===Lk)cls='wrong';}
      else if(ans===Lk)cls='sel';
      return '<button class="opt '+cls+'" data-pick="'+Lk+'"><span class="lt">'+Lk+'</span><span>'+esc(txt)+'</span></button>';
    }).join('')+'</div>';
  }

  function feedback(q,ex,extra,ans){
    const ok=ans===q.answer;
    const cue=ex&&ex.cue?`<div class="cue">📌 ${esc(ex.cue)}</div>`:'';
    const rule=ex?esc(ex.rule):(S.sec==='listening'?`Đáp án chính thức theo đề cương: <b>${q.answer}</b>. Đề không có audio/transcript nên không trích dẫn lời thoại.`:'Đối chiếu lại bài đọc phía trên.');
    const extraHtml=extra&&!ok?`<div class="vocab">💡 ${esc(extra)}</div>`:'';
    const tag=ex?`<span class="tag">${esc(ex.tag||'Mẹo nhớ')}</span>`:'';
    return `<div class="fb ${ok?'ok':'bad'}">
      <div class="fb-head">${ok?'✅ ĐÚNG!':'❌ SAI'} ${!ok?`<span>→ Đáp án <b>${q.answer}</b></span>`:''}</div>
      <div class="fb-body">${tag}<p>${rule}</p>${cue}${extraHtml}</div>
    </div>`;
  }

  function writingView(){
    const w=C.writing, items=[...w.part1.map((p,i)=>({k:'w1-'+i,part:'Part 1 · Thư ≥60 từ',text:p})),...w.part2.map((p,i)=>({k:'w2-'+i,part:'Part 2 · Đoạn ≥120 từ',text:p}))];
    const item=items[S.wIdx]||items[0];
    const val=S.texts[item.k]||'';
    const wc=val.trim()?val.trim().split(/\s+/).length:0;
    const min=item.k.startsWith('w1')?60:120;
    return `<div class="study">
      <div class="segrow"><button class="seg ${S.wIdx<16?'active':''}" id="wseg1">Part 1 (16)</button><button class="seg ${S.wIdx>=16?'active':''}" id="wseg2">Part 2 (14)</button></div>
      <div class="card">
        <div class="step">Đề ${S.wIdx+1} / ${items.length} · ${item.part}</div>
        <div class="prompt">${esc(item.text)}</div>
        <div class="hint">✍️ Tự viết để luyện. Đề cương không có bài mẫu nên mình không chấm bằng AI; đếm từ để bạn tự kiểm tra.</div>
        <textarea class="ta" id="wta" placeholder="Soạn bài của bạn ở đây...">${esc(val)}</textarea>
        <div class="wcount"><span class="${wc>=min?'good':''}">${wc} / ${min} từ ${wc>=min?'✓ Đạt':''}</span><span>Tự lưu</span></div>
        <div class="btn-row"><button class="btn" id="wprev" ${S.wIdx===0?'disabled':''}>← Trước</button><button class="btn primary" id="wnext">Đề tiếp →</button></div>
      </div>
      <details class="card"><summary>📋 Tiêu chí chấm & Introduction</summary><p>${esc(w.intro.text)}</p><ul>${w.intro.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul><p>${esc(w.intro.vi)}</p></details>
    </div>`;
  }

  function speakingView(){
    const s=C.speaking, groups=s.practicePart2, cards=s.practicePart3, disc=s.practicePart4;
    let body='';
    if(S.sf===0){
      const g=groups[S.sIdx]||groups[0];
      body=`<div class="step">Part 2 · Chủ đề ${S.sIdx+1}/${groups.length}</div><h3>${esc(g.topic)}</h3>
        <div class="qlist">${g.qs.map((q,i)=>`<div class="qline"><b>${i+1}.</b> ${esc(q)}</div>`).join('')}</div>`;
    }else if(S.sf===1){
      const c=cards[S.sIdx]||cards[0];
      body=`<div class="step">Part 3 · Thẻ ${S.sIdx+1}/${cards.length} (1 phút chuẩn bị · 2 phút nói)</div><h3>${esc(c.title)}</h3>
        <div class="qlist">${c.points.map(p=>`<div class="qline">• ${esc(p)}</div>`).join('')}</div>`;
    }else{
      const d=disc[S.sIdx]||disc[0];
      body=`<div class="step">Part 4 · Chủ đề ${S.sIdx+1}/${disc.length}</div><h3>${esc(d.topic)}</h3>
        <div class="qlist">${d.qs.map((q,i)=>`<div class="qline"><b>${i+1}.</b> ${esc(q)}</div>`).join('')}</div>`;
    }
    return `<div class="study">
      <div class="segrow"><button class="seg ${S.sf===0?'active':''}" data-sf="0">Part 2</button><button class="seg ${S.sf===1?'active':''}" data-sf="1">Part 3</button><button class="seg ${S.sf===2?'active':''}" data-sf="2">Part 4</button></div>
      <div class="card">${body}
        <div class="btn-row"><button class="btn" id="sprev" ${S.sIdx===0?'disabled':''}>← Trước</button><button class="btn primary" id="snext">Chủ đề tiếp →</button></div>
      </div>
      <details class="card"><summary>🎤 Part 1 · Greetings & cấu trúc bài nói</summary><ul>${s.practicePart1.map(q=>`<li>${esc(q)}</li>`).join('')}</ul><p>${esc(s.intro.criteria)}</p></details>
      <details class="card"><summary>📄 Speaking Sample Test</summary><p><b>Part 3:</b> ${esc(s.sample.part3.title)}</p><ul>${s.sample.part3.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></details>
    </div>`;
  }

  function sourceView(){
    const pages=D.pdfPages||[], n=S.page||4;
    return `<div class="study"><div class="qbar"><div class="qbar-row"><span class="chip">Trang ${n} / 97 · ảnh PDF gốc</span><div><button class="btn sm" id="sp-">←</button> <button class="btn sm" id="sp+">→</button></div></div>
      <select id="sel-page" style="width:100%;margin-top:8px">${pages.map(f=>{const x=+f.match(/\d+/)[0];return `<option value="${x}" ${x===n?'selected':''}>Trang ${x} · ${x<=35?'Listening':x<=74?'Reading':x<=90?'Writing/Speaking':'Đáp án'}</option>`;}).join('')}</select></div>
      <img class="pdfimg" src="assets/pages/p${String(n).padStart(2,'0')}.png" alt="Trang ${n}"></div>`;
  }

  function bindScreen(){
    $('#screen').querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.start;save();render();window.scrollTo(0,0);});
    const os=$('#open-src');if(os)os.onclick=e=>{e.preventDefault();S.tab='source';S.page=94;save();render();};
    const st=$('#sel-test');if(st)st.onchange=()=>{S.test=+st.value;S.seq=buildDeck(S.sec,S.test).map(q=>qId(q));S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();};
    $('#screen').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
      const qid=S.seq[S.idx];
      if(S.done[qid])return;
      S.answers[qid]=b.dataset.pick;save();render();
    });
    const bc=$('#btn-check');
    if(bc)bc.onclick=()=>{
      const qid=S.seq[S.idx], q=findQ(qid);
      if(!q||!S.answers[qid])return;
      S.done[qid]=true;S.seen++;
      if(q.answer!=null&&S.answers[qid]===q.answer)S.right++;
      save();render();
    };
    const bn=$('#btn-next');
    if(bn)bn.onclick=()=>{
      const qid=S.seq[S.idx];
      if(!S.done[qid])return;
      S.idx=(S.idx+1)%S.seq.length;save();render();window.scrollTo({top:0,behavior:'smooth'});
    };
    const bs=$('#btn-src');if(bs)bs.onclick=()=>{
      const q=findQ(S.seq[S.idx]);
      S.page=S.sec==='listening'?4+(S.test-1)*8+(q.part===1?0:q.part===2?3:5):37+(S.test-1)*10+(q.part===1?0:q.part===2?4:8);
      S.tab='source';save();render();window.scrollTo(0,0);
    };
    const bsh=$('#btn-shuffle');if(bsh)bsh.onclick=()=>{S.seq=shuffle(S.seq);S.idx=0;save();render();tick('Đã trộn câu');};
    const rd=$('#redo');if(rd)rd.onclick=()=>{S.seq=buildDeck(S.sec,S.test).map(q=>qId(q));S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();};

    const wta=$('#wta');
    if(wta)wta.oninput=()=>{
      const k=(S.wIdx<16?'w1-':'w2-')+(S.wIdx<16?S.wIdx:S.wIdx-16);
      S.texts[k]=wta.value;save();
      const wc=wta.value.trim()?wta.value.trim().split(/\s+/).length:0, min=k.startsWith('w1')?60:120;
      const el=$('.wcount span');if(el)el.innerHTML=`${wc} / ${min} từ ${wc>=min?'✓ Đạt':''}`,el.className=wc>=min?'good':'';
    };
    const ws1=$('#wseg1'),ws2=$('#wseg2');
    if(ws1)ws1.onclick=()=>{S.wIdx=0;save();render();};
    if(ws2)ws2.onclick=()=>{S.wIdx=16;save();render();};
    const wp=$('#wprev'),wn=$('#wnext');
    if(wp)wp.onclick=()=>{S.wIdx=Math.max(0,S.wIdx-1);save();render();window.scrollTo(0,0);};
    if(wn)wn.onclick=()=>{S.wIdx=Math.min(29,S.wIdx+1);save();render();window.scrollTo(0,0);};

    $('#screen').querySelectorAll('[data-sf]').forEach(b=>b.onclick=()=>{S.sf=+b.dataset.sf;S.sIdx=0;save();render();});
    const sp=$('#sprev'),sn=$('#snext');
    const max=()=>[C.speaking.practicePart2.length,C.speaking.practicePart3.length,C.speaking.practicePart4.length][S.sf]-1;
    if(sp)sp.onclick=()=>{S.sIdx=Math.max(0,S.sIdx-1);save();render();};
    if(sn)sn.onclick=()=>{S.sIdx=Math.min(max(),S.sIdx+1);save();render();window.scrollTo(0,0);};
    const spm=$('#sp-'),spp=$('#sp+'),selp=$('#sel-page');
    if(spm)spm.onclick=()=>{S.page=Math.max(4,(S.page||4)-1);save();render();};
    if(spp)spp.onclick=()=>{S.page=Math.min(97,(S.page||4)+1);save();render();};
    if(selp)selp.onchange=()=>{S.page=+selp.value;save();render();};
  }

  render();
})();

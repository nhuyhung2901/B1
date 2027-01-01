/* B1 Flash v3 — one random question per screen, instant check on tap, concise Vietnamese explanations */
(function(){
  const D=window.B1_DATA,E=window.B1_EXPLAIN,C=window.B1_CONTENT,X=window.B1_EXTRA||{},T=window.B1_TIPS||{};
  const KEY='b1_flash_v4';
  const def={tab:'home',sec:'reading',test:1,lPart:0,deckKey:'',seq:[],idx:0,answers:{},done:{},right:0,seen:0,
             wIdx:0,sIdx:0,sSub:0,texts:{},sf:0,page:94};
  let S=Object.assign({},def);
  try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
  if(!S.seq||!S.seq.length)S.seq=[];
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
  const $=(s)=>document.querySelector(s);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
  function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1400);}

  function buildDeck(sec,test){
    const t=(sec==='listening'?D.listening:D.reading).find(x=>x.test===test)||(sec==='listening'?D.listening[0]:D.reading[0]);
    const out=[];
    const parts=sec==='listening'?[1,3]:[1,2,3];
    parts.forEach(p=>{
      (t.parts[String(p)]||t.parts[p]||[]).forEach(item=>{
        if(item&&Array.isArray(item.questions))item.questions.forEach(q=>out.push({...q,part:p,passage:item}));
        else if(item&&item.num)out.push({...item,part:p});
      });
    });
    return shuffle(out);
  }
  const qId=(sec,test,q)=>sec[0].toUpperCase()+test+'-'+q.part+'-'+q.num;
  function ensureDeck(){
    const want=S.sec+'-'+S.test;
    if(S.deckKey!==want||!S.seq.length){S.deckKey=want;S.seq=buildDeck(S.sec,S.test).map(q=>qId(S.sec,S.test,q));S.idx=0;}
    if(S.idx>=S.seq.length)S.idx=S.seq.length-1;
  }
  function findQ(id){
    const t=(S.sec==='listening'?D.listening:D.reading).find(x=>x.test===S.test);
    if(!t)return null;
    const num=+id.split('-').pop();
    for(const p of [1,2,3]){
      for(const item of (t.parts[String(p)]||t.parts[p]||[])){
        if(item&&Array.isArray(item.questions)){
          const q=item.questions.find(x=>x.num===num);
          if(q)return {...q,part:p,passage:item};
        }else if(item&&item.num===num)return {...item,part:p};
      }
    }
    return null;
  }

  function render(){
    ensureDeck();
    const tabs=[['home','Trang chủ','⌂'],['reading','Đọc','📖'],['listening','Nghe','🎧'],['writing','Viết','✍️'],['speaking','Nói','🎤'],['source','Đề gốc','📄']];
    $('#appbar').innerHTML=`<div class="bar-top"><div class="logo"><b>B1</b><span>Flash</span></div>
      <div class="bar-title">${tabs.find(x=>x[0]===S.tab)[1]}</div>
      <button class="icon-btn" id="btn-reset" title="Làm lại / xáo trộn">↺</button></div>`;
    $('#bottombar').innerHTML=tabs.map(([id,label,ic])=>
      `<button class="nav ${S.tab===id?'active':''}" data-go="${id}"><span class="ic">${ic}</span><span>${label}</span></button>`).join('');
    $('#bottombar').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.go;if(S.tab==='reading'||S.tab==='listening')S.sec=S.tab;save();render();window.scrollTo(0,0);});
    $('#btn-reset').onclick=()=>{
      if(S.tab==='reading'||S.tab==='listening'){S.seq=buildDeck(S.sec,S.test).map(q=>qId(S.sec,S.test,q));S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();toast('Đã xáo trộn, làm lại');}
      else if(S.tab==='writing'){S.texts={};save();render();toast('Đã xóa nháp');}
      else if(S.tab==='speaking'){S.sIdx=0;save();render();}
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
    return `<div class="home">
      <div class="hero"><div class="hero-badge">ĐỀ CƯƠNG B1 · 3RD ED.</div>
        <h1>Học B1 từng câu một</h1>
        <p>Chạm vào đáp án → <b>hiện ngay Đúng/Sai + giải thích tiếng Việt dễ nhớ</b>. Xong bấm «Câu khác» để sang câu ngẫu nhiên tiếp theo.</p>
      </div>
      <div class="start-grid">
        <button class="start-card primary" data-start="reading"><span class="sc-ic">📖</span><b>Đọc (Reading)</b><small>4 đề · 200 câu · có bài đọc & giải thích đầy đủ</small><span class="go">Làm →</span></button>
        <button class="start-card" data-start="listening"><span class="sc-ic">🎧</span><b>Nghe (Listening)</b><small>Part 1 ảnh (24) + Part 3 câu hỏi (72) · có đáp án</small><span class="go">Làm →</span></button>
        <button class="start-card" data-start="writing"><span class="sc-ic">✍️</span><b>Viết (Writing)</b><small>16 đề thư + 14 đề đoạn · tự viết</small><span class="go">Xem →</span></button>
        <button class="start-card" data-start="speaking"><span class="sc-ic">🎤</span><b>Nói (Speaking)</b><small>Part 1–4 · luyện theo đề</small><span class="go">Xem →</span></button>
      </div>
      <div class="note"><b>📌 Đúng đề cương, không bịa:</b> Câu hỏi, bài đọc, ảnh và đáp án lấy trực tiếp từ <b>ĐỀ CƯƠNG B1 (3rd ed.) (1).pdf</b>. Đề không kèm audio nên <b>Listening Part 2 không được đưa vào bài trắc nghiệm</b> (không có lời thoại để học). <a href="#" id="open-src">Xem trang PDF gốc →</a></div>
    </div>`;
  }

  function quizView(){
    ensureDeck();
    const qid=S.seq[S.idx],q=findQ(qid);
    if(!q)return `<div class="empty">Lỗi tải câu. <button class="btn primary" id="redo">Tải lại</button></div>`;
    const ans=S.answers[qid],done=!!S.done[qid],key=qId(S.sec,S.test,q),ex=E[key],tip=T[key],extra=X[key];
    const pct=Math.round(S.seen/Math.max(1,S.seq.length)*100);
    const segBar=S.sec==='listening'
      ? `<div class="segbars"><button class="segsm ${S.lPart===1?'active':''}" data-lpart="1">🎑 Part 1 · Ảnh</button><button class="segsm ${S.lPart===3?'active':''}" data-lpart="3">💬 Part 3 · Câu hỏi</button></div>`
      : '';
    return `<div class="quiz">
      <div class="qbar">
        <div class="qbar-row"><span class="chip">${S.sec==='reading'?'📖 Đọc':'🎧 Nghe'} · Đề ${S.test} · Part ${q.part}</span><span class="cnt">${S.seen}/${S.seq.length} câu</span></div>
        <div class="pbar"><i style="width:${pct}%"></i></div>
        <div class="qbar-row small"><span>Đúng <b style="color:var(--ok)">${S.right}</b> · Sai <b style="color:var(--bad)">${Math.max(0,S.seen-S.right)}</b></span>
          <select id="sel-test">${[1,2,3,4].map(n=>`<option value="${n}" ${S.test===n?'selected':''}>Đề ${n}</option>`).join('')}</select></div>
        ${segBar}
      </div>
      ${q.passage?passageBlock(q.passage):''}
      <div class="card qcard">
        <div class="qnum">Câu ${q.num} ${done?(ans===q.answer?'<span class="pill ok">✓ Đúng</span>':'<span class="pill bad">✗ Sai</span>'):''}</div>
        ${S.sec==='listening'&&q.part===1?picBlock(S.test,q.num):''}
        <div class="prompt">${S.sec==='listening'&&q.part===1?'<span class="muted">Nhìn ảnh và chọn câu mô tả đúng nhất (đáp án theo đề cương).</span>':(q.prompt?esc(q.prompt):'<span class="muted">(Chọn từ điền vào chỗ trống trong bài đọc phía trên)</span>')}</div>
        ${optsBlock(q,ans,done)}
        ${done?feedback(q,ex,tip,extra,ans):''}
        ${done?`<button class="btn primary full" id="btn-next">Câu khác ngẫu nhiên →</button>`:
          `<div class="tap-hint">👆 Chạm một đáp án để biết ngay đúng / sai</div>`}
      </div>
      <div class="qfoot"><button class="btn ghost sm" id="btn-src">📄 Trang PDF gốc</button><button class="btn ghost sm" id="btn-shuffle">🔀 Trộn lại</button></div>
    </div>`;
  }
  function picBlock(test,num){
    const pic=D.pictures['L'+test+'_Q'+num];
    return pic?`<div class="pic"><img src="${pic}" alt="Ảnh câu ${num}"><small>Ảnh gốc · Listening Test ${test}, Q${num}</small></div>`
      :`<div class="warn">⚠️ Không tìm thấy ảnh cho câu này trong đề cương.</div>`;
  }
  function passageBlock(p){
    const qs=p.questions||[],a=qs.length?qs[0].num:'',b=qs.length?qs[qs.length-1].num:'';
    return `<details class="passage" open><summary>📄 Xem bài đọc (câu ${a}–${b})</summary><div class="ptext">${esc(p.text)}</div></details>`;
  }
  function optsBlock(q,ans,done){
    const list=Object.entries(q.options||{});
    return '<div class="opts">'+list.map(([Lk,txt])=>{
      let cls='';
      if(done){if(Lk===q.answer)cls='right';else if(ans===Lk)cls='wrong';}
      else if(ans===Lk)cls='sel';
      return '<button class="opt '+cls+'" data-pick="'+Lk+'"><span class="lt">'+Lk+'</span><span>'+esc(txt)+'</span></button>';
    }).join('')+'</div>';
  }
  function feedback(q,ex,tip,extra,ans){
    const ok=ans===q.answer;
    let body='';
    if(tip){
      body=`<span class="tag">💡 Mẹo nhớ</span>
        <div class="tip-main">${esc(tip.tip)}</div>
        <p><b>Vì sao chọn ${q.answer}:</b> ${esc(tip.why)}</p>
        <div class="vi">🇻🇳 ${esc(tip.vi)}</div>
        ${tip.cue?`<div class="cue">📌 ${esc(tip.cue)}</div>`:''}
        <div class="trap">⚠️ ${esc(tip.trap)}</div>`;
    }else if(ex){
      body=`<span class="tag">${esc(ex.tag||'Mẹo nhớ')}</span><p>${esc(ex.rule)}</p>${ex.cue?`<div class="cue">📌 ${esc(ex.cue)}</div>`:''}`;
    }else{
      body=`<p>Đáp án chính thức theo đề cương: <b>${q.answer}</b>.</p>
        <div class="warn" style="margin-top:8px">Đề cương chỉ in ảnh/câu hỏi và đáp án, không kèm audio hay lời thoại nên không có giải thích lời nghe. Bạn có thể mở <b>Trang PDF gốc</b> để đối chiếu.</div>`;
    }
    const extraHtml=extra&&!ok?`<div class="vocab">💡 ${esc(extra)}</div>`:'';
    return `<div class="fb ${ok?'ok':'bad'}"><div class="fb-head">${ok?'✅ ĐÚNG!':'❌ SAI'} ${!ok?`<span>→ Đáp án <b>${q.answer}</b></span>`:''}</div>
      <div class="fb-body">${body}${extraHtml}</div></div>`;
  }

  function writingView(){
    const w=C.writing,items=[...w.part1.map((p,i)=>({k:'w1-'+i,part:'Part 1 · Thư ≥60 từ',text:p})),...w.part2.map((p,i)=>({k:'w2-'+i,part:'Part 2 · Đoạn ≥120 từ',text:p}))];
    const item=items[S.wIdx]||items[0],val=S.texts[item.k]||'';
    const wc=val.trim()?val.trim().split(/\s+/).length:0,min=item.k.startsWith('w1')?60:120;
    return `<div class="study"><div class="segrow"><button class="seg ${S.wIdx<16?'active':''}" id="wseg1">Part 1 (16)</button><button class="seg ${S.wIdx>=16?'active':''}" id="wseg2">Part 2 (14)</button></div>
      <div class="card"><div class="step">Đề ${S.wIdx+1} / ${items.length} · ${item.part}</div><div class="prompt">${esc(item.text)}</div>
        <div class="hint">✍️ Đề cương không có bài mẫu nên không chấm điểm bằng AI; bạn tự viết và dùng bộ đếm từ.</div>
        <textarea class="ta" id="wta" placeholder="Soạn bài của bạn ở đây...">${esc(val)}</textarea>
        <div class="wcount"><span class="${wc>=min?'good':''}" id="wc">${wc} / ${min} từ ${wc>=min?'✓ Đạt':''}</span><span>Tự lưu</span></div>
        <div class="btn-row"><button class="btn" id="wprev" ${S.wIdx===0?'disabled':''}>← Trước</button><button class="btn primary" id="wnext">Đề khác →</button></div>
      </div>
      <details class="card"><summary>📋 Hướng dẫn & tiêu chí chấm</summary><p>${esc(w.intro.text)}</p><ul>${w.intro.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul><p>${esc(w.intro.vi)}</p></details>
    </div>`;
  }

  function speakingView(){
    const s=C.speaking,groups=s.practicePart2,cards=s.practicePart3,disc=s.practicePart4;
    let body='';
    if(S.sf===0){const g=groups[S.sIdx]||groups[0];body=`<div class="step">Part 2 · Chủ đề ${S.sIdx+1}/${groups.length}</div><h3>${esc(g.topic)}</h3><div class="qlist">${g.qs.map((q,i)=>`<div class="qline"><b>${i+1}.</b> ${esc(q)}</div>`).join('')}</div>`;}
    else if(S.sf===1){const c=cards[S.sIdx]||cards[0];body=`<div class="step">Part 3 · Thẻ ${S.sIdx+1}/${cards.length} (1 phút chuẩn bị · 2 phút nói)</div><h3>${esc(c.title)}</h3><div class="qlist">${c.points.map(p=>`<div class="qline">• ${esc(p)}</div>`).join('')}</div>`;}
    else{const d=disc[S.sIdx]||disc[0];body=`<div class="step">Part 4 · Chủ đề ${S.sIdx+1}/${disc.length}</div><h3>${esc(d.topic)}</h3><div class="qlist">${d.qs.map((q,i)=>`<div class="qline"><b>${i+1}.</b> ${esc(q)}</div>`).join('')}</div>`;}
    return `<div class="study"><div class="segrow"><button class="seg ${S.sf===0?'active':''}" data-sf="0">Part 2</button><button class="seg ${S.sf===1?'active':''}" data-sf="1">Part 3</button><button class="seg ${S.sf===2?'active':''}" data-sf="2">Part 4</button></div>
      <div class="card">${body}<div class="btn-row"><button class="btn" id="sprev" ${S.sIdx===0?'disabled':''}>← Trước</button><button class="btn primary" id="snext">Chủ đề khác →</button></div></div>
      <details class="card"><summary>🎤 Part 1 · Greetings & tiêu chí chấm</summary><ul>${s.practicePart1.map(q=>`<li>${esc(q)}</li>`).join('')}</ul><p>${esc(s.intro.criteria)}</p></details>
    </div>`;
  }

  function sourceView(){
    const pages=D.pdfPages||[],n=S.page||94;
    return `<div class="study"><div class="qbar"><div class="qbar-row"><span class="chip">Trang ${n} / 97 · ảnh PDF gốc</span><div><button class="btn sm" id="sp-">←</button> <button class="btn sm" id="sp+">→</button></div></div>
      <select id="sel-page" style="width:100%;margin-top:8px">${pages.map(f=>{const x=+f.match(/\d+/)[0];return `<option value="${x}" ${x===n?'selected':''}>Trang ${x} · ${x<=35?'Listening':x<=74?'Reading':x<=90?'Writing/Speaking':'Đáp án'}</option>`;}).join('')}</select></div>
      <img class="pdfimg" src="assets/pages/p${String(n).padStart(2,'0')}.png" alt="Trang ${n}"></div>`;
  }

  function nextRandom(){
    if(S.seq.length<2){S.seq=shuffle(S.seq);S.idx=0;return;}
    let n=Math.floor(Math.random()*(S.seq.length-1));
    if(n>=S.idx)n++;
    S.idx=n;
  }
  function bindScreen(){
    $('#screen').querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.start;if(S.tab==='reading'||S.tab==='listening')S.sec=S.tab;save();render();window.scrollTo(0,0);});
    const os=$('#open-src');if(os)os.onclick=e=>{e.preventDefault();S.tab='source';S.page=94;save();render();};
    const st=$('#sel-test');if(st)st.onchange=()=>{S.test=+st.value;S.seq=buildDeck(S.sec,S.test).map(q=>qId(S.sec,S.test,q));S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();};
    $('#screen').querySelectorAll('[data-lpart]').forEach(b=>b.onclick=()=>{
      S.lPart=+b.dataset.lpart;
      S.seq=buildDeck('listening',S.test).map(q=>qId('listening',S.test,q));
      S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();window.scrollTo(0,0);
    });
    // CRITICAL: tap an option => records answer AND checks immediately (no second button)
    $('#screen').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
      const qid=S.seq[S.idx],q=findQ(qid);
      if(!q||S.done[qid])return;
      S.answers[qid]=b.dataset.pick;
      S.done[qid]=true;S.seen++;
      if(q.answer!=null&&S.answers[qid]===q.answer)S.right++;
      save();render();
    });
    const bn=$('#btn-next');if(bn)bn.onclick=()=>{if(!S.done[S.seq[S.idx]])return;nextRandom();save();render();window.scrollTo({top:0,behavior:'smooth'});};
    const bs=$('#btn-src');if(bs)bs.onclick=()=>{const q=findQ(S.seq[S.idx]);S.page=S.sec==='listening'?4+(S.test-1)*8+(q.part===1?0:q.part===2?3:5):37+(S.test-1)*10+(q.part===1?0:q.part===2?4:8);S.tab='source';save();render();window.scrollTo(0,0);};
    const bsh=$('#btn-shuffle');if(bsh)bsh.onclick=()=>{S.seq=shuffle(S.seq);S.idx=0;save();render();toast('Đã trộn câu');};
    const rd=$('#redo');if(rd)rd.onclick=()=>{S.seq=buildDeck(S.sec,S.test).map(q=>qId(S.sec,S.test,q));S.idx=0;S.answers={};S.done={};S.right=0;S.seen=0;save();render();};

    const wta=$('#wta');
    if(wta)wta.oninput=()=>{
      const k=(S.wIdx<16?'w1-':'w2-')+(S.wIdx<16?S.wIdx:S.wIdx-16);
      S.texts[k]=wta.value;save();
      const wc=wta.value.trim()?wta.value.trim().split(/\s+/).length:0,min=k.startsWith('w1')?60:120;
      const el=$('#wc');if(el){el.textContent=`${wc} / ${min} từ ${wc>=min?'✓ Đạt':''}`;el.className=wc>=min?'good':'';}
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
    if(spm)spm.onclick=()=>{S.page=Math.max(4,(S.page||94)-1);save();render();};
    if(spp)spp.onclick=()=>{S.page=Math.min(97,(S.page||94)+1);save();render();};
    if(selp)selp.onchange=()=>{S.page=+selp.value;save();render();};
  }
  render();
})();

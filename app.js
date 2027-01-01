(function(){
  const D = window.B1_DATA, E = window.B1_EXPLAIN, C = window.B1_CONTENT, X = window.B1_EXTRA || {};
  const state = {
    tab: 'home', section: 'listening', test: 1, part: 1,
    answers: {}, checked: {}, revealed: {}, writingText: {}, page: 4
  };
  try {
    const saved = JSON.parse(localStorage.getItem('b1_state_v1') || '{}');
    Object.assign(state, saved);
  } catch(e){}
  function save(){ try{ localStorage.setItem('b1_state_v1', JSON.stringify(state)); }catch(e){} }

  const $ = (s, el=document) => el.querySelector(s);
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const letters = ['A','B','C','D'];

  function setTab(t){ state.tab = t; save(); render(); window.scrollTo({top:0,behavior:'smooth'}); }
  window.setTab = setTab;

  function testData(sec, test){
    const arr = sec === 'listening' ? D.listening : D.reading;
    return arr.find(t => t.test === test) || arr[0];
  }
  function getQuestions(sec, test, part){
    const t = testData(sec, test);
    if(part === '1'){
      return t.parts['1'] || t.parts[1] || [];
    }
    const list = [];
    const arr = t.parts[String(part)] || t.parts[part] || [];
    arr.forEach(item => {
      if(item && Array.isArray(item.questions)){
        item.questions.forEach(q => list.push({...q, passage: item}));
      } else if(item && item.num){
        list.push(item);
      }
    });
    return list;
  }
  function qid(sec, test, part, num){ return `${sec[0].toUpperCase()}${test}-${part}-${num}`; }
  function getAnswer(key){ return state.answers[key] || null; }
  function isChecked(key){ return !!state.checked[key]; }

  function scoreFor(sec, test, part){
    const qs = getQuestions(sec, test, part);
    let done=0, right=0, wrong=0, valid=0;
    qs.forEach(q=>{
      const k = qid(sec,test,part,q.num);
      const a = getAnswer(k);
      if(a) done++;
      if(q.answer === null || q.answer === undefined) return; // misprint skipped
      valid++;
      if(isChecked(k)){
        if(a === q.answer) right++; else wrong++;
      }
    });
    return {done, right, wrong, total:qs.length, valid};
  }
  function overallScore(sec, test){
    let done=0, right=0, valid=0;
    [1,2,3].forEach(p=>{
      const s = scoreFor(sec,test,p);
      done+=s.done; right+=s.right; valid+=s.valid;
    });
    return {done, right, valid};
  }

  const PART_INFO = {
    listening: {
      1: {name:'Part 1 — Picture Description', dir:'For each question, you will hear four statements about a picture. Select the one statement that best describes what you see in the picture. (Đề cương không kèm audio/statements; bạn khoanh đáp án theo đáp án chính thức để đối chiếu tranh.)'},
      2: {name:'Part 2 — Question & Response', dir:'You will hear a question or statement and three responses (A, B, C), spoken only once. Select the best response. (Không có audio/transcript trong đề cương.)'},
      3: {name:'Part 3 — Short Conversations', dir:'You will hear conversations and answer 3–4 questions each. Select the best answer (A, B, C or D). (Không có audio/transcript trong đề cương.)'}
    },
    reading: {
      1: {name:'Part 1 — Sentence Completion', dir:'A word or phrase is missing in each sentence. Four answer choices are given. Select the best answer to complete the sentence.'},
      2: {name:'Part 2 — Text Completion', dir:'Read the texts. A word, phrase or sentence is missing in parts of each text. Select the best answer to complete the text.'},
      3: {name:'Part 3 — Reading Comprehension', dir:'Read a selection of texts. Each text is followed by several questions. Select the best answer for each question.'}
    }
  };

  function render(){
    const tabs = [
      ['home','🏠 Trang chủ'],['listening','🎧 Nghe'],['reading','📖 Đọc'],['writing','✍️ Viết'],['speaking','🗣️ Nói'],['source','📄 Trang đề gốc']
    ];
    $('#tabs').innerHTML = tabs.map(([id,label])=>
      `<button class="tab ${state.tab===id?'active':''}" onclick="setTab('${id}')">${label}</button>`).join('');
    const root = $('#root');
    if(state.tab==='home') root.innerHTML = viewHome();
    else if(state.tab==='listening'||state.tab==='reading') root.innerHTML = viewQuiz(state.tab);
    else if(state.tab==='writing') root.innerHTML = viewWriting();
    else if(state.tab==='speaking') root.innerHTML = viewSpeaking();
    else root.innerHTML = viewSource();
  }

  function viewHome(){
    const lc = D.listening.reduce((a,t)=>a+[1,2,3].reduce((b,p)=>b+getQuestions('listening',t.test,p).length,0),0);
    const rc = D.reading.reduce((a,t)=>a+[1,2,3].reduce((b,p)=>b+getQuestions('reading',t.test,p).length,0),0);
    return `
      <div class="hero">
        <h1>Ôn thi Trắc nghiệm B1 — Đề cương B1 (3rd ed.)</h1>
        <p>Website ôn tập bám sát 100% nội dung và đáp án chính thức trong file <b>ĐỀ CƯƠNG B1 (3rd ed.) (1).pdf</b>. Chỉ khoanh đáp án → báo Đúng / Sai kèm giải thích ngữ pháp, từ vựng hoặc suy luận có trích dẫn từ đề.</p>
        <div class="pillrow">
          <span class="pill">🎧 Nghe: 4 đề · ${lc} câu</span>
          <span class="pill">📖 Đọc: 4 đề · ${rc} câu</span>
          <span class="pill">✍️ Viết: 1 mẫu + 16 thư + 14 đoạn</span>
          <span class="pill">🗣️ Nói: 4 phần · đầy đủ đề practice</span>
          <span class="pill">Miễn phí · GitHub Pages</span>
        </div>
      </div>
      <div class="notice">
        <strong>⚠️ Kiểm chứng nguồn — đọc kỹ trước khi luyện</strong>
        <p><b>1. Phần Nghe không có file audio hay transcript</b> trong đề cương PDF (đã kiểm tra toàn bộ 97 trang: không có link/annotation âm thanh; Part 1 chỉ có ảnh tranh, Part 2/3 chỉ in câu hỏi). Vì yêu cầu <b>không bịa, không AI</b>, website <b>không tạo transcript hay audio giả</b>: bạn khoanh phương án theo đáp án chính thức để đối chiếu với câu hỏi/ảnh có trong đề. Nếu sau này bạn cung cấp audio hoặc transcript gốc, mình sẽ bổ sung để nghe thật.</p>
        <p><b>2. Lỗi in trong đề gốc:</b> Listening Practice Test 2, đáp án in <code>49. S</code> (không có phương án S, đề chỉ có câu 32–48) → câu này được đánh dấu bỏ qua, không đoán đáp án. Reading Practice Test 4 Part 3 cũng in nhầm tiêu đề <code>Questions 47-48</code> cho nhóm câu 49–50 và Read Test 3/4 in nhầm số <code>50.</code> cho câu 1; đã hiệu đính đúng theo nội dung đề + bảng đáp án.</p>
        <p><b>3. Phần Viết & Nói</b> không có đáp án mẫu trong đề cương → website hiển thị nguyên văn đề, bộ đếm từ và checklist tiêu chí chấm có trong tài liệu; <b>không tự chấm điểm bằng AI</b>.</p>
      </div>
      <div class="grid2">
        <div class="card">
          <h2>📖 Đọc (Reading) — khuyến nghị bắt đầu</h2>
          <p>4 Practice Tests × 50 câu = 200 câu, có đầy đủ bài đọc + <b>giải thích chi tiết từng câu</b> bám sát ngữ pháp/từ vựng trong đề.</p>
          <button class="btn primary" onclick="setTab('reading')">Vào luyện Đọc →</button>
        </div>
        <div class="card">
          <h2>🎧 Nghe (Listening)</h2>
          <p>4 Practice Tests × 49 câu (đề 2 có 48 câu + 1 lỗi in). Có ảnh Part 1 nguyên bản, toàn bộ câu hỏi Part 3 và đáp án chính thức để đối chiếu.</p>
          <button class="btn primary" onclick="setTab('listening')">Vào luyện Nghe →</button>
        </div>
        <div class="card">
          <h2>✍️ Viết (Writing)</h2>
          <p>Introduction + Sample Test + 16 đề thư (Part 1, ≥60 từ) + 14 đề đoạn văn (Part 2, ≥120 từ), kèm ô soạn nháp và đếm từ.</p>
          <button class="btn" onclick="setTab('writing')">Xem đề Viết →</button>
        </div>
        <div class="card">
          <h2>🗣️ Nói (Speaking)</h2>
          <p>Introduction + Sample Test + toàn bộ Part 1/2/3/4 practice (13 chủ đề Social Interaction, 12 thẻ Long turn, 12 nhóm Further discussion).</p>
          <button class="btn" onclick="setTab('speaking')">Xem đề Nói →</button>
        </div>
      </div>
      <div class="card">
        <h2>Cách dùng</h2>
        <p style="margin:0">Chọn <b>Đề → Part</b>, bấm vào đáp án <b>A/B/C/D</b> để khoanh, sau đó bấm <b>Kiểm tra câu này</b> (hoặc <b>Kiểm tra cả Part</b>) → hiện <span style="color:var(--ok);font-weight:700">ĐÚNG</span> / <span style="color:var(--bad);font-weight:700">SAI</span>, đáp án đúng và giải thích kèm trích dẫn từ đề. Tiến độ được lưu tự động trên trình duyệt này. Có nút <b>Xem trang PDF gốc</b> để kiểm chứng đối chiếu.</p>
      </div>`;
  }

  function viewQuiz(sec){
    const label = sec==='listening'?'Listening':'Reading';
    const qs = getQuestions(sec, state.test, state.part);
    const sc = scoreFor(sec, state.test, state.part);
    const ov = overallScore(sec, state.test);
    const info = PART_INFO[sec][state.part];
    const pdfPage = sec==='listening' ? 4 + (state.test-1)*8 + (state.part===1?0:state.part===2?3:5)
                                      : 37 + (state.test-1)*10 + (state.part===1?0:state.part===2?4:8);
    return `
      <div class="controls">
        <div class="select-wrap"><label>Phiên bản</label>
          <select onchange="state.section='${sec}';state.test=+this.value;state.answers={};state.checked={};state.revealed={};save();render()">
            ${[1,2,3,4].map(n=>`<option value="${n}" ${state.test===n?'selected':''}>${label} Practice Test ${n}</option>`).join('')}
          </select>
        </div>
        <div class="select-wrap"><label>Part</label>
          <select onchange="state.part=+this.value;save();render()">
            ${[1,2,3].map(n=>`<option value="${n}" ${state.part===n?'selected':''}>Part ${n} — ${PART_INFO[sec][n].name.split('—')[1].trim()}</option>`).join('')}
          </select>
        </div>
        <button class="btn primary" onclick="checkPart('${sec}',${state.test},${state.part})">✓ Kiểm tra cả Part</button>
        <button class="btn" onclick="resetPart('${sec}',${state.test},${state.part})">↺ Làm lại Part</button>
        <button class="btn ghost" onclick="showPdfPage(${pdfPage})">📄 Trang đề gốc (p.${pdfPage})</button>
        <div class="progress-box"><span>Đã khoanh ${sc.done}/${sc.total} · Đúng ${sc.right}</span>
          <div class="bar"><i style="width:${sc.total?sc.done/sc.total*100:0}%"></i></div>
        </div>
      </div>
      <div class="directions"><strong>${info.name}</strong><br>${esc(info.dir)}</div>
      ${partSummary(sec,state.test,state.part)}
      <div class="qnav">${qs.map(q=>{
        const k=qid(sec,state.test,state.part,q.num), a=getAnswer(k), ck=isChecked(k);
        let cls = a?'picked':'';
        if(ck && q.answer!=null) cls = a===q.answer?'correct':'wrong';
        return `<button class="qbtn ${cls}" onclick="document.getElementById('q-${k}').scrollIntoView({behavior:'smooth',block:'center'})">${q.num}</button>`;
      }).join('')}</div>
      ${renderQuestions(sec,state.test,state.part,qs)}
      <div class="card" style="text-align:center">
        <p style="margin:0 0 10px">Tổng đề ${state.test}: đã khoanh <b>${ov.done}</b> câu · đúng <b>${ov.right}</b> / ${ov.valid} câu có đáp án</p>
        <button class="btn primary" onclick="checkPart('${sec}',${state.test},${state.part})">✓ Kiểm tra lại Part này</button>
      </div>`;
  }

  function partSummary(sec,test,part){
    const sc = scoreFor(sec,test,part);
    if(!sc.right && !sc.wrong) return '';
    const pct = sc.valid ? Math.round(sc.right/sc.valid*100) : 0;
    return `<div class="summary"><h2>Kết quả Part ${part}</h2>
      <div class="scoreline">✅ ${sc.right} đúng &nbsp; ❌ ${sc.wrong} sai &nbsp; · &nbsp; ${pct}%</div>
      <div class="metalist"><span>Đã làm: ${sc.done}/${sc.total}</span><span>Câu có đáp án: ${sc.valid}</span></div>
      ${sc.wrong?`<p style="margin:8px 0 0;font-size:.9rem;color:var(--muted)">Xem lại các câu bôi <span style="color:var(--bad);font-weight:800">đỏ</span> bên dưới và đọc phần giải thích để nhớ lâu.</p>`:''}
    </div>`;
  }

  function renderQuestions(sec,test,part,qs){
    let html='', lastPassage=null;
    qs.forEach(q=>{
      const k = qid(sec,test,part,q.num);
      if(q.passage && q.passage !== lastPassage){
        lastPassage = q.passage;
        html += `<div class="passage" id="pass-${sec}-${test}-${part}-${q.passage.questions[0].num}">
          <div class="ptitle">${esc(q.passage.title)} · Câu ${q.passage.questions[0].num}–${q.passage.questions[q.passage.questions.length-1].num}</div>
          <div class="ptext">${esc(q.passage.text)}</div>
          <div class="src-link">Nguồn: Đề cương B1 (3rd ed.), ${sec==='reading'?'Reading':'Listening'} Practice Test ${test}, Part ${part}.</div>
        </div>`;
      }
      const key = `${sec[0].toUpperCase()}${test}-${part}-${q.num}`;
      const ex = E[key];
      const pic = (sec==='listening' && part===1) ? D.pictures[`L${test}_Q${q.num}`] : null;
      html += questionCard(q,k,sec,test,part,pic,ex);
    });
    return html;
  }

  function questionCard(q,k,sec,test,part,pic,ex){
    const a = getAnswer(k), ck = isChecked(k);
    let optsHtml = '';
    const entries = Object.entries(q.options || {});
    if(entries.length){
      optsHtml = `<div class="opts">${entries.map(([L,txt])=>{
        let cls = a===L?'selected':'';
        if(ck && q.answer!=null){
          if(L===q.answer) cls='correct';
          else if(a===L) cls='wrong';
        }
        return `<button class="opt ${cls}" onclick="pick('${k}','${L}')"><span class="letter">${L}</span><span class="opt-text">${esc(txt)}</span></button>`;
      }).join('')}</div>`;
    } else {
      optsHtml = `<div class="feedback warn"><div class="verdict">⚠️ Câu không có phương án trong đề in</div>${esc(q.sourceNote||'')}</div>`;
    }
    let fb = '';
    if(ck){
      if(q.answer == null){
        fb = `<div class="feedback warn"><div class="verdict">⚠️ Bỏ qua — lỗi in trong đề cương gốc</div><div>${esc(q.sourceNote||'')}</div></div>`;
      } else if(a === q.answer){
        fb = feedbackHtml(true, q, ex, sec, test, part);
      } else {
        fb = feedbackHtml(false, q, ex, sec, test, part);
      }
    }
    return `<div class="qcard" id="q-${k}">
      <div class="qhead"><span class="qnum">Câu ${q.num}</span>
        <span class="qtag">${sec==='listening'?'Nghe':'Đọc'} · Test ${test} · Part ${part}</span></div>
      ${pic?`<div class="picbox"><img src="${pic}" alt="Listening Practice Test ${test} Question ${q.num}"><div class="cap">Ảnh nguyên bản từ đề cương · Listening Practice Test ${test}, Question ${q.num}</div></div>`:''}
      <p class="qprompt">${q.prompt ? esc(q.prompt) : '(Điền vào chỗ trống trong bài đọc phía trên)'}</p>
      ${optsHtml}
      ${fb}
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        ${entries.length?`<button class="btn sm primary" onclick="checkOne('${k}')">Kiểm tra câu này</button>`:''}
        ${ck?`<button class="btn sm" onclick="uncheck('${k}')">Ẩn kết quả</button>`:''}
        ${ex?`<button class="btn sm ghost" onclick="reveal('${k}')">Xem giải thích</button>`:''}
      </div>
    </div>`;
  }

  function feedbackHtml(ok,q,ex,sec,test,part){
    const verdict = ok ? '✅ ĐÚNG rồi! Rất tốt.' : `❌ SAI — Đáp án đúng là <b>${q.answer}</b>: ${esc((q.options||{})[q.answer]||'')}`;
    let body = '';
    if(ex){
      body = `<div class="explain"><span class="tag">${esc(ex.tag||'Giải thích')}</span><br><b>Giải thích:</b> ${esc(ex.rule)}
        ${ex.cue?`<br><span class="cue">Trích đề: ${esc(ex.cue)}</span>`:''}
        ${ex.vi?`<br>${esc(ex.vi)}`:''}
        ${X[key]?`<br><b>Nghĩa các phương án:</b> ${esc(X[key])}`:''}</div>`;
    } else if(sec==='listening'){
      body = `<div class="explain"><b>Giải thích theo nguồn:</b> Đề cương chỉ cung cấp câu hỏi và bảng đáp án chính thức (không kèm audio/transcript), nên không thể trích dẫn lời thoại để giải thích. Đáp án <b>${q.answer}</b> được lấy nguyên từ trang đáp án của PDF. Bạn có thể bấm <b>Trang đề gốc</b> để đối chiếu${part===1?' với ảnh tranh':''}.</div>`;
    } else {
      body = `<div class="explain">Xem lại bài đọc phía trên và đối chiếu với đáp án chính thức <b>${q.answer}</b>.</div>`;
    }
    const srcPage = sec==='listening' ? 94 + Math.floor((test-1)/2) : 96 + Math.floor((test-1)/2);
    return `<div class="feedback ${ok?'ok':'bad'}"><div class="verdict">${verdict}</div>${body}
      <div class="src-link">Kiểm chứng: <a href="#" onclick="showPdfPage(${srcPage});return false">Bảng đáp án chính thức (trang ${srcPage})</a></div>
    </div>`;
  }

  window.pick = function(k,L){
    if(state.checked[k]) delete state.checked[k];
    state.answers[k] = L; save(); render();
  };
  window.checkOne = function(k){ state.checked[k]=true; save(); render(); };
  window.uncheck = function(k){ delete state.checked[k]; save(); render(); };
  window.reveal = function(k){
    state.revealed[k]=true; state.checked[k]=true; save(); render();
    setTimeout(()=>{const el=document.getElementById('q-'+k); if(el) el.scrollIntoView({behavior:'smooth',block:'center'});},30);
  };
  window.checkPart = function(sec,test,part){
    getQuestions(sec,test,part).forEach(q=>{
      const k=qid(sec,test,part,q.num);
      if(getAnswer(k)) state.checked[k]=true;
    });
    save(); render(); window.scrollTo({top:0,behavior:'smooth'});
  };
  window.resetPart = function(sec,test,part){
    getQuestions(sec,test,part).forEach(q=>{
      const k=qid(sec,test,part,q.num);
      delete state.answers[k]; delete state.checked[k]; delete state.revealed[k];
    });
    save(); render();
  };
  window.showPdfPage = function(p){
    state.page = Math.max(1,Math.min(97,p)); state.tab='source'; save(); render();
    window.scrollTo({top:0,behavior:'smooth'});
  };

  // ---------- WRITING ----------
  function viewWriting(){
    const w = C.writing;
    const t1 = w.part1.map((prompt,i)=>`
      <div class="card" style="margin-bottom:12px">
        <h3>Part 1 — Đề ${i+1} <span class="qtag">≥60 từ · 15 phút · không dùng tên Việt</span></h3>
        <div class="directions">${esc(w.part1Instruction).replace('[Đoạn thư]','<br><b>'+esc(prompt)+'</b><br>')}</div>
        <textarea class="write-box" id="w1-${i}" placeholder="Soạn email của bạn tại đây (chỉ lưu trên máy bạn, không chấm bằng AI)..." oninput="saveWriting('w1',${i},this.value)">${esc(state.writingText['w1-'+i]||'')}</textarea>
        <div class="wordcount"><span>Số từ: <b id="wc-w1-${i}">${wordCount(state.writingText['w1-'+i]||'')}</b> / tối thiểu 60</span><span>Tự lưu nháp</span></div>
      </div>`).join('');
    const t2 = w.part2.map((prompt,i)=>`
      <div class="topic-item" style="display:block">
        <div class="topic-toggle" onclick="document.getElementById('w2-${i}').classList.toggle('hidden')"><span class="n">${i+1}.</span>${esc(prompt.replace('Write a paragraph about ',''))} <span style="float:right;color:var(--brand);font-size:.8rem">▾ Soạn nháp</span></div>
        <textarea class="write-box hidden" id="w2-${i}" placeholder="Soạn đoạn văn của bạn tại đây..." oninput="saveWriting('w2',${i},this.value)">${esc(state.writingText['w2-'+i]||'')}</textarea>
        <div class="wordcount"><span>Số từ: <b id="wc-w2-${i}">${wordCount(state.writingText['w2-'+i]||'')}</b> / tối thiểu 120</span></div>
      </div>`).join('');
    return `
      <div class="card">
        <h2>✍️ ${esc(w.intro.title)}</h2>
        <p>${esc(w.intro.text)}</p>
        <ul>${w.intro.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
        <p style="color:var(--muted)"><b>Tiếng Việt:</b> ${esc(w.intro.vi)}</p>
      </div>
      <div class="notice"><strong>Kiểm chứng nguồn</strong><p>Toàn bộ đề Viết dưới đây được sao nguyên văn từ đề cương trang 76–80. Đề cương <b>không có bài mẫu hay đáp án</b>, nên website không tự bịa bài mẫu và không dùng AI chấm điểm. Bạn tự đối chiếu theo 4 tiêu chí có trong tài liệu.</p></div>
      <h2 style="margin:22px 0 10px">Writing Sample Test</h2>
      ${w.sample.map(s=>`<div class="card"><h3>${esc(s.title)}</h3><p style="white-space:pre-wrap;margin:0">${esc(s.text)}</p></div>`).join('')}
      <h2 style="margin:22px 0 10px">PRACTICE — PART 1: Letter writing (16 đề)</h2>
      ${t1}
      <h2 style="margin:22px 0 10px">PRACTICE — PART 2: Paragraph writing (14 đề)</h2>
      <div class="directions">${esc(w.part2Instruction)}</div>
      <div class="topic-list">${t2}</div>`;
  }
  function wordCount(s){ return (s||'').trim() ? (s.trim().match(/\S+/g)||[]).length : 0; }
  window.saveWriting = function(prefix,i,val){
    state.writingText[prefix+'-'+i]=val; save();
    const el = document.getElementById('wc-'+prefix+'-'+i);
    if(el) el.textContent = wordCount(val);
  };

  // ---------- SPEAKING ----------
  function viewSpeaking(){
    const s = C.speaking;
    const list = arr => arr.map(q=>`<li>${esc(q)}</li>`).join('');
    const groups = (arr,label)=>arr.map((g,idx)=>`
      <div class="speaking-card"><h4>${label ? label+' '+g.topic : 'Thẻ '+(idx+1)}</h4>
        <ul>${g.qs?g.qs.map(q=>`<li>${esc(q)}</li>`).join(''):g.points.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>
      </div>`).join('');
    return `
      <div class="card"><h2>🗣️ ${esc(s.intro.title)}</h2><p>${esc(s.intro.text)}</p>
        <ul>${s.intro.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
        <p style="background:#f8faff;border-radius:9px;padding:10px 14px">${esc(s.intro.criteria)}</p></div>
      <div class="notice"><strong>Kiểm chứng nguồn</strong><p>Đề Nói sao nguyên văn từ đề cương trang 82–90. Đề cương không kèm audio/bài mẫu, nên không có đáp án đúng–sai cho phần này; bạn luyện theo câu hỏi và tiêu chí chấm nêu trên.</p></div>
      <h2 style="margin:22px 0 10px">Speaking Sample Test (trang 83)</h2>
      <div class="speaking-card"><h4>PART 1. Greetings</h4><ul>${list(s.sample.part1)}</ul></div>
      ${Object.entries(s.sample.part2).map(([topic,qs])=>`<div class="speaking-card"><h4>PART 2. Social interaction — ${esc(topic)}</h4><ul>${list(qs)}</ul></div>`).join('')}
      <div class="speaking-card"><h4>PART 3. Long turn — ${esc(s.sample.part3.title)}</h4><ul>${s.sample.part3.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="speaking-card"><h4>PART 4. Further discussion</h4><ul>${list(s.sample.part4)}</ul></div>
      <h2 style="margin:26px 0 10px">PRACTICE (trang 84–90)</h2>
      <h3>Part 1. Greetings</h3>
      <div class="speaking-card"><ul>${list(s.practicePart1)}</ul></div>
      <h3>Part 2. Social interaction — 13 chủ đề × 6 câu</h3>
      ${groups(s.practicePart2,'Chủ đề')}
      <h3>Part 3. Long turn — 12 thẻ nói (1 phút chuẩn bị · tối đa 2 phút)</h3>
      ${groups(s.practicePart3,'')}
      <h3>Part 4. Further discussion — 12 nhóm × 3 câu</h3>
      ${groups(s.practicePart4,'Chủ đề')}`;
  }

  // ---------- SOURCE PDF VIEWER ----------
  function viewSource(){
    const pages = D.pdfPages || [];
    const opts = pages.map(f=>{
      const n = +f.match(/\d+/)[0];
      const label = n<=35 ? `p.${n} · Listening` : n<=74 ? `p.${n} · Reading` : n<=90 ? `p.${n} · Writing/Speaking` : `p.${n} · Answer key`;
      return `<option value="${n}" ${state.page===n?'selected':''}>${label}</option>`;
    }).join('');
    return `<div class="controls">
      <div class="select-wrap"><label>Xem trangPDF gốc</label><select onchange="state.page=+this.value;save();render()">${opts}</select></div>
      <button class="btn" onclick="state.page=Math.max(4,state.page-1);save();render()">← Trang trước</button>
      <button class="btn" onclick="state.page=Math.min(97,state.page+1);save();render()">Trang sau →</button>
      <a class="btn ghost" href="https://github.com/nhuyhung2901/B1" target="_blank" rel="noopener">Repo GitHub ↗</a>
    </div>
    <div class="card" style="text-align:center">
      <p style="margin:0 0 12px;color:var(--muted);font-size:.9rem">Ảnh render trực tiếp từ <b>ĐỀ CƯƠNG B1 (3rd ed.) (1).pdf</b> để bạn tự kiểm chứng từng câu hỏi, bài đọc và đáp án.</p>
      <img class="pdf-viewer" src="assets/pages/p${String(state.page).padStart(2,'0')}.png" alt="Trang ${state.page} của đề cương B1">
    </div>`;
  }

  render();
})();

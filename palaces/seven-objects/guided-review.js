(() => {
const film = {
  "frames": 1759,
  "chapters": [
    {
      "number": 0,
      "title": "🐺👧 Remember seven words",
      "place": "The Wolf & the Girl",
      "line": "Help the little girl escape the wolf. Remember seven words, in order.",
      "start": 0,
      "scene": null
    },
    {
      "number": 1,
      "title": "🧭 Compass",
      "place": "Entrance · Walnut console",
      "line": "Which way out? The compass on the hall table points the way.",
      "start": 137,
      "scene": 248
    },
    {
      "number": 2,
      "title": "🏮 Lantern",
      "place": "Fireplace · Stone hearth",
      "line": "The needle points into darkness. She needs the lantern by the fire.",
      "start": 344,
      "scene": 471
    },
    {
      "number": 3,
      "title": "🔭 Telescope",
      "place": "North window · Tripod",
      "line": "In its light, she spots a telescope. Can she see a way out?",
      "start": 567,
      "scene": 683
    },
    {
      "number": 4,
      "title": "⏳ Hourglass",
      "place": "Dining room · Oak table",
      "line": "Through the lens, an hourglass. The last grains are falling.",
      "start": 779,
      "scene": 898
    },
    {
      "number": 5,
      "title": "🫖 Teapot",
      "place": "Kitchen · Marble island",
      "line": "She needs a breath. The teapot gives her a moment to think.",
      "start": 994,
      "scene": 1109
    },
    {
      "number": 6,
      "title": "🎻 Violin",
      "place": "Reading alcove · Bookshelf",
      "line": "Now she has an idea. Could the violin tickle the wolf?",
      "start": 1205,
      "scene": 1318
    },
    {
      "number": 7,
      "title": "🔑 Key",
      "place": "Study · Writing desk",
      "line": "One note makes him twitch. The music is her key to freedom.",
      "start": 1414,
      "scene": 1532
    },
    {
      "number": 8,
      "title": "🧠 Can you recall all seven?",
      "place": "Your turn",
      "line": "She’s free! Can you name all seven words in order?",
      "start": 1628,
      "scene": null
    }
  ]
};
const girl = [
  '', 'A wolf at my heels! The compass! I grab it.',
  'Darkness. A lantern by my boot. I lift it.',
  'A telescope! A way out? I look closer.',
  'I race to the hourglass. Almost empty.',
  'I smile and pour from the teapot. One sip.',
  'A violin! If I must go…',
  'My violin becomes a key! It tickles him!', ''
];
const $ = id => document.getElementById(id);
const player = $('player'), chapters = film.chapters;
const key = 'seven-objects-guided-review-9f31643';
const fields = ['narration','label','word','caption','notes','decision'];
const labels = ['Male narration','Number and location','Title','On-screen explanation'];
const base = chapters.map((c,i)=>({
  narration:c.line, label:(c.scene ? '0'+i+' / 07  ·  ' : '')+c.place,
  word:c.title, caption:c.line, notes:'', decision:'In review'
}));
const name = i => i===0 ? 'Opening' : i===8 ? 'Closing' : i+'. '+chapters[i].title;
const start = i => (chapters[i]?.start ?? film.frames)/24;
function stamp(t){
  const n = Math.floor(t*100+.00001);
  return String(Math.floor(n/6000)).padStart(2,'0')+':'+(n%6000/100).toFixed(2).padStart(5,'0');
}
const range = i => stamp(start(i))+' – '+stamp(start(i+1));
function context(i){
  if(!i) return 'First cue → “'+girl[1]+'”';
  const before = girl[i-1] ? 'She just said “'+girl[i-1]+'”' : 'The opening asks for seven words in order.';
  return before+'\n'+(girl[i] ? 'After the narrator, she says “'+girl[i]+'”' : 'Does the closing question give her escape a clear ending?');
}
let saved = {};
try {saved=JSON.parse(localStorage.getItem(key))||{};} catch { $('saved').textContent='Storage unavailable. Download a copy.'; }
const drafts=base.map((row,i)=>({...row,...saved.drafts?.[i]}));
$('overall').value=saved.overall||'';
let active=0, segment=null;
const buttons=chapters.map((c,i)=>{
  const button=document.createElement('button');
  const icon=document.createElement('i'), time=document.createElement('small');
  time.textContent=stamp(start(i));
  button.append(icon,name(i),time);
  button.onclick=()=>go(i);
  $('rail').append(button);
  return button;
});
function refresh(){
  const d=drafts[active];
  ['label','word','caption'].forEach((f,i)=>$('card').children[i].textContent=d[f]);
  buttons.forEach((button,i)=>{
    const row=drafts[i], mark=button.firstChild;
    mark.dataset.state=row.decision;
    mark.textContent=row.decision==='Approved'?'✓':row.decision==='Needs edit'?'!':fields.some(f=>row[f]!==base[i][f])?'●':'';
    button.setAttribute('aria-label',name(i)+' · '+row.decision);
    if(i===active) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  });
  $('progress').textContent=drafts.filter(d=>d.decision==='Approved').length+' / 9 approved';
}
function save(){
  try {
    localStorage.setItem(key,JSON.stringify({drafts,comments,overall:$('overall').value}));
    $('saved').textContent='Saved in this browser';
  } catch { $('saved').textContent='Unable to save. Download your feedback.'; }
  refresh();
  if(!$('export').hidden) collect(false);
}
function select(i){
  active=i;
  fields.forEach(f=>$(f).value=drafts[i][f]);
  $('range').textContent=range(i);
  $('title').textContent=name(i);
  $('context').textContent=context(i);
  $('before').textContent=labels.map((title,j)=>title+' — '+base[i][fields[j]]).join('\n');
  $('prev').disabled=i===0;
  $('next').disabled=i===8;
  $('handoff').disabled=!i;
  refresh();
}
function cancel(){
  segment=null;
  $('playInfo').textContent='';
}
function go(i){
  cancel();pauseQuietly();select(i);
  player.currentTime=start(i)+0.4;
}
function play(lead){
  const i=active;
  const from=lead ? (chapters[i-1].scene??chapters[i-1].start)/24 : start(i);
  segment={from,end:start(i+1)};
  $('playInfo').textContent=(lead?'Including the previous cue · ':'Chapter · ')+stamp(from)+' – '+stamp(segment.end);
  player.currentTime=from;
  resumePlayback();
}
async function resumePlayback(){
  try{await player.play();}
  catch(error){
    if(error.name==='AbortError')return;
    cancel();
    $('playInfo').textContent='Press play to start the film.';
  }
}
function follow(){
  const t=player.currentTime;
  $('clock').textContent=stamp(t)+' / '+stamp(start(9));
  if(segment){
    if(t>=segment.end-.008){
      const end=segment.end;
      cancel();player.pause();player.currentTime=end-1/24;
    }
    return;
  }
  const i=chapterAt(t);
  if(i>=0 && i!==active)select(i);
}
player.ontimeupdate=follow;
player.onseeking=()=>{
  if(segment && (player.currentTime<segment.from-.01 || player.currentTime>segment.end+.01))cancel();
};
player.onplay=()=>{
  const monitor=()=>{if(!player.paused){follow();requestAnimationFrame(monitor);}};
  monitor();
};
$('replay').onclick=()=>play(false);
$('handoff').onclick=()=>play(true);
$('prev').onclick=()=>go(active-1);
$('next').onclick=()=>go(active+1);
function step(seconds){
  cancel();player.pause();
  player.currentTime=Math.max(0,Math.min(start(9)-1/24,player.currentTime+seconds));
  follow();
}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)/24));
document.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.target.closest('textarea,input,select,button,summary,video,[contenteditable]'))return;
  const k=event.key.toLowerCase();
  if(k==='k'||k===' '){event.preventDefault();if(player.paused)resumePlayback();else player.pause();}
  if(['j','l',',','.'].includes(k))step({j:-5,l:5,',':-1/24,'.':1/24}[k]);
});
for(const f of fields){
  const control=$(f);
  control.onfocus=pauseQuietly;
  control.oninput=()=>{
    const d=drafts[active];
    d[f]=control.value;
    if(f!=='decision' && d.decision==='Approved') $('decision').value=d.decision='In review';
    save();
  };
}
$('overall').oninput=save;
$('sync').onclick=()=>{pauseQuietly();$('caption').value=$('narration').value;$('caption').oninput();};
$('stamp').onclick=()=>{
  const box=$('notes');
  box.focus();
  box.setRangeText('['+stamp(player.currentTime)+'] ',box.selectionStart,box.selectionEnd,'end');
  box.oninput();
};
// A draft is already a saved comment. Keep its timestamp fixed while typing.
const comments = Array.isArray(saved.comments) ? saved.comments : [];
const box=$('comment');
let current=null, quietPause=false;
const chapterAt=t=>Math.max(0,chapters.findLastIndex(c=>c.start<=t*24+.001));
const ordered=()=>comments.slice().sort((a,b)=>a.time-b.time);
const commentLabel=t=>stamp(t)+' · '+name(chapterAt(t));
const commentText=()=>ordered().map(c=>'['+stamp(c.time)+'] '+name(chapterAt(c.time))+' — '+c.text).join('\n\n');
function showTime(){
  $('commentTime').textContent=player.paused ? commentLabel(current?.time ?? player.currentTime) : 'Pause to timestamp';
}
function finishComment(){
  current=null;
  box.value='';
  showTime();
}
function pauseQuietly(){
  if(!player.paused){quietPause=true;player.pause();}
}
function focusComment(){
  showTime();
  box.focus({preventScroll:true});
  box.scrollIntoView({block:'nearest'});
}
function pauseForComment(){
  pauseQuietly();
  if(current && Math.abs(current.time-player.currentTime)>1/48)finishComment();
  focusComment();
}
function jumpToComment(c,edit){
  cancel();
  pauseQuietly();
  finishComment();
  player.currentTime=c.time;
  select(chapterAt(c.time));
  if(edit){current=c;box.value=c.text;focusComment();}
  else player.scrollIntoView({block:'center'});
}
function renderComments(){
  $('count').textContent=comments.length+' saved';
  $('commentList').replaceChildren(...ordered().map(c=>{
    const row=document.createElement('li');
    const jump=document.createElement('button'),edit=document.createElement('button'),text=document.createElement('p');
    jump.textContent=commentLabel(c.time);
    jump.onclick=()=>jumpToComment(c,false);
    text.textContent=c.text;
    edit.textContent='Edit';
    edit.onclick=()=>jumpToComment(c,true);
    row.append(jump,text,edit);
    return row;
  }));
  $('commentsText').value=commentText();
  $('commentsResult').textContent='';
  $('copyComments').disabled=$('downloadComments').disabled=!comments.length;
}
box.onfocus=pauseQuietly;
box.oninput=()=>{
  if(!current && box.value.trim()){
    current={time:player.currentTime,text:''};
    comments.push(current);
  }
  if(current){
    current.text=box.value;
    if(!current.text.trim()){comments.splice(comments.indexOf(current),1);current=null;}
  }
  showTime();
  renderComments();
  save();
};
box.onkeydown=e=>{
  if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();$('addComment').click();}
};
$('addComment').onclick=()=>{finishComment();focusComment();};
$('pauseComment').onclick=pauseForComment;
$('resume').onclick=()=>{finishComment();player.focus({preventScroll:true});resumePlayback();};
player.addEventListener('pause',()=>{
  if(quietPause){quietPause=false;showTime();return;}
  if(player.paused)focusComment();
});
player.addEventListener('seeked',()=>{
  if(current && Math.abs(current.time-player.currentTime)>1/48)finishComment();
  showTime();
});
player.addEventListener('play',()=>{
  finishComment();
  if(document.activeElement===box)box.blur();
});
$('collectComments').onclick=()=>{
  pauseQuietly();
  renderComments();
  $('commentsExport').hidden=false;
  $('commentsExport').scrollIntoView({block:'center'});
};
$('copyComments').onclick=async()=>{
  try{await navigator.clipboard.writeText(commentText());$('commentsResult').textContent='Copied ✓';}
  catch{$('commentsText').select();$('commentsResult').textContent='Press ⌘C or Ctrl+C to copy.';}
};
$('downloadComments').onclick=()=>downloadText('guided-film-comments.txt',commentText());
showTime();
renderComments();

function collect(scroll=true){
  const lines=['The Wolf & the Girl · Guided film review · 9f31643',
    'Review the proposed changes before generating any media.',
    $('progress').textContent,'Overall feedback — '+($('overall').value||'None')];
  if(comments.length)lines.push('', 'Timestamped comments',commentText());
  drafts.forEach((row,i)=>{
    lines.push('',name(i)+' · '+range(i)+' · '+row.decision,context(i));
    labels.forEach((title,j)=>{
      const f=fields[j], original=base[i][f];
      if(original!==row[f])lines.push('Original '+title.toLowerCase()+' — '+original);
      lines.push(title+' — '+(row[f]||'[blank]'));
    });
    lines.push('Continuity notes — '+(row.notes||'None'));
  });
  try{
    const highlights=JSON.parse(localStorage.getItem('memory-palace-review-v1')||'[]');
    for(const pageNote of highlights.filter(x=>x.page===location.pathname)){
      lines.push('', 'Page feedback',pageNote.quote||pageNote.target||'',pageNote.note||'',pageNote.screenshotUrl||'');
    }
  } catch {}
  $('export').hidden=false;
  $('packet').value=lines.join('\n');
  $('result').textContent='';
  if(scroll)$('export').scrollIntoView({block:'center'});
}
document.querySelectorAll('.collect').forEach(b=>b.onclick=()=>{pauseQuietly();collect();});
$('copy').onclick=async()=>{
  collect(false);
  try{await navigator.clipboard.writeText($('packet').value);$('result').textContent='Copied ✓';}
  catch{$('packet').select();$('result').textContent='Press ⌘C or Ctrl+C to copy.';}
};
$('download').onclick=()=>{
  collect(false);
  downloadText('guided-film-feedback.txt',$('packet').value);
};
function downloadText(filename,text){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
// Keep the shared controls accessible without obscuring chapter buttons.
document.addEventListener('DOMContentLoaded',()=>{
  for(const id of ['palace-review','palace-theme']){
    if($(id))$('extras').append($(id));
  }
});
select(0);
})();

"use strict";
(() => {
  const STORAGE = "dyvona.fieldnote.studio.v2";
  const date = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const initial = () => ({notes:{}, pins:[], visits:{}, activity:[], plan:[], goal:3, reading:false, exercises:[]});
  const escape = raw => String(raw).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const lessonIndex=new Map(courses.flatMap(c=>c.lessons.map((lesson,i)=>[c.id+"/"+i,{c,i,lesson,terms:cleanse([c.name,c.category,lesson[0],lesson[2],lesson[3]].join(" "))}])));
  const valid = value => typeof value === "string" && lessonIndex.has(value);
  const checkDay = value => {if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;};
  const keyOf = (c,i) => c.id+"/"+i;
  const find = id => lessonIndex.get(id);
  function load() {
    const next = initial();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE)); if (!raw || typeof raw !== "object") return next;
      if(raw.notes && typeof raw.notes==="object") for(const [id, note] of Object.entries(raw.notes)) if(valid(id)&&typeof note==="string") next.notes[id]=note.slice(0,1400);
      if(Array.isArray(raw.pins)) next.pins=[...new Set(raw.pins.filter(valid))];
      if(raw.visits && typeof raw.visits==="object") for(const [id, stamp] of Object.entries(raw.visits)) if(valid(id)&&Number.isFinite(stamp)) next.visits[id]=stamp;
      if(Array.isArray(raw.activity)) next.activity=raw.activity.filter(x=>x&&valid(x.id)&&checkDay(x.date)).slice(-100);
      if(Array.isArray(raw.plan)) next.plan=raw.plan.filter(x=>x&&typeof x.id==="string"&&valid(x.lesson)&&checkDay(x.date)).slice(-30);
      if(Number.isInteger(raw.goal)&&raw.goal>=1&&raw.goal<=20) next.goal=raw.goal;
      next.reading=raw.reading===true; if(Array.isArray(raw.exercises)) next.exercises=[...new Set(raw.exercises.filter(valid))];
    } catch {}
    return next;
  }
  let state = load(), lastKey, lessonQuery="";
  const unsavedNotes=new Map();
  function save(message) {
    try { localStorage.setItem(STORAGE,JSON.stringify(state)); if(message)toast(message);return true; }
    catch { if(message)toast(message+" Browser storage is unavailable; changes last for this session.");return false; }
  }
  const lessonLabel = id => { const l=find(id);return escape(l.lesson[0]); };
  const lessonLink = id => '<a class="more" href="#course/'+id+'">'+lessonLabel(id)+'</a>';
  const completionWeek = () => {
    const d = new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));
    return state.activity.filter(x=>x.date>=date(d)&&x.date<=date());
  };
  const minuteCount = entries => entries.reduce((n,x)=>n+find(x.id).lesson[1],0);
  function record(c,i) { state.activity.push({id:keyOf(c,i),date:date()});state.activity=state.activity.slice(-100);save(); }
  function visit(c,i) {const id=keyOf(c,i);if(lastKey===id)return;lastKey=id;state.visits[id]=Date.now();save();}
  function enrollmentResume() {const id=Object.keys(state.visits).sort((a,b)=>state.visits[b]-state.visits[a]).find(v=>{const {c,i}=find(v);return enrolled(c)&&!complete(c)&&!progress[c.id].includes(i)});return id?{id:find(id).c.id,index:find(id).i}:null;}
  function studio() {
    const week=completionWeek();
    const upcoming=state.plan.filter(x=>x.date>=date()).sort((a,b)=>a.date.localeCompare(b.date))[0];
    const opt=courses.map(c=>'<optgroup label="'+escape(c.name)+'">'+c.lessons.map((l,i)=>'<option value="'+keyOf(c,i)+'">'+escape(l[0])+'</option>').join("")+'</optgroup>').join("");
    return title("Study studio","Set your pace, collect important lessons, and pick up your personal notes.")+
    '<p class="studio-quick"><a class="more" href="#lab">Open the 3D accessibility lab</a></p>'+
    (upcoming?'<section class="study-strip next-session" aria-label="Next study session"><div><strong>Next scheduled session</strong><span>'+escape(upcoming.date)+'</span></div>'+lessonLink(upcoming.lesson)+'</section>':'')+
    '<section class="study-grid section"><article class="study-panel"><h2>Weekly goal</h2><p><strong>'+week.length+'</strong> of <strong>'+state.goal+'</strong> lessons this week · '+minuteCount(week)+' minutes</p><progress max="'+state.goal+'" value="'+Math.min(week.length,state.goal)+'" aria-label="Weekly lesson goal"></progress><form data-study-form="goal"><label>Lessons per week <input type="number" min="1" max="20" step="1" name="goal" value="'+state.goal+'" required></label><button class="button light">Update goal</button></form></article>'+
    '<article class="study-panel"><h2>Activity</h2><p>'+state.activity.length+(state.activity.length===1?' lesson':' lessons')+' recorded · '+minuteCount(state.activity)+' minutes</p><p class="exercise-progress">'+state.exercises.length+(state.exercises.length===1?' exercise':' exercises')+' finished</p><ul>'+ (state.activity.length?state.activity.slice(-4).reverse().map(x=>'<li>'+lessonLink(x.id)+' <small>'+x.date+'</small></li>').join(""):'<li>Complete a lesson to start your activity history.</li>')+'</ul></article>'+
    '<article class="study-panel"><h2>Study plan</h2><form data-study-form="plan"><label>Lesson<select name="lesson" aria-label="Lesson" required>'+opt+'</select></label><label>Study date<input name="date" aria-label="Study date" type="date" min="'+date()+'" value="'+date()+'" required></label><button class="button dark">Schedule lesson</button></form><ul id="study-planned">'+(state.plan.length?[...state.plan].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>'<li>'+lessonLink(x.lesson)+' <small>'+x.date+'</small> <button class="quiet" data-study-remove="'+escape(x.id)+'">Remove</button></li>').join(""):'<li>No sessions scheduled.</li>')+'</ul></article>'+
    '<article class="study-panel"><h2>Pinned lessons</h2><ul>'+ (state.pins.length?state.pins.map(id=>'<li>'+lessonLink(id)+'</li>').join(""):'<li>Pin individual lessons from the lesson player.</li>')+'</ul><h2>Personal notes</h2><ul>'+ (Object.keys(state.notes).length?Object.keys(state.notes).map(id=>'<li>'+lessonLink(id)+' <small>'+escape(state.notes[id].slice(0,84))+'</small></li>').join(""):'<li>Notes you save in lessons will appear here.</li>')+'</ul></article></section>';
  }
  function decorate(c,i,route) {
    const main = $("#main");
    if(c) {
      const id=keyOf(c,i), pinned=state.pins.includes(id);
      main.classList.toggle("reading",state.reading);
      const content=main.querySelector(".content");
      const toolbar=document.createElement("div"); toolbar.className="study-toolbar";
      toolbar.innerHTML='<button class="button light" data-study-pin aria-pressed="'+pinned+'">'+(pinned?"Unpin lesson":"Pin lesson")+'</button><button class="button light" data-study-read aria-pressed="'+state.reading+'">Reading mode</button><button class="button light" data-study-copy>Copy lesson link</button>';
      content.prepend(toolbar);
      const exercise=content.querySelector(".exercise");
      const didExercise=state.exercises.includes(id);
      exercise.insertAdjacentHTML("beforeend",'<label class="exercise-check"><input type="checkbox" data-fieldnote-exercise'+(didExercise?" checked":"")+'> I did this exercise</label>');
      const chapter=main.querySelector(".chapter");
      chapter.insertAdjacentHTML("beforeend",'<button class="button light material-download" type="button" data-study-material="'+c.id+'">Download study guide</button>');
      content.insertAdjacentHTML("beforeend",'<form class="study-notes" data-study-form="notes"><label for="personal-note">Private lesson note</label><textarea id="personal-note" name="note" rows="4" maxlength="1400" placeholder="Write an idea to revisit…">'+escape(unsavedNotes.get(id)??state.notes[id]??"")+'</textarea><button class="button light">Save note</button><small class="draft-label" data-note-draft>'+(unsavedNotes.has(id)?'Unsaved draft in this tab.':'')+'</small></form>');
      main.dataset.studyLesson=id;
    } else {
      main.classList.remove("reading"); delete main.dataset.studyLesson;
      if(route==="catalog"){
        main.querySelector(".page-intro").insertAdjacentHTML("afterend",'<a href="#lesson-search" class="more lesson-search-link">Find a specific lesson</a>');
      }
      if(route==="lesson-search")loadSearch(main);
      if(route==="achievements")main.querySelectorAll(".achievement").forEach((node,j)=>{
        const item=courses.filter(complete)[j];
        const button=document.createElement("button"); button.className="button light";button.type="button";button.dataset.studyCertificate=item.id;button.textContent="Download completion record";node.append(button);
      });
      if(route==="home"){
        const week=completionWeek();
        main.querySelector(".metrics")?.insertAdjacentHTML("afterend",
          '<p class="studio-quick"><a class="more" href="#lab">Try the 3D accessibility lab</a></p>'+'<section class="study-strip"><div><strong>This week</strong><span>'+week.length+' of '+state.goal+' lessons</span></div><progress value="'+Math.min(week.length,state.goal)+'" max="'+state.goal+'" aria-label="Weekly lesson goal"></progress><a class="more" href="#studio">Plan study time</a></section>');
      }
    }
  }
  function lessonSearch(){
    return title("Find a lesson","Look up any lesson by title, course, topic or practical exercise.")+
      '<section class="study-panel section lesson-lookup"><form role="search"><label>Search lesson library<input id="study-lookup" type="search" placeholder="e.g. testing an assumption"></label></form><p id="lesson-hit-count" aria-live="polite"></p><ul id="lesson-hits"></ul></section>';
  }
  function loadSearch(main){
    const input=main.querySelector("#study-lookup"),results=main.querySelector("#lesson-hits"),count=main.querySelector("#lesson-hit-count"),form=input.form;
    input.value=lessonQuery;let cap=10,frame=0,previous="";
    const draw=()=>{
      if(!input.isConnected)return;
      lessonQuery=input.value;const parts=tokens(lessonQuery);
      const matches=[...lessonIndex].filter(([,x])=>parts.every(p=>x.terms.includes(p)));
      const label=matches.length+" "+(matches.length===1?"lesson":"lessons");if(count.textContent!==label)count.textContent=label;
      const html=matches.slice(0,cap).map(([id,x])=>'<li><div>'+lessonLink(id)+'<small>'+escape(x.c.name)+' · '+x.lesson[1]+' min</small></div><span>'+escape(x.lesson[2].slice(0,110))+'…</span></li>').join("")||'<li>No lessons match. Try fewer words or a course topic.</li>';
      if(previous!==html){results.innerHTML=html;previous=html;}
      button.hidden=matches.length<=cap;
    };
    const button=document.createElement("button");button.type="button";button.className="button light";button.textContent="Show more lessons";results.after(button);
    button.addEventListener("click",()=>{const last=cap;cap+=10;draw();results.querySelectorAll("a")[last]?.focus();});
    form.addEventListener("submit",e=>{e.preventDefault();cancelAnimationFrame(frame);cap=10;draw();});
    input.addEventListener("input",()=>{cancelAnimationFrame(frame);cap=10;frame=requestAnimationFrame(draw);});draw();
  }
  function downloadRecord(content,name) {
    const data = new Blob([content],{type:"text/plain;charset=utf-8"});const href = URL.createObjectURL(data), a=document.createElement("a");
    a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
  }
  $("#main").addEventListener("input",event=>{
    if(event.target.id!=="personal-note")return;
    const id=$("#main").dataset.studyLesson;
    if(!valid(id))return;
    unsavedNotes.set(id,event.target.value.slice(0,1400));
    const status=$("#main").querySelector("[data-note-draft]");if(status)status.textContent="Unsaved draft in this tab.";
  });
  $("#main").addEventListener("change",event=>{
    if(!event.target.hasAttribute("data-fieldnote-exercise"))return;
    const id=$("#main").dataset.studyLesson;if(!valid(id))return;
    state.exercises=event.target.checked?[...new Set([...state.exercises,id])]:state.exercises.filter(x=>x!==id);
    save(event.target.checked?"Exercise marked done.":"Exercise marked not yet done.");
  });
  $("#main").addEventListener("click",async event=>{
    const b=event.target.closest("button");if(!b)return; const main=$("#main"), id=main.dataset.studyLesson;
    if(b.hasAttribute("data-study-pin")&&valid(id)){
      state.pins=state.pins.includes(id)?state.pins.filter(x=>x!==id):[...state.pins,id];
      const pinned=state.pins.includes(id);b.setAttribute("aria-pressed",String(pinned));b.textContent=pinned?"Unpin lesson":"Pin lesson";save(pinned?"Lesson pinned.":"Lesson unpinned.");
    }
    if(b.hasAttribute("data-study-read")){
      state.reading=!state.reading;main.classList.toggle("reading",state.reading);b.setAttribute("aria-pressed",String(state.reading));save();
    }
    if(b.hasAttribute("data-study-copy")){
      try {await navigator.clipboard.writeText(location.href);toast("Lesson link copied.");}
      catch {if(!b.isConnected)return;const panel=document.createElement("div");panel.className="study-share";panel.innerHTML='<label>Lesson link<input type="url" readonly></label>';const old=main.querySelector(".study-share");if(old){old.querySelector("input").select();return;}b.parentElement.after(panel);const field=panel.querySelector("input");field.value=location.href;field.focus();field.select();toast("Link selected. Copy it with your keyboard or touch menu.");}
    }
    if(b.dataset.studyRemove){
      state.plan=state.plan.filter(p=>p.id!==b.dataset.studyRemove);save("Study session removed.");render(true);
    }
    if(b.dataset.studyMaterial){
      const c=courses.find(x=>x.id===b.dataset.studyMaterial);if(!c)return;
      const body=["FIELDNOTE ACADEMY / STUDY GUIDE",c.name,c.desc,"",...c.lessons.flatMap((l,i)=>[(i+1)+". "+l[0]+" ("+l[1]+" min)",l[2],"Exercise: "+l[3],""]),"Independent Dyvona demo. For personal practice."].join("\n");
      downloadRecord(body,"fieldnote-"+c.id+"-study-guide.txt");toast("Study guide downloaded.");
    }
    if(b.dataset.studyCertificate){
      const c=courses.find(x=>x.id===b.dataset.studyCertificate);
      if(!c||!complete(c))return;
      const doc=new Blob(["FIELDNOTE ACADEMY • DEMO COMPLETION RECORD\n\nLearner: Maya Rivera (fictional learner)\nCourse: "+c.name+"\nLessons completed: "+c.lessons.length+" of "+c.lessons.length+"\nGenerated: "+date()+"\n\nDemonstration only. Not an accredited credential.\n"],{type:"text/plain;charset=utf-8"});
      const link=document.createElement("a"),href=URL.createObjectURL(doc);link.href=href;link.download="fieldnote-"+c.id+"-completion.txt";link.click();setTimeout(()=>URL.revokeObjectURL(href),1000);toast("Demo completion record downloaded.");
    }
  });
  $("#main").addEventListener("submit",event=>{
    const kind=event.target.dataset.studyForm;if(!kind)return;event.preventDefault();const data=new FormData(event.target);
    if(kind==="notes"){
      const id=$("#main").dataset.studyLesson,note=String(data.get("note")||"").trim().slice(0,1400);if(!valid(id))return;
      if(note)state.notes[id]=note;else delete state.notes[id];unsavedNotes.delete(id);const status=$("#main").querySelector("[data-note-draft]");if(status)status.textContent="";save(note?"Lesson note saved.":"Lesson note removed.");
    }
    if(kind==="goal"){
      const goal=Number(data.get("goal"));if(!Number.isInteger(goal)||goal<1||goal>20)return;
      state.goal=goal;save("Weekly goal updated.");render(true);
    }
    if(kind==="plan"){
      const day=data.get("date"), lesson=data.get("lesson");
      if(!checkDay(day)||day<date()||!valid(lesson))return;
      if(state.plan.some(p=>p.date===day&&p.lesson===lesson)){toast("That lesson is already scheduled for this date.");return;}
      if(state.plan.length>=30){toast("Your plan already contains 30 sessions. Remove one to add another.");return;}
      state.plan.push({id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),lesson,date:day});
      save("Study session scheduled.");render(true);
    }
  });
  globalThis.fieldnote = {decorate,studio,lessonSearch,visit,record,resume:enrollmentResume,reset(){state=initial();lastKey=undefined;lessonQuery="";unsavedNotes.clear();save();}};
  render();
})();

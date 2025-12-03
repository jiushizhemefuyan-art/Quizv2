
let currentUnit = "unit1";
const views = {
  list: document.getElementById("view-list"),
  flash: document.getElementById("view-flash"),
  quiz: document.getElementById("view-quiz")
};
const listEl = document.getElementById("vocab-list");
const searchEl = document.getElementById("search");
const flashcard = document.getElementById("flashcard");
const quizQ = document.getElementById("quiz-q");
const choicesEl = document.getElementById("choices");
const quizStatus = document.getElementById("quiz-status");
const startBtn = document.getElementById("start-quiz");
const endBtn = document.getElementById("end-quiz");
const resultArea = document.getElementById("result-area");

let order=[], idx=0, flipped=false;
let quiz=[], qpos=0, correct=0, timer=0, timerId=null;

function show(name){
  Object.values(views).forEach(v=>v.classList.add("hidden"));
  views[name].classList.remove("hidden");
}

function loadUnits(){
  const box=document.getElementById("unit-buttons");
  box.innerHTML="";
  Object.keys(vocabByUnit).forEach(u=>{
    const b=document.createElement("button");
    b.textContent=u.toUpperCase();
    b.onclick=()=>{currentUnit=u; renderList(); setupFlash(); resetQuiz();}
    box.appendChild(b);
  });
}
loadUnits();

function resetQuiz(){
  quiz=[];qpos=0;correct=0;timer=0;
  if(timerId) clearInterval(timerId);
  timerId=null;
  startBtn.classList.remove("hidden");
  endBtn.classList.add("hidden");
  choicesEl.innerHTML="";
  quizQ.textContent="";
  quizStatus.textContent="";
  resultArea.innerHTML="";
}

function renderList(){
  show("list");
  const data=vocabByUnit[currentUnit];
  listEl.innerHTML="";
  const k=(searchEl.value||"").toLowerCase();
  data.forEach(i=>{
    if(!k||i.word.toLowerCase().includes(k)||i.definition.includes(k)){
      const li=document.createElement("li");
      li.textContent=i.word+" — "+i.definition;
      listEl.appendChild(li);
    }
  });
}
searchEl.oninput=renderList;

function setupFlash(){
  const data=vocabByUnit[currentUnit];
  order=[...data.keys()].sort(()=>Math.random()-0.5);
  idx=0;flipped=false;renderFlash();
}
function renderFlash(){
  const item=vocabByUnit[currentUnit][order[idx]];
  flashcard.textContent = flipped?item.definition:item.word;
}
document.getElementById("prev").onclick=()=>{idx=(idx-1+order.length)%order.length;flipped=false;renderFlash();}
document.getElementById("next").onclick=()=>{idx=(idx+1)%order.length;flipped=false;renderFlash();}
document.getElementById("flip").onclick=()=>{flipped=!flipped;renderFlash();}

function startQuiz(){
  show("quiz");
  let data=vocabByUnit[currentUnit];
  quiz=[];
  data.forEach(i=>{
    quiz.push({q:i.word,a:i.definition,type:"en"});
    quiz.push({q:i.definition,a:i.word,type:"zh"});
  });
  quiz.sort(()=>Math.random()-0.5);
  qpos=0;correct=0;

  startBtn.classList.add("hidden");
  endBtn.classList.remove("hidden");

  timer=0;
  timerId=setInterval(()=>{timer++;updateStatus();},1000);
  ask();
}

function ask(){
  if(qpos>=quiz.length){finishQuiz();return;}
  const q=quiz[qpos];
  quizQ.textContent=(q.type==="en"?"英文：":"中文：")+q.q;

  let data=vocabByUnit[currentUnit];
  let opts=(q.type==="en"?data.map(i=>i.definition):data.map(i=>i.word))
      .filter(o=>o!==q.a)
      .sort(()=>Math.random()-0.5)
      .slice(0,3);
  opts.push(q.a);
  opts.sort(()=>Math.random()-0.5);

  choicesEl.innerHTML="";
  opts.forEach(o=>{
    const div=document.createElement("div");
    div.className="choice";
    div.textContent=o;

    div.onclick=()=>{
      if(o===q.a){
        div.classList.add("correct");
        correct++;
      } else{
        div.classList.add("wrong");
        const ans=document.createElement("div");
        ans.className="correct-answer";
        ans.textContent="正確答案： "+q.a;
        div.appendChild(ans);
      }
      qpos++;
      setTimeout(ask,800);
    };
    choicesEl.appendChild(div);
  });
  updateStatus();
}

function updateStatus(){
  quizStatus.textContent="第 "+(qpos+1)+" 題 / "+quiz.length+" | 時間："+timer+" 秒";
}

function finishQuiz(){
  if(timerId) clearInterval(timerId);
  timerId=null;
  startBtn.classList.remove("hidden");
  endBtn.classList.add("hidden");
  choicesEl.innerHTML="";
  quizQ.textContent="測驗結束！";

  const accuracy=(correct/quiz.length*100).toFixed(1);
  const score=Math.round(correct/quiz.length*100);

  resultArea.innerHTML=`
    <h3>測驗結果</h3>
    <p>作答時間：${timer} 秒</p>
    <p>正確率：${accuracy}%</p>
    <p>分數：${score} 分</p>
  `;
}

document.getElementById("btn-list").onclick=()=>{show("list");renderList();}
document.getElementById("btn-flash").onclick=()=>{show("flash");setupFlash();}
document.getElementById("btn-quiz").onclick=()=>{show("quiz");resetQuiz();}
startBtn.onclick=startQuiz;
endBtn.onclick=finishQuiz;

renderList();
setupFlash();

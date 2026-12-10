(() => {
const bank = window.QUESTION_BANK || [];
const $ = id => document.getElementById(id);
let questions=[], answers={}, index=0, seconds=0, interval=null, submitted=false;
const careerNames={ppmg:"Polícia Penal MG",pcmg:"Polícia Civil MG",comum:"Matérias comuns"};
function populateSubjects(){
  const career=$("career").value;
  const subjects=[...new Set(bank.filter(q=>q.career===career||q.career==="comum").map(q=>q.subject))].sort();
  $("subject").innerHTML='<option value="all">Todas as matérias</option>'+subjects.map(s=>`<option>${escapeHtml(s)}</option>`).join("");
  const count=bank.filter(q=>q.career===career||q.career==="comum").length;
  $("available").textContent=`${count} questão(ões) disponível(is) para esta seleção.`;
  $("start").disabled=count===0;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function start(){
  const career=$("career").value, subject=$("subject").value;
  let pool=bank.filter(q=>(q.career===career||q.career==="comum")&&(subject==="all"||q.subject===subject));
  const amount=$("amount").value; if(amount!=="all") pool=pool.slice(0,Number(amount));
  if(!pool.length)return;
  questions=pool;answers={};index=0;submitted=false;
  seconds=Number($("duration").value)*60;
  $("setup").classList.add("hidden");$("result").classList.add("hidden");$("quiz").classList.remove("hidden");
  if(interval)clearInterval(interval);
  if(seconds>0){updateTimer();interval=setInterval(()=>{seconds--;updateTimer();if(seconds<=0)finish();},1000);}else $("timer").textContent="Sem limite";
  render();
}
function updateTimer(){const m=Math.floor(seconds/60),s=seconds%60;$("timer").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;}
function render(){
 const q=questions[index];$("progress").textContent=`Questão ${index+1} de ${questions.length}`;
 $("barfill").style.width=`${(index+1)/questions.length*100}%`;
 $("qmeta").textContent=`${careerNames[q.career]||"Matéria comum"} • ${q.subject}`;
 $("question").textContent=q.statement;
 $("options").innerHTML=q.options.map((o,i)=>`<label class="option ${answers[index]===i?'selected':''}"><input type="radio" name="answer" value="${i}" ${answers[index]===i?'checked':''}><span><b>${String.fromCharCode(65+i)})</b> ${escapeHtml(o)}</span></label>`).join("");
 $("options").querySelectorAll("input").forEach(el=>el.addEventListener("change",e=>{answers[index]=Number(e.target.value);renderOptions();}));
 $("prev").disabled=index===0;$("prev").style.opacity=index===0?".4":"1";
 $("next").textContent=index===questions.length-1?"Ir para primeira →":"Próxima →";
}
function renderOptions(){document.querySelectorAll(".option").forEach((el,i)=>el.classList.toggle("selected",answers[index]===i));}
function finish(){
 if(submitted)return;submitted=true;if(interval)clearInterval(interval);
 const correct=questions.reduce((n,q,i)=>n+(answers[i]===q.answer?1:0),0),wrong=questions.length-correct,pct=Math.round(correct/questions.length*100);
 $("quiz").classList.add("hidden");$("result").classList.remove("hidden");
 $("score").textContent=`${pct}% de aproveitamento`;$("correct").textContent=correct;$("wrong").textContent=wrong;$("percent").textContent=`${pct}%`;
 $("review").innerHTML=questions.map((q,i)=>{const ok=answers[i]===q.answer;return `<div class="review-item"><b class="${ok?'right':'wrong'}">Questão ${i+1} — ${ok?'ACERTOU':'ERROU ou deixou em branco'}</b><p>${escapeHtml(q.statement)}</p><p><b>Gabarito: ${String.fromCharCode(65+q.answer)})</b> ${escapeHtml(q.options[q.answer])}</p><p>${escapeHtml(q.explanation||'Comentário ainda não cadastrado.')}</p></div>`}).join("");
}
$("career").addEventListener("change",populateSubjects);
$("start").addEventListener("click",start);
$("prev").addEventListener("click",()=>{if(index>0){index--;render();}});
$("next").addEventListener("click",()=>{index=index===questions.length-1?0:index+1;render();});
$("finish").addEventListener("click",()=>{if(confirm("Deseja finalizar e corrigir seu simulado?"))finish();});
$("again").addEventListener("click",()=>{$("result").classList.add("hidden");$("setup").classList.remove("hidden");populateSubjects();});
populateSubjects();
})();
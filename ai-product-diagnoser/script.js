const steps = [
  { key:'user', title:'目标用户是谁？', help:'请尽量具体描述角色、行业、团队规模或使用环境。比“销售”更好的回答是“20–100 人 SaaS 公司的售前销售”。', placeholder:'例如：20–100 人 SaaS 公司的售前销售，日常通过企业微信服务潜在客户。', suggestions:['B2B 销售','中小企业团队','个人创作者','家长与儿童'] },
  { key:'problem', title:'他们遇到的真实问题是什么？', help:'描述用户现在如何完成任务、哪里最耗时或最容易出错。避免只写“效率低”，最好补充频率和后果。', placeholder:'例如：销售每天需要重复回答大量产品功能、套餐和案例问题，回复速度慢，口径也不一致。', suggestions:['重复劳动多','响应不及时','信息分散','错误成本高'] },
  { key:'value', title:'为什么这个问题需要 AI？', help:'说明哪些环节需要理解自然语言、生成内容、处理非结构化信息或适应复杂上下文。若普通规则可以解决，也应明确指出。', placeholder:'例如：客户问题表达多样，需要理解意图、检索知识并根据上下文生成自然回复。', suggestions:['理解自然语言','处理非结构化信息','生成个性化内容','需要上下文推理'] },
  { key:'workflow', title:'AI 在工作流中负责什么？', help:'把流程写成“输入 → 判断 → 处理 → 输出”，同时说明规则系统或数据库负责哪些确定性任务。', placeholder:'例如：接收客户消息 → 识别意图 → 检索知识库 → 生成回复草稿 → 风险检查 → 交给销售确认。', suggestions:['意图识别','知识检索','生成草稿','总结与分类'] },
  { key:'human', title:'哪些环节必须由人确认？', help:'重点考虑价格、合同、承诺、隐私、安全和不可逆操作。不要默认追求全自动。', placeholder:'例如：涉及折扣、合同承诺、退款和低置信度回答时，必须由销售审核后发送。', suggestions:['重要消息发送前','低置信度时','涉及金额时','涉及敏感数据时'] },
  { key:'risks', title:'这个产品可能如何失败？', help:'至少写出 3 类失败：模型错误、数据问题、流程风险或用户信任问题。', placeholder:'例如：编造产品功能、引用过期价格、误解客户意图、泄露敏感信息、用户过度依赖。', suggestions:['幻觉','知识过期','隐私泄露','错误自动执行'] },
  { key:'evaluation', title:'怎样判断它真的有效？', help:'同时考虑模型指标和产品指标。建议包含准确性、任务效率、用户采纳和风险指标。', placeholder:'例如：草稿采纳率、平均修改比例、响应时间、错误回答率、销售节省时间。', suggestions:['任务完成率','采纳率','人工修改率','错误率','节省时间'] },
  { key:'mvp', title:'第一版 MVP 只做什么？', help:'限定用户、场景、渠道和自动化程度。一个好的 MVP 应该能够验证最关键假设，而不是覆盖所有功能。', placeholder:'例如：先支持企业微信中的售前咨询，只回答产品功能和标准套餐问题，只生成草稿，不自动发送。', suggestions:['单一用户群','单一渠道','只生成草稿','不自动执行'] }
];

const state = { idea:'', current:0, answers:{} };
const $ = s => document.querySelector(s);
const introView=$('#introView'), workspaceView=$('#workspaceView'), resultView=$('#resultView');
const ideaInput=$('#ideaInput'), answerInput=$('#answerInput');

function startDiagnosis(idea){
  state.idea=idea.trim(); state.current=0; state.answers={};
  $('#ideaSummary').textContent=state.idea;
  introView.classList.add('hidden'); resultView.classList.add('hidden'); workspaceView.classList.remove('hidden');
  renderStep(); window.scrollTo({top:0,behavior:'smooth'});
}

function renderStep(){
  const step=steps[state.current], pct=Math.round(((state.current+1)/steps.length)*100);
  $('#stepEyebrow').textContent=`STEP ${state.current+1} OF ${steps.length}`;
  $('#stepTitle').textContent=step.title; $('#stepHelp').textContent=step.help;
  $('#answerLabel').textContent=step.title; answerInput.placeholder=step.placeholder;
  answerInput.value=state.answers[step.key]||'';
  $('#progressRing').style.setProperty('--progress',pct+'%'); $('#progressRing span').textContent=pct+'%';
  $('#prevBtn').style.visibility=state.current===0?'hidden':'visible';
  $('#nextBtn').innerHTML=state.current===steps.length-1?'生成产品卡片 <b>→</b>':'继续诊断 <b>→</b>';
  $('#suggestions').innerHTML=step.suggestions.map(x=>`<button type="button">${x}</button>`).join('');
  [...$('#suggestions').querySelectorAll('button')].forEach(btn=>btn.onclick=()=>appendSuggestion(btn.textContent));
  $('#stepNav').innerHTML=steps.map((s,i)=>`<div class="step-item ${i===state.current?'active':''} ${i<state.current?'complete':''}"><i>${i<state.current?'✓':String(i+1).padStart(2,'0')}</i><span>${s.title}</span></div>`).join('');
  renderInsights(); answerInput.focus();
}

function appendSuggestion(text){
  const current=answerInput.value.trim();
  answerInput.value=current ? `${current}；${text}` : text;
  answerInput.focus();
}

function renderInsights(){
  const entries=Object.entries(state.answers).filter(([,v])=>v&&v.trim());
  if(!entries.length){ $('#liveInsights').innerHTML='<div class="insight-item"><strong>等待输入</strong><p>完成回答后，这里会实时总结你的产品假设。</p></div>'; return; }
  const insights=[];
  if(state.answers.user) insights.push(['用户范围','已开始明确目标用户，后续可继续补充行业、规模与使用环境。']);
  if(state.answers.problem) insights.push(['问题假设','当前问题仍需通过访谈或行为数据验证频率与严重程度。']);
  if(state.answers.value) insights.push(['AI 必要性','已经说明 AI 的作用，建议进一步区分模型能力与确定性规则。']);
  if(state.answers.human) insights.push(['人机边界','已设置人工确认节点，有助于降低不可逆错误。']);
  if(state.answers.risks) insights.push(['风险意识','已覆盖主要失败路径，后续需要为每类风险设计兜底机制。']);
  $('#liveInsights').innerHTML=insights.slice(-4).map(([t,p])=>`<div class="insight-item"><strong>${t}</strong><p>${p}</p></div>`).join('');
}

function saveCurrent(){
  const value=answerInput.value.trim();
  if(!value){ answerInput.focus(); answerInput.style.boxShadow='inset 0 0 0 2px #e35757'; setTimeout(()=>answerInput.style.boxShadow='',900); return false; }
  state.answers[steps[state.current].key]=value; return true;
}

function generateResult(){
  const a=state.answers;
  const score=calculateScore(a);
  $('#clarityScore').textContent=score; setTimeout(()=>$('#scoreFill').style.width=score+'%',100);
  $('#scoreComment').textContent=score>=85?'方案结构已经较完整，下一步应优先验证真实需求、数据可得性与用户采纳。':score>=70?'核心场景已经初步明确，建议继续补充真实频率、失败兜底与量化目标。':'当前仍有较多假设，建议先缩小用户和场景，再进行真实用户访谈。';
  $('#cardIdea').textContent=state.idea;
  $('#cardUser').textContent=a.user; $('#cardProblem').textContent=a.problem; $('#cardValue').textContent=a.value;
  $('#cardWorkflow').textContent=a.workflow; $('#cardHuman').textContent=a.human; $('#cardRisks').textContent=a.risks;
  $('#cardEvaluation').textContent=a.evaluation; $('#cardMvp').textContent=a.mvp;
  $('#nextSteps').innerHTML=[
    ['01','验证问题','访谈 5 位目标用户，确认问题频率、现有替代方案与真实损失。'],
    ['02','验证能力','用 20–50 条真实样本测试模型能否稳定完成核心任务。'],
    ['03','验证采纳','制作最小原型，观察用户是否愿意使用、修改和信任结果。']
  ].map(([n,t,p])=>`<div class="next-step-item"><b>${n} · ${t}</b><p>${p}</p></div>`).join('');
  workspaceView.classList.add('hidden'); resultView.classList.remove('hidden'); window.scrollTo({top:0,behavior:'smooth'});
}

function calculateScore(a){
  const values=Object.values(a); let score=55;
  values.forEach(v=>{ if(v.length>18) score+=3; if(v.length>45) score+=2; });
  if(/率|时间|数量|成本|准确|采纳|修改/.test(a.evaluation||'')) score+=5;
  if(/人工|确认|审核|转人工/.test(a.human||'')) score+=4;
  if(/只|先|第一版|单一|不自动/.test(a.mvp||'')) score+=4;
  return Math.min(96,score);
}

function copyResult(){
  const a=state.answers;
  const text=`AI 产品方案：${state.idea}\n\nUser\n${a.user}\n\nProblem\n${a.problem}\n\nAI Value\n${a.value}\n\nWorkflow\n${a.workflow}\n\nHuman-in-the-loop\n${a.human}\n\nRisks\n${a.risks}\n\nEvaluation\n${a.evaluation}\n\nMVP Scope\n${a.mvp}`;
  navigator.clipboard.writeText(text).then(showToast).catch(()=>{ const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); showToast(); });
}
function showToast(){ $('#toast').classList.add('show'); setTimeout(()=>$('#toast').classList.remove('show'),1800); }
function reset(){ location.reload(); }
function loadSample(){
  state.idea='我想做一个帮助销售自动回复客户消息的 Agent。';
  state.answers={
    user:'20–100 人 SaaS 公司的售前销售人员，主要通过企业微信服务潜在客户。',
    problem:'销售每天需要重复回答大量产品功能、标准套餐和客户案例问题，响应速度慢，回答口径也不一致。',
    value:'客户问题表达方式多样，需要 AI 理解自然语言意图、从非结构化知识中检索信息，并根据上下文生成自然回复。价格和客户身份等确定性信息仍由规则与数据库处理。',
    workflow:'客户发送消息 → 规则识别客户身份与渠道 → AI 判断意图 → 检索知识库 → 生成回复草稿 → 风险检查 → 销售确认后发送。',
    human:'所有回复默认由销售确认；涉及折扣、合同承诺、退款、敏感数据或低置信度回答时必须人工处理。',
    risks:'可能编造产品功能、引用过期价格、误解客户意图、泄露敏感信息，或让销售过度依赖自动回复。',
    evaluation:'回复草稿采纳率、平均修改比例、首次响应时间、错误回答率、转人工率，以及每位销售每天节省的时间。',
    mvp:'第一版只服务 SaaS 售前销售，只支持企业微信中的产品功能与标准套餐咨询，只生成回复草稿，不自动发送。'
  };
  generateResult(); introView.classList.add('hidden');
}

$('#ideaForm').addEventListener('submit',e=>{e.preventDefault(); startDiagnosis(ideaInput.value)});
[...document.querySelectorAll('[data-example]')].forEach(btn=>btn.onclick=()=>{ideaInput.value=btn.dataset.example; ideaInput.focus()});
$('#nextBtn').onclick=()=>{if(!saveCurrent())return; if(state.current<steps.length-1){state.current++;renderStep()}else generateResult()};
$('#prevBtn').onclick=()=>{state.answers[steps[state.current].key]=answerInput.value.trim(); if(state.current>0){state.current--;renderStep()}};
$('#resetBtn').onclick=reset; $('#sampleBtn').onclick=loadSample; $('#copyBtn').onclick=copyResult;
$('#editBtn').onclick=()=>{resultView.classList.add('hidden');workspaceView.classList.remove('hidden');renderStep()};
$('#backBtn').onclick=()=>{window.location.href='/#demos'};

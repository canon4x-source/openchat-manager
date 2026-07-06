const RULES = {
  '온라인 활동': [
    { reason: '7일 이상 무단 미접속', points: 2 },
    { reason: '갠톡 유도 및 구애 행위', points: 2 },
    { reason: '비매너', points: 2 },
    { reason: '공지/투표 미참여', points: 1 },
  ],
  '오프라인 활동': [
    { reason: '당일 취소(1시간 이내)', points: 2 },
    { reason: '만취자 귀가 권유 불응', points: 3 },
    { reason: '장기 모임 미참여', points: 5 },
    { reason: '오프라인 모임 정상 참여 감면', points: -2 },
  ],
  '정산 관련': [
    { reason: '정산 지연', points: 5 },
    { reason: '금액 착오 후 방치', points: 5 },
    { reason: '정산 회피 및 먹튀', points: 10 },
    { reason: '고의적 정산 기만', points: 10 },
  ],
  '즉시 강퇴': [
    { reason: '비매너 및 분란 조장', points: 10 },
    { reason: '신입 미인사', points: 10 },
    { reason: '당일 정모 노쇼', points: 10 },
  ],
};

let state = JSON.parse(localStorage.getItem('openManager') || '{}');
if (!state.members) state = { members: [], logs: [], cases: [] };
const save = () => localStorage.setItem('openManager', JSON.stringify(state));
const $ = (id) => document.getElementById(id);

const LOGIN_ID = 'yongsan_go';
const LOGIN_PW = '260706';
function showApp(){ $('loginScreen').classList.add('hidden'); $('app').classList.remove('hidden'); }
function showLogin(){ $('app').classList.add('hidden'); $('loginScreen').classList.remove('hidden'); }


function statusOf(member){
  if(member.status === '강퇴완료') return '강퇴완료';
  if(member.settlementPoint >= 10 || member.points >= 10) return '강퇴대상';
  if(member.points >= 5) return '경고';
  if(member.points >= 3) return '주의';
  return '정상';
}
function badgeClass(status){return status==='강퇴대상'||status==='강퇴완료'?'kick':status==='경고'?'alert':status==='주의'?'warn':''}
function addLog(type, memberId, text, points=0){
  const m = state.members.find(x=>x.id===memberId);
  state.logs.unshift({id:crypto.randomUUID(), type, memberId, nickname:m?.nickname||'알 수 없음', text, points, at:new Date().toLocaleString('ko-KR')});
}
function render(){
  state.members.forEach(m=>{if(!m.role)m.role='일반인원'; m.status=statusOf(m)}); save();
  renderDashboard(); renderMembers(); renderSelects(); renderKick();
}
function renderDashboard(){
  $('totalMembers').textContent = state.members.length;
  $('warnCount').textContent = state.members.filter(m=>m.status==='주의').length;
  $('alertCount').textContent = state.members.filter(m=>m.status==='경고').length;
  $('kickTargetCount').textContent = state.members.filter(m=>m.status==='강퇴대상').length;
  $('recentLogs').innerHTML = state.logs.slice(0,8).map(l=>`<div class="log"><b>${l.nickname}</b> ${l.text}<div class="small">${l.at} · ${l.points>0?'+':''}${l.points}점</div></div>`).join('') || '<div class="empty">아직 기록이 없습니다.</div>';
}
function roleClass(role){return role==='방장'?'owner':role==='부방장'?'sub':''}
function memberHTML(m){
  if(!m.role) m.role = '일반인원';
  return `<div class="member"><div class="member-head"><div><b>${m.nickname}</b> <span class="role-badge ${roleClass(m.role)}">${m.role}</span> <span class="badge ${badgeClass(m.status)}">${m.status}</span></div><strong>${m.points}점</strong></div><div class="small">입장일: ${m.joinDate||'-'} · 정산벌점: ${m.settlementPoint||0}점</div><div class="small">${m.memo||''}</div><div class="member-edit"><label>등급 변경 <select onchange="changeRole('${m.id}', this.value)"><option ${m.role==='일반인원'?'selected':''}>일반인원</option><option ${m.role==='부방장'?'selected':''}>부방장</option><option ${m.role==='방장'?'selected':''}>방장</option></select></label><div class="actions"><button class="secondary" onclick="quickPenalty('${m.id}')">벌점</button><button class="secondary" onclick="markKick('${m.id}')">강퇴완료</button></div></div></div>`;
}
function renderMembers(){
  const q = $('memberSearch')?.value?.trim() || '';
  const list = state.members.filter(m=>m.nickname.includes(q));
  $('memberList').innerHTML = list.map(memberHTML).join('') || '<div class="empty">회원이 없습니다.</div>';
}
function renderSelects(){
  const opts = state.members.map(m=>`<option value="${m.id}">${m.nickname} · ${m.role||'일반인원'} (${m.points}점/${m.status})</option>`).join('');
  $('penaltyMember').innerHTML = opts; $('caseMember').innerHTML = opts;
}
function renderKick(){
  const list = state.members.filter(m=>m.status==='강퇴대상');
  $('kickList').innerHTML = list.map(memberHTML).join('') || '<div class="empty">강퇴 대상자가 없습니다.</div>';
}
function fillCategories(){
  $('category').innerHTML = Object.keys(RULES).map(c=>`<option>${c}</option>`).join(''); fillReasons();
}
function fillReasons(){
  const items = RULES[$('category').value] || [];
  $('reason').innerHTML = items.map(x=>`<option value="${x.reason}" data-points="${x.points}">${x.reason} (${x.points>0?'+':''}${x.points})</option>`).join('');
  $('points').value = items[0]?.points ?? 0;
}


$('loginForm').onsubmit = (e) => {
  e.preventDefault();
  const id = $('loginId').value.trim();
  const pw = $('loginPw').value;
  if(id === LOGIN_ID && pw === LOGIN_PW){
    sessionStorage.setItem('openManagerLoggedIn','1');
    $('loginError').textContent = '';
    showApp();
    render();
  } else {
    $('loginError').textContent = '아이디 또는 비밀번호가 올바르지 않습니다.';
  }
};
$('logoutBtn').onclick = () => { sessionStorage.removeItem('openManagerLoggedIn'); showLogin(); };
if(sessionStorage.getItem('openManagerLoggedIn') === '1') showApp(); else showLogin();

document.querySelectorAll('.nav').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.nav,.page').forEach(x=>x.classList.remove('active'));btn.classList.add('active');$(btn.dataset.page).classList.add('active');$('pageTitle').textContent=btn.textContent;});
$('memberForm').onsubmit=e=>{e.preventDefault(); const m={id:crypto.randomUUID(),nickname:$('nickname').value.trim(),joinDate:$('joinDate').value || new Date().toISOString().slice(0,10),role:$('memberRole').value,memo:$('memberMemo').value,points:0,settlementPoint:0,status:'정상'}; state.members.push(m); addLog('member',m.id,'회원 추가',0); e.target.reset(); render();};
$('memberSearch').oninput=renderMembers;
$('category').onchange=fillReasons;
$('reason').onchange=()=>{$('points').value=$('reason').selectedOptions[0].dataset.points};
$('penaltyForm').onsubmit=e=>{e.preventDefault(); const m=state.members.find(x=>x.id===$('penaltyMember').value); if(!m) return; const p=Number($('points').value); m.points=Math.max(0,(m.points||0)+p); if($('category').value==='정산 관련') m.settlementPoint=Math.max(0,(m.settlementPoint||0)+Math.max(0,p)); addLog('penalty',m.id,`${$('category').value} · ${$('reason').value} · ${$('penaltyMemo').value}`,p); e.target.reset(); fillReasons(); render();};
$('caseForm').onsubmit=e=>{e.preventDefault(); const m=state.members.find(x=>x.id===$('caseMember').value); state.cases.unshift({id:crypto.randomUUID(), memberId:m.id, title:$('caseTitle').value, desc:$('caseDesc').value, vote:$('voteResult').value, at:new Date().toLocaleString('ko-KR')}); addLog('case',m.id,`사건 기록: ${$('caseTitle').value}`,0); e.target.reset(); render();};
window.changeRole=(id, role)=>{const m=state.members.find(x=>x.id===id); if(!m) return; m.role=role; addLog('role',id,`등급 변경: ${role}`,0); save(); render();};
window.quickPenalty=(id)=>{document.querySelector('[data-page="penalty"]').click(); $('penaltyMember').value=id};
window.markKick=(id)=>{const m=state.members.find(x=>x.id===id); if(confirm(`${m.nickname}님을 강퇴완료 처리할까요?`)){m.status='강퇴완료'; addLog('kick',id,'강퇴완료 처리',0); save(); render();}};
$('resetDemo').onclick=()=>{state={members:[{id:crypto.randomUUID(),nickname:'김철수',role:'일반인원',joinDate:'2026-07-01',memo:'샘플 회원',points:2,settlementPoint:0,status:'정상'},{id:crypto.randomUUID(),nickname:'홍길동',role:'부방장',joinDate:'2026-06-20',memo:'경고 대상',points:6,settlementPoint:0,status:'경고'},{id:crypto.randomUUID(),nickname:'이영희',role:'방장',joinDate:'2026-05-10',memo:'정산 지연',points:10,settlementPoint:10,status:'강퇴대상'}],logs:[],cases:[]}; state.members.forEach(m=>addLog('member',m.id,'샘플 데이터 생성',0)); render();};
$('clearAll').onclick=()=>{if(confirm('전체 데이터를 삭제할까요?')){state={members:[],logs:[],cases:[]}; render();}};
$('exportBtn').onclick=()=>{const rows=[['닉네임','등급','입장일','벌점','정산벌점','상태','메모'],...state.members.map(m=>[m.nickname,m.role||'일반인원',m.joinDate,m.points,m.settlementPoint,m.status,m.memo])]; const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n'); const blob=new Blob(['\ufeff'+csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='openmanager_members.csv'; a.click();};
fillCategories(); render();

const $=id=>document.getElementById(id),KEY='futebol_quinta_v1';let s=JSON.parse(localStorage.getItem(KEY)||'null')||{players:[],attendance:[],date:'',history:[],last:null};s.fieldRoster=s.fieldRoster||[];s.fieldHistory=s.fieldHistory||[];const save=()=>{localStorage.setItem(KEY,JSON.stringify(s));render()};const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};const datefmt=d=>new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'});const today=()=>{let d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};if(!s.date)s.date=today();$('dateInput').value=s.date;$('matchDate').textContent=datefmt(s.date);
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));const target=b.dataset.tab;document.querySelectorAll('.tabpage').forEach(x=>x.classList.add('hidden'));if(target==='sorteio'){if(($('matchMode')?.value||'quinta')==='campo')$('campo').classList.remove('hidden');else $('sorteio').classList.remove('hidden')}else $(target).classList.remove('hidden');if(target==='presenca')renderPresence()});
$('matchMode').value=s.matchMode||'quinta';$('gameTab').textContent=$('matchMode').value==='campo'?'CAMPO 11x11':'QUINTA';$('matchMode').onchange=()=>{s.matchMode=$('matchMode').value;localStorage.setItem(KEY,JSON.stringify(s));const field=$('matchMode').value==='campo';$('gameTab').textContent=field?'CAMPO 11x11':'QUINTA';render();$('importList').textContent=field?'IMPORTAR LISTA DE CAMPO':'IMPORTAR LISTA';$('bulkList').placeholder=field?'Futebol campo sexta as 15:30\nGOL Adrian ✅\nLAT Erick\nZAG Sidney\nMEI Lobão ✅\nATAC Gabriel\nRES Samuel':'LISTA FUTEBOL QUINTA AS 21\n1. Gabriel\n2. Julio\n---GOLEIROS---\n1. Nome do goleiro\n---LIMITE---\nLISTA DE FORA\n1. Nome'};
$('dateInput').onchange=e=>{s.date=e.target.value;s.attendance=[];s.last=null;$('result').classList.add('hidden');$('matchDate').textContent=datefmt(s.date);save()};
$('addPlayer').onclick=()=>{let n=$('playerName').value.trim();if(!n)return alert('Digite o nome.');if(s.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))return alert('Jogador já cadastrado.');s.players.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:n,keeper:$('isKeeper').checked});$('playerName').value='';$('isKeeper').checked=false;save()};
function parsePastedList(raw){let section='players',players=[],keepers=[],seen=new Set();const add=(name,isKeeper)=>{name=name.trim().replace(/\s+/g,' ');if(!name)return;let key=name.toLocaleLowerCase('pt-BR');if(seen.has(key))return;seen.add(key);(isKeeper?keepers:players).push({name,keeper:isKeeper})};for(let line of raw.split(/\r?\n/)){let t=line.trim();if(!t)continue;let norm=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();if(/LISTA DE FORA|FORA DA LISTA|RESERVA.*FORA/.test(norm)){section='outside';continue}if(/GOLEIROS?/.test(norm)&&(/[-—_]{2,}/.test(t)||norm==='GOLEIROS')){section='keepers';continue}if(/LIMITE/.test(norm)){section='outside';continue}if(section==='outside')continue;if(/^LISTA\s+FUTEBOL/.test(norm)||/^FUTEBOL DE QUINTA/.test(norm))continue;let name=t.replace(/^\s*\d+\s*[.)-]?\s*/, '').trim();name=name.replace(/^[-–—]+\s*/, '').trim();if(!name||/^[-–—]+$/.test(name))continue;if(section==='keepers')add(name,true);else add(name,false)}return [...players,...keepers]}
$('importList').onclick=()=>{let raw=$('bulkList').value.trim();if(!raw)return alert('Cole a lista completa primeiro.');if($('matchMode').value==='campo'){let parsed=parseFieldList(raw);if(!parsed.length)return alert('Não encontrei posições GOL, LAT, ZAG, MEI, ATAC ou RES.');if(!confirm(`Foram encontrados ${parsed.length} nomes, ${parsed.filter(p=>p.confirmed).length} confirmados. Substituir a lista de campo?`))return;s.fieldRoster=parsed;s.fieldDate=today();$('fieldResult').classList.add('hidden');$('fieldDrawMessage').textContent='';persistField();render();$('fieldImportInfo').textContent=`${parsed.length} nomes importados; ${parsed.filter(p=>p.confirmed).length} vieram confirmados pelo ✅.`;alert('Lista de campo importada! O elenco já aparece abaixo e a presença está disponível na aba PRESENÇA.');return;}let parsed=parsePastedList(raw);if(!parsed.length)return alert('Não encontrei jogadores na lista. Confira os títulos das seções.');let nPlayers=parsed.filter(p=>!p.keeper).length,nKeepers=parsed.filter(p=>p.keeper).length;let msg=`Foram encontrados ${nPlayers} jogadores e ${nKeepers} goleiros.\n\nA lista de fora será ignorada.\n\nDeseja substituir o elenco atual por esta lista?`;if(!confirm(msg))return;s.players=parsed.map((p,i)=>({id:Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),name:p.name,keeper:p.keeper}));s.attendance=[];s.last=null;$('result').classList.add('hidden');save();alert('Lista importada! Agora marque os presentes na aba PRESENÇA.')};
function removePlayer(id){let p=s.players.find(x=>x.id===id);if(p&&confirm('Excluir '+p.name+'?')){s.players=s.players.filter(x=>x.id!==id);s.attendance=s.attendance.filter(x=>x!==id);s.last=null;save()}}
$('clearRoster').onclick=()=>{if($('matchMode').value==='campo'){if(!s.fieldRoster.length)return alert('O elenco de campo já está vazio.');if(confirm('Excluir todos os jogadores da lista de campo? O histórico será mantido.')){s.fieldRoster=[];$('fieldResult').classList.add('hidden');persistField();render();alert('Elenco de campo excluído. Histórico preservado.')}return;}if(!s.players.length)return alert('O elenco já está vazio.');if(confirm('Tem certeza que deseja excluir TODOS os jogadores e goleiros cadastrados? O histórico de sorteios será mantido.')){s.players=[];s.attendance=[];s.last=null;$('result').classList.add('hidden');save();alert('Elenco excluído. O histórico foi preservado.')}}
$('clearHistory').onclick=()=>{if(!s.history.length&&!s.fieldHistory.length)return alert('O histórico já está vazio.');if(confirm('Apagar todo o histórico das duas modalidades? Os elencos e presenças serão mantidos.')){s.history=[];s.fieldHistory=[];s.last=null;$('result').classList.add('hidden');$('fieldResult').classList.add('hidden');save();alert('Histórico das duas modalidades apagado.')}}
function toggle(id,v){s.attendance=v?[...new Set([...s.attendance,id])]:s.attendance.filter(x=>x!==id);s.last=null;save()}
function renderPresence(){const field=$('matchMode')?.value==='campo';$('attendanceList').classList.remove('hidden');$('fieldPresenceList').classList.add('hidden');$('presenceHelp').textContent=field?'Confirme os jogadores do campo. Reservas também podem ser marcados como presentes.':'Marque quem vai jogar nesta quinta-feira.';if(field){$('attendanceList').innerHTML=s.fieldRoster.length?s.fieldRoster.map(p=>`<label class="player"><input class="check" type="checkbox" ${p.confirmed?'checked':''} onchange="fieldConfirm('${p.id}',this.checked)"><span class="name">${esc(p.name)}</span><span class="tag">${esc(p.pos)}</span>${fieldRole(p)==='reserve'?'<span class="tag">RESERVA</span>':''}</label>`).join(''):'<p class="muted">Importe a lista de campo na aba JOGADORES.</p>';}else{$('attendanceList').innerHTML=s.players.map(p=>`<label class="player"><input class="check" type="checkbox" ${s.attendance.includes(p.id)?'checked':''} onchange="toggle('${p.id}',this.checked)"><span class="name">${esc(p.name)}</span>${p.keeper?'<span class="tag keeper">GOLEIRO</span>':''}</label>`).join('')||'<p class="muted">Cadastre jogadores primeiro.</p>';}}
function renderUnifiedHistory(){const q=s.history.map((h,i)=>({type:'quinta',date:h.date,order:i,data:h}));const f=s.fieldHistory.map((h,i)=>({type:'campo',date:h.date,order:i,data:h}));const all=[...q,...f].sort((a,b)=>(b.date||'').localeCompare(a.date||''));$('historyList').innerHTML=all.length?all.map((item)=>{const h=item.data;if(item.type==='quinta')return `<article class="history-item"><div class="history-head"><b>⚽ ${datefmt(h.date)}</b><span class="tag">FUTEBOL DE QUINTA</span></div><div class="history-teams"><section class="history-team blue"><h4>🔵 TIME AZUL</h4>${h.team1.map(p=>`<div class="history-player">${p.keeper?'🧤 ':''}${esc(p.name)}</div>`).join('')}</section><section class="history-team red"><h4>🔴 TIME VERMELHO</h4>${h.team2.map(p=>`<div class="history-player">${p.keeper?'🧤 ':''}${esc(p.name)}</div>`).join('')}</section></div><div class="history-reserves"><b>Reservas:</b> ${h.reserves.map(p=>esc(p.name)).join(' • ')||'Nenhum'}</div></article>`;return `<article class="history-item"><div class="history-head"><b>🏟️ ${datefmt(h.date)}</b><span class="tag">FUTEBOL DE CAMPO 11x11</span></div><div class="history-teams"><section class="history-team blue"><h4>🔵 TIME AZUL</h4>${h.blue.map(p=>`<div class="history-player">${p.role==='keeper'?'🧤 ':''}${esc(p.name)} <small>(${esc(p.pos)})</small></div>`).join('')}</section><section class="history-team red"><h4>🔴 TIME VERMELHO</h4>${h.red.map(p=>`<div class="history-player">${p.role==='keeper'?'🧤 ':''}${esc(p.name)} <small>(${esc(p.pos)})</small></div>`).join('')}</section></div><div class="history-reserves"><b>Reservas:</b> ${h.reserves.map(p=>esc(p.name)).join(' • ')||'Nenhum'}</div></article>`}).join(''):'Nenhuma partida registrada.'}
function render(){const field=$('matchMode')?.value==='campo';renderPresence();if(field){$('rosterCount').textContent=s.fieldRoster.length+' jogadores';$('rosterList').innerHTML=s.fieldRoster.length?s.fieldRoster.map(p=>`<div class="player"><span class="name">${esc(p.name)}</span><span class="tag">${esc(p.pos)}</span>${fieldRole(p)==='reserve'?'<span class="tag">RESERVA</span>':''}<span class="tag ${p.confirmed?'confirmed':''}">${p.confirmed?'PRESENTE':'NÃO CONFIRMADO'}</span><button class="btn danger" style="padding:7px" onclick="removeFieldPlayer('${p.id}')">Excluir</button></div>`).join(''):'<p class="muted">Importe a lista de campo.</p>';}else{$('rosterCount').textContent=s.players.length+' jogadores';$('rosterList').innerHTML=s.players.length?s.players.map(p=>`<div class="player"><span class="name">${esc(p.name)}</span><span class="tag ${p.keeper?'keeper':''}">${p.keeper?'GOLEIRO':'JOGADOR'}</span><button class="btn danger" style="padding:7px" onclick="removePlayer('${p.id}')">Excluir</button></div>`).join(''):'<p class="muted">Cadastre os jogadores.</p>';}$('presentCount').textContent=field?s.fieldRoster.filter(p=>p.confirmed&&fieldRole(p)!=='reserve').length:s.players.filter(p=>s.attendance.includes(p.id)).length;$('keeperCount').textContent=field?s.fieldRoster.filter(p=>p.confirmed&&fieldRole(p)==='keeper').length:s.players.filter(p=>s.attendance.includes(p.id)&&p.keeper).length;$('reserveCount').textContent=field?s.fieldRoster.filter(p=>fieldRole(p)==='reserve').length:(s.last?s.last.reserves.length:'—');$('ruleText').textContent=field?'11x11: 2 goleiros + 20 jogadores de linha confirmados. Reservas ficam fora dos titulares.':(s.players.filter(p=>s.attendance.includes(p.id)&&p.keeper).length>=2?'Goleiros fixos + 6 jogadores de linha por time.':'Sorteio tradicional de quinta-feira.');renderField();renderUnifiedHistory();if(s.last&&!field)show(s.last)}
function show(r){$('result').classList.remove('hidden');$('team1').innerHTML=r.team1.map(p=>`<div class="member ${p.keeper?'goldtxt':''}">${p.keeper?'🧤 ':''}${esc(p.name)}</div>`).join('');$('team2').innerHTML=r.team2.map(p=>`<div class="member ${p.keeper?'goldtxt':''}">${p.keeper?'🧤 ':''}${esc(p.name)}</div>`).join('');$('reserves').innerHTML=r.reserves.map(p=>`<div class="reserve">${esc(p.name)}</div>`).join('')||'Nenhum reserva'}
function draw(){
 let ps=s.players.filter(p=>s.attendance.includes(p.id)),
     ks=ps.filter(p=>p.keeper),
     field=ps.filter(p=>!p.keeper),
     a=[],b=[],res=[];
 if(ks.length>=2){
   let chosen=shuffle(ks).slice(0,2),f=shuffle(field);
   a=[chosen[0],...f.slice(0,6)];
   b=[chosen[1],...f.slice(6,12)];
   res=[...ks.filter(k=>!chosen.includes(k)),...f.slice(12)];
 }else if(ks.length===1){
   // Regra exclusiva do Futebol de Quinta: um time com goleiro + 6;
   // o outro time com 6 jogadores de linha, sem goleiro.
   if(field.length<12)return alert('Com um goleiro, são necessários ao menos 12 jogadores de linha presentes.');
   let f=shuffle(field);
   a=[ks[0],...f.slice(0,6)];
   b=f.slice(6,12);
   res=f.slice(12);
 }else{
   // Sem goleiros: 6 jogadores em cada time; demais ficam na reserva.
   let f=shuffle(field);
   if(f.length<12)return alert('Sem goleiros, são necessários ao menos 12 jogadores presentes.');
   a=f.slice(0,6);
   b=f.slice(6,12);
   res=f.slice(12);
 }
 let r={date:s.date,team1:a,team2:b,reserves:res,keepers:ks.length,rotationGoalkeeper:ks.length===1};
 s.last=r;s.history.push(r);save();show(r);
}
$('drawBtn').onclick=draw;$('newDrawBtn').onclick=()=>{if(confirm('Sortear novamente e substituir o último resultado desta data?')){s.history.pop();s.last=null;draw()}};$('allPresent').onclick=()=>{if($('matchMode').value==='campo'){s.fieldRoster.forEach(p=>p.confirmed=true);persistField();alert('Todos os jogadores, incluindo reservas, foram marcados como presentes.')}else{s.attendance=s.players.map(p=>p.id);save()}};
// Módulo independente de futebol de campo (11x11)
const normalize=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
function parseFieldList(raw){let out=[],seen=new Set();for(const line of raw.split(/\r?\n/)){let t=line.trim();if(!t)continue;let m=t.match(/^(GOL|LAT|ZAG|MEI|ATAC|ME|RES)\s*(.+)$/i);if(!m)continue;let pos=m[1].toUpperCase();if(pos==='ME')pos='MEI';let original=m[2].trim();let confirmed=/✅|☑️|✔️/.test(original);let rest=original.replace(/✅|☑️|✔️/g,'').trim().replace(/\s+/g,' ');if(!rest)continue;let key=rest.toLocaleLowerCase('pt-BR');if(seen.has(key))continue;seen.add(key);out.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:rest,pos,confirmed,role:pos==='RES'?'reserve':pos==='GOL'?'keeper':'field'})}return out}
function fieldRole(p){let pos=String(p.pos||'').toUpperCase();if(pos==='GOL'||p.role==='keeper')return 'keeper';if(pos==='RES'||p.role==='reserve')return 'reserve';return 'field'}

function renderField(){const roster=s.fieldRoster;$('fieldPresent').textContent=roster.filter(p=>p.confirmed&&fieldRole(p)!=='reserve').length;$('fieldKeepers').textContent=roster.filter(p=>p.confirmed&&fieldRole(p)==='keeper').length;$('fieldResCount').textContent=roster.filter(p=>fieldRole(p)==='reserve').length;$('fieldDate').value=s.fieldDate||today();}
window.fieldConfirm=(id,v)=>{let p=s.fieldRoster.find(x=>x.id===id);if(p)p.confirmed=v;persistField()};function persistField(){localStorage.setItem(KEY,JSON.stringify(s));renderField();renderPresence();renderUnifiedHistory();render()}
$('fieldImport').onclick=()=>{let raw=$('fieldBulk').value.trim();if(!raw)return alert('Cole a lista da partida.');let parsed=parseFieldList(raw);if(!parsed.length)return alert('Não encontrei linhas com as siglas GOL, LAT, ZAG, MEI, ATAC ou RES.');if(!confirm(`Encontrei ${parsed.length} nomes, sendo ${parsed.filter(p=>p.confirmed).length} confirmados. Substituir a lista atual de campo?`))return;s.fieldRoster=parsed;$('fieldResult').classList.add('hidden');persistField();$('fieldImportInfo').textContent=`${parsed.length} nomes importados. As confirmações marcadas com ✅ foram identificadas.`};

if($('fieldClear')) $('fieldClear').onclick=()=>{if(s.fieldRoster.length&&confirm('Limpar a lista atual do futebol de campo? O histórico será mantido.')){s.fieldRoster=[];$('fieldBulk').value='';$('fieldResult').classList.add('hidden');persistField()}};
$('fieldDate').onchange=e=>{s.fieldDate=e.target.value;persistField()};
window.montarCampoJK=()=>{
 const msg=$('fieldDrawMessage');
 try {
  const confirmed=s.fieldRoster.filter(p=>p.confirmed===true);
  const confirmedKeepers=confirmed.filter(p=>fieldRole(p)==='keeper');
  const confirmedLine=confirmed.filter(p=>fieldRole(p)==='field');
  msg.textContent=`Verificando: ${confirmedKeepers.length} goleiros e ${confirmedLine.length} jogadores de linha confirmados.`;
  const keepers=shuffle(confirmedKeepers);
  const linePlayers=confirmedLine;
  const reservePlayers=s.fieldRoster.filter(p=>fieldRole(p)==='reserve');
  const otherKeepers=keepers.slice(2);
  if(keepers.length<2){msg.textContent=`Não foi possível montar: há ${keepers.length} goleiro(s) confirmado(s). São necessários 2.`;return;}
  if(linePlayers.length<20){msg.textContent=`Não foi possível montar: há ${linePlayers.length} jogadores de linha confirmados. São necessários 20; faltam ${20-linePlayers.length}.`;return;}
  // Seleciona exatamente 20 jogadores de linha e distribui 10 para cada lado.
  const selected=shuffle(linePlayers).slice(0,20);
  const blueLine=[],redLine=[];
  // Alternância mantém 10 por time sem depender de nomes de posições específicas.
  shuffle(selected).forEach((player,index)=>{(index%2===0?blueLine:redLine).push(player)});
  const blue=[keepers[0],...blueLine];
  const red=[keepers[1],...redLine];
  if(blue.length!==11||red.length!==11){msg.textContent=`Erro interno na montagem: Azul ${blue.length}/11, Vermelho ${red.length}/11.`;return;}
  const used=new Set([...blue,...red].map(p=>p.id));
  const bench=[...reservePlayers,...otherKeepers,...linePlayers.filter(p=>!used.has(p.id))];
  const result={date:s.fieldDate||today(),blue,red,reserves:bench};
  s.fieldHistory=s.fieldHistory||[];
  s.fieldHistory.push(result);
  $('fieldTeamBlue').innerHTML=blue.map(p=>`<div class="member">${fieldRole(p)==='keeper'?'🧤 ':''}${esc(p.name)} <small>(${esc(p.pos||'GOL')})</small></div>`).join('');
  $('fieldTeamRed').innerHTML=red.map(p=>`<div class="member">${fieldRole(p)==='keeper'?'🧤 ':''}${esc(p.name)} <small>(${esc(p.pos||'GOL')})</small></div>`).join('');
  $('fieldReserves').innerHTML=bench.map(p=>`<div class="reserve">${esc(p.name)} <small>(${esc(p.pos||'RES')})</small></div>`).join('')||'Nenhum reserva';
  $('fieldResult').classList.remove('hidden');
  msg.textContent=`Times montados e salvos no histórico! Azul: 1 goleiro + 10 jogadores. Vermelho: 1 goleiro + 10 jogadores.`;
  localStorage.setItem(KEY,JSON.stringify(s));
  renderUnifiedHistory();
 } catch(error) {
  console.error('Erro ao montar futebol de campo:',error);
  msg.textContent='Erro ao montar os times: '+(error&&error.message?error.message:String(error));
 }
};
$('fieldDraw').addEventListener('click',window.montarCampoJK);
window.removeFieldPlayer=id=>{const p=s.fieldRoster.find(x=>x.id===id);if(p&&confirm('Excluir '+p.name+' da lista de campo?')){s.fieldRoster=s.fieldRoster.filter(x=>x.id!==id);persistField();render()}};

renderField();

render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
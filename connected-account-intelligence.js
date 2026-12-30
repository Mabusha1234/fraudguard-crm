(function(){
'use strict';
const $c=id=>document.getElementById(id);
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zar=v=>new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:2}).format(Number(v)||0);
const dateText=v=>{if(!v)return '—';const d=new Date(v);return Number.isNaN(+d)?safe(v):d.toLocaleString('en-ZA')};
const key=(bank,account)=>[bank,account].map(x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'')).join('|');
function init(){
 const nav=$c('nav'),main=document.querySelector('main.main'),footer=$c('appFooter');
 if(!nav||!main||!footer||$c('connectedAccounts'))return;
 const b=document.createElement('button');b.dataset.page='connectedAccounts';b.textContent='◎ Connected account intelligence';
 const anchor=nav.querySelector('[data-page="investigationIntel"]');if(anchor)anchor.after(b);else nav.append(b);
 const section=document.createElement('section');section.className='page';section.id='connectedAccounts';
 section.innerHTML=`<style>
 #connectedAccounts .cai-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:14px 0}
 #connectedAccounts .cai-stat,#connectedAccounts .cai-panel{background:var(--card,#fff);border:1px solid var(--line,#e4e8ef);border-radius:12px;padding:14px;min-width:0}
 #connectedAccounts .cai-num{font-size:23px;font-weight:750;margin:5px 0}
 #connectedAccounts .cai-muted{color:var(--muted,#718096);font-size:12px;line-height:1.5}
 #connectedAccounts .cai-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
 #connectedAccounts .cai-form label{display:block;font-size:12px;margin-bottom:5px;color:var(--muted,#718096)}
 #connectedAccounts .cai-form input,#connectedAccounts .cai-form select{width:100%;min-width:0}
 #connectedAccounts .cai-wide{grid-column:1/-1}
 #connectedAccounts .cai-flow{border:1px solid var(--line,#e4e8ef);border-radius:10px;padding:12px;margin:9px 0}
 #connectedAccounts .cai-arrow{color:var(--muted,#718096);padding:0 7px}
 #connectedAccounts .cai-tag{display:inline-block;border-radius:20px;padding:3px 8px;font-size:11px;background:#eef2f7;margin:2px}
 #connectedAccounts .cai-warning{background:rgba(217,119,6,.09);border:1px solid rgba(217,119,6,.3);border-radius:10px;padding:12px;font-size:13px;line-height:1.5}
 @media(max-width:850px){#connectedAccounts .cai-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#connectedAccounts .cai-form{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:520px){#connectedAccounts .cai-form{grid-template-columns:1fr}#connectedAccounts .cai-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 </style>
 <div class="heading"><div><h1>Connected Account Intelligence</h1><div class="sub">Trace recorded payment legs, cross-reference repeat destinations and document where external-bank visibility ends.</div></div><button class="btn" id="caiRefresh">↻ Refresh analysis</button></div>
 <div class="cai-warning"><b>Data visibility:</b> This prototype analyses records available in the active CLEARVANT workspace and investigator-entered evidence. An outgoing Capitec payment can identify an FNB destination, but it does not reveal activity inside FNB unless that information is separately and lawfully obtained. A link is an investigative lead, not proof of wrongdoing.</div>
 <div class="cai-grid" id="caiStats"></div>
 <div class="grid two" style="margin-top:14px">
  <div class="cai-panel"><h3>Record a payment movement</h3><p class="cai-muted">Add an observed transfer or a subsequent movement supported by an approved source. Use masked account references only.</p>
   <form id="caiForm" class="cai-form">
    <div><label>Customer / account holder</label><select id="caiCustomer"><option value="">External / not yet identified recipient</option></select></div>
    <div><label>Originating bank</label><select id="caiFromBank"><option>Capitec</option><option>FNB</option><option>Standard Bank</option><option>Absa</option><option>Nedbank</option><option>TymeBank</option><option>Other</option></select></div>
    <div><label>Origin account (last 4 digits)</label><input id="caiFromAccount" maxlength="4" inputmode="numeric" placeholder="e.g. 4821"></div>
    <div><label>Destination bank</label><select id="caiToBank"><option>FNB</option><option>Capitec</option><option>Standard Bank</option><option>Absa</option><option>Nedbank</option><option>TymeBank</option><option>Other</option></select></div>
    <div><label>Beneficiary / recipient</label><input id="caiBeneficiary" required maxlength="100" placeholder="Recipient name"></div>
    <div><label>Destination account (last 4 digits)</label><input id="caiToAccount" maxlength="4" inputmode="numeric" placeholder="e.g. 9012"></div>
    <div><label>Amount (ZAR)</label><input id="caiAmount" type="number" min="0.01" step="0.01" required></div>
    <div><label>Transaction date and time</label><input id="caiDate" type="datetime-local" required></div>
    <div><label>Link to previous movement (optional)</label><select id="caiParent"><option value="">No previous movement</option></select></div>
    <div class="cai-wide"><label>Information source / verification status</label><select id="caiSource"><option value="originating">Originating-bank transaction record</option><option value="external">Lawfully obtained external-bank record</option><option value="customer">Customer-supplied statement or document</option><option value="unverified">Unverified lead / analyst note</option></select></div>
    <div class="cai-wide"><label>Reference / evidence note</label><input id="caiEvidence" maxlength="180" placeholder="Transaction reference or linked evidence ID (do not enter credentials)"></div>
    <div class="cai-wide"><button class="btn primary" type="submit">＋ Add movement to investigation trail</button></div>
   </form>
  </div>
  <div class="cai-panel"><h3>Relationship findings</h3><p class="cai-muted">Exact masked account matches are stronger links than beneficiary-name matches. Review every association before drawing conclusions.</p><div id="caiFindings"></div></div>
 </div>
 <div class="cai-panel" style="margin-top:14px"><h3>Linked funds-flow analysis</h3><p class="cai-muted">Measures recorded onward transfers against their linked prior payment. The difference is not an account balance and does not prove funds were retained.</p><div id="caiFlowAnalysis"></div></div><div class="cai-panel" style="margin-top:14px"><div class="heading"><div><h3>Funds movement trail</h3><p class="cai-muted">Each row is a recorded payment leg. External-bank internal activity is not inferred.</p></div><div class="toolbar"><input id="caiSearch" placeholder="Search customer, bank, beneficiary or account" style="max-width:260px"><select id="caiFilter"><option value="all">All source statuses</option><option value="originating">Originating-bank record</option><option value="external">External-bank record</option><option value="customer">Customer supplied</option><option value="unverified">Unverified lead</option></select></div></div><div id="caiFlows"></div></div>
 <div class="cai-panel" style="margin-top:14px"><h3>Cross-reference with existing workspace transactions</h3><p class="cai-muted">Name matches are candidate associations only. Verify account ownership and identifiers using approved source records.</p><div class="tablewrap"><table><thead><tr><th>Existing customer</th><th>Workspace transaction</th><th>Beneficiary match</th><th>Amount</th><th>Assessment</th></tr></thead><tbody id="caiMatches"></tbody></table></div></div>`;
 footer.before(section);
 const customerSelect=$c('caiCustomer');
 function ensureStore(){if(!Array.isArray(data.connectedAccountFlows))data.connectedAccountFlows=[];}
 function sourceLabel(s){return ({originating:'Originating-bank record',external:'External-bank record',customer:'Customer supplied',unverified:'Unverified lead'})[s]||'Unverified';}
 function render(){ensureStore();const flows=data.connectedAccountFlows,customers=data.customers||[];
  customerSelect.innerHTML='<option value="">External / not yet identified recipient</option>'+customers.map(c=>`<option value="${safe(c.id)}">${safe(c.name)} · ${safe(c.id)}</option>`).join('');
  const parent=$c('caiParent'),old=parent.value;parent.innerHTML='<option value="">No previous movement</option>'+flows.map(f=>`<option value="${safe(f.id)}">${safe(f.toBank)} · ${safe(f.beneficiary)} · ${zar(f.amount)}</option>`).join('');if(flows.some(f=>f.id===old))parent.value=old;
  const dests=new Set(flows.map(f=>key(f.toBank,f.toAccount)).filter(k=>!k.endsWith('|'))),repeat=[...dests].filter(k=>flows.filter(f=>key(f.toBank,f.toAccount)===k).length>1).length;
  $c('caiStats').innerHTML=[['Recorded movements',flows.length,'Investigator-recorded payment legs'],['External destinations',dests.size,'Distinct bank / masked account pairs'],['Repeated destinations',repeat,'Same destination observed more than once'],['External-bank records',flows.filter(f=>f.source==='external').length,'Separately obtained and recorded']].map(x=>`<div class="cai-stat"><div class="cai-muted">${x[0]}</div><div class="cai-num">${x[1]}</div><div class="cai-muted">${x[2]}</div></div>`).join('');
  const counts={};flows.forEach(f=>{const k=key(f.toBank,f.toAccount);if(!k.endsWith('|'))(counts[k]??=[]).push(f)});
  const findings=[];Object.entries(counts).filter(([,a])=>a.length>1).forEach(([k,a])=>findings.push(`<div class="cai-flow"><b>Repeated destination account</b><div>${safe(a[0].toBank)} · ••••${safe(a[0].toAccount)}</div><div class="cai-muted">${a.length} recorded payments · ${zar(a.reduce((n,x)=>n+Number(x.amount),0))} combined value. Confirm whether the account holder and purpose are consistent.</div></div>`));
  flows.filter(f=>f.parentId).forEach(f=>{const p=flows.find(x=>x.id===f.parentId);if(p)findings.push(`<div class="cai-flow"><b>Linked onward movement</b><div>${safe(p.beneficiary)} → ${safe(f.beneficiary)}</div><div class="cai-muted">${zar(p.amount)} received in prior leg; ${zar(f.amount)} recorded in subsequent leg. Check timing and whether amounts reconcile.</div></div>`)});
  const linked=flows.filter(f=>f.parentId).map(f=>{const p=flows.find(x=>x.id===f.parentId);if(!p)return null;const siblings=flows.filter(x=>x.parentId===p.id),out=siblings.reduce((n,x)=>n+Number(x.amount||0),0),pct=Number(p.amount)>0?out/Number(p.amount)*100:0,mins=Math.round((new Date(f.date)-new Date(p.date))/60000);return {f,p,out,pct,mins,siblings}}).filter(Boolean);
  $c('caiFlowAnalysis').innerHTML=linked.map(x=>{const timing=x.mins<0?'Timestamp precedes linked receipt':x.mins<60?Math.max(0,x.mins)+' minutes after':Math.round(x.mins/60)+' hours after',note=x.pct>100?'Linked onward amount exceeds the prior recorded payment; other funds may be involved.':x.pct===100?'Recorded linked onward amount equals the prior payment.':'Some of the prior recorded amount is not represented in linked movements; this is not proof of a remaining balance.';return `<div class="cai-flow"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${safe(x.p.fromBank)} → ${safe(x.p.toBank)} → ${safe(x.f.toBank)}</b><b>${zar(x.out)} onward</b></div><div class="cai-muted">${safe(x.p.beneficiary)} → ${safe(x.f.beneficiary)} · ${timing} · ${x.pct.toFixed(1)}% of prior recorded amount</div><div style="height:7px;background:var(--line,#e4e8ef);border-radius:8px;overflow:hidden;margin:8px 0"><div style="height:100%;width:${Math.min(100,Math.max(0,x.pct))}%;background:${x.pct>100?'#d97706':'#2563eb'}"></div></div><div class="cai-muted">Prior leg: ${zar(x.p.amount)} · ${x.siblings.length} linked onward record(s) · ${safe(note)}</div><div class="cai-muted">Sources: ${sourceLabel(x.p.source)} → ${sourceLabel(x.f.source)}</div></div>`}).join('')||'<p class="cai-muted">No linked onward movements yet. Link a new payment to a previous movement to see timing and amount analysis.</p>';
  $c('caiFindings').innerHTML=findings.join('')||'<p class="cai-muted">No repeated destination accounts or linked onward movements recorded yet. Add a movement to begin analysis.</p>';
  const q=($c('caiSearch').value||'').toLowerCase(),filter=$c('caiFilter').value;
  const shown=flows.filter(f=>(filter==='all'||f.source===filter)&&(!q||[f.customerName,f.fromBank,f.toBank,f.beneficiary,f.fromAccount,f.toAccount].join(' ').toLowerCase().includes(q))).sort((a,b)=>new Date(b.date)-new Date(a.date));
  $c('caiFlows').innerHTML=shown.map(f=>`<div class="cai-flow"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${safe(f.customerName||f.customerId)}</b><b>${zar(f.amount)}</b></div><div style="margin:8px 0"><b>${safe(f.fromBank)}</b> <span class="cai-arrow">→</span> <b>${safe(f.toBank)}</b> · ${safe(f.beneficiary)}</div><div class="cai-muted">${dateText(f.date)} · ${sourceLabel(f.source)} · ${f.toAccount?'Destination ••••'+safe(f.toAccount):'Destination account not recorded'}${f.parentId?' · Linked to previous movement':''}</div><div class="cai-muted">${safe(f.evidence||'No reference recorded')} · Record ID: ${safe(f.id)}</div></div>`).join('')||'<p class="cai-muted">No movements match your filters.</p>';
  const matches=[];flows.forEach(f=>(data.transactions||[]).filter(t=>String(t.beneficiary||'').trim().toLowerCase()===String(f.beneficiary||'').trim().toLowerCase()).forEach(t=>matches.push({f,t})));
  $c('caiMatches').innerHTML=matches.map(({f,t})=>`<tr><td>${safe((customers.find(c=>c.id===t.customerId)||{}).name||t.customerId)}</td><td>${safe(t.id)} · ${dateText(t.date)}</td><td>${safe(f.beneficiary)}</td><td>${zar(t.amount)}</td><td><span class="cai-tag">Name-only candidate</span><div class="cai-muted">Not an account-ownership match</div></td></tr>`).join('')||'<tr><td colspan="5">No beneficiary-name candidates found in existing workspace transactions.</td></tr>';
 }
 $c('caiParent').addEventListener('change',()=>{const p=data.connectedAccountFlows?.find(x=>x.id===$c('caiParent').value);if(p){$c('caiFromBank').value=p.toBank;$c('caiFromAccount').value=p.toAccount||'';}});
 $c('caiForm').addEventListener('submit',e=>{e.preventDefault();ensureStore();const parent=data.connectedAccountFlows.find(x=>x.id===$c('caiParent').value),customer=data.customers.find(x=>x.id===$c('caiCustomer').value);const amount=Number($c('caiAmount').value);if(!(amount>0)){alert('Enter a valid positive amount.');return}if(parent){if($c('caiFromBank').value!==parent.toBank){alert('The new movement must originate from the bank that received the linked previous payment.');return}if(parent.toAccount&&$c('caiFromAccount').value&&parent.toAccount!==$c('caiFromAccount').value.replace(/\D/g,'').slice(-4)){alert('The masked origin account does not match the linked previous destination. Check the account reference or remove the link.');return}if(new Date($c('caiDate').value)<new Date(parent.date)){alert('The onward movement cannot be dated before the linked receipt.');return}}const fromAccount=$c('caiFromAccount').value.replace(/\D/g,'').slice(-4),toAccount=$c('caiToAccount').value.replace(/\D/g,'').slice(-4);if($c('caiFromAccount').value&&!fromAccount||$c('caiToAccount').value&&!toAccount){alert('Account references must contain digits only.');return}
  const record={id:'CAF-'+Date.now().toString(36).toUpperCase(),customerId:customer?.id||null,customerName:customer?.name||$c('caiBeneficiary').value.trim(),fromBank:$c('caiFromBank').value,fromAccount,toBank:$c('caiToBank').value,beneficiary:$c('caiBeneficiary').value.trim(),toAccount,amount,date:$c('caiDate').value,source:$c('caiSource').value,evidence:$c('caiEvidence').value.trim(),parentId:parent?.id||null,createdAt:new Date().toISOString()};data.connectedAccountFlows.unshift(record);save();if(typeof log==='function')log('CONNECTED_ACCOUNT_MOVEMENT_ADDED',record.id+' · '+record.fromBank+' to '+record.toBank+' · '+zar(amount));$c('caiForm').reset();$c('caiDate').value=new Date().toISOString().slice(0,16);render();alert('Movement added to the Connected Account Intelligence trail.');
 });
 $c('caiRefresh').addEventListener('click',render);$c('caiSearch').addEventListener('input',render);$c('caiFilter').addEventListener('change',render);
 $c('caiDate').value=new Date().toISOString().slice(0,16);render();
 const original=window.renderAll;if(typeof original==='function'&&!window.__caiWrapped){window.renderAll=function(){original();render()};window.__caiWrapped=true;}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

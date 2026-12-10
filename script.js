
"use strict";

/* FRAUDGUARD CRM - VERSION 1.1
   Fictional portfolio demonstration only.
*/

const DEFAULT_TRANSACTIONS = [
  {id:"TXN1001",customer:"John Smith",amount:45000,averageAmount:8000,risk:"High",status:"Flagged",newBeneficiary:true,transactionsLastHour:6,customerRisk:"High"},
  {id:"TXN1002",customer:"Sarah Jones",amount:2500,averageAmount:5000,risk:"Low",status:"Cleared",newBeneficiary:false,transactionsLastHour:1,customerRisk:"Low"},
  {id:"TXN1003",customer:"David Brown",amount:18000,averageAmount:5000,risk:"Medium",status:"Pending",newBeneficiary:false,transactionsLastHour:3,customerRisk:"Medium"},
  {id:"TXN1004",customer:"Mary Wilson",amount:95000,averageAmount:20000,risk:"High",status:"Escalated",newBeneficiary:true,transactionsLastHour:7,customerRisk:"High"}
];

const DEFAULT_CUSTOMERS = [
  {name:"Michael Adams",ref:"CUS1001",contact:"0710000001",occupation:"Accountant",funds:"Employment",kyc:"Verified",risk:"Low"},
  {name:"Jessica Brown",ref:"CUS1002",contact:"0710000002",occupation:"Business Owner",funds:"Business",kyc:"Pending",risk:"Medium"},
  {name:"Daniel Wilson",ref:"CUS1003",contact:"0710000003",occupation:"Consultant",funds:"Investments",kyc:"Review Required",risk:"High"}
];

function loadData(key,fallback){
  try{
    const value=localStorage.getItem(key);
    if(value){
      const parsed=JSON.parse(value);
      if(Array.isArray(parsed))return parsed;
    }
  }catch(error){console.error("Load error:",key,error);}
  return fallback;
}

let transactions=loadData("fraudTransactions",DEFAULT_TRANSACTIONS);
let customers=loadData("fraudCustomers",DEFAULT_CUSTOMERS);
let investigations=loadData("fraudInvestigations",[]);
let riskAssessments=loadData("fraudRiskAssessments",[]);
let fraudAlerts=loadData("fraudGuardAlerts",[]);

function saveData(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));}
  catch(error){console.error("Save error:",error);alert("Browser storage is unavailable or full.");}
}
function saveTransactions(){saveData("fraudTransactions",transactions);}
function saveCustomers(){saveData("fraudCustomers",customers);}
function saveInvestigations(){saveData("fraudInvestigations",investigations);}
function saveRiskAssessments(){saveData("fraudRiskAssessments",riskAssessments);}
function saveFraudAlerts(){saveData("fraudGuardAlerts",fraudAlerts);}

function money(value){
  return Number(value||0).toLocaleString("en-ZA",{style:"currency",currency:"ZAR",maximumFractionDigits:2});
}
function safe(value){
  return String(value??"").replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c];
  });
}
function riskClass(value){return String(value||"Low").toLowerCase();}
function statusClass(value){return "status-"+String(value||"").toLowerCase().replace(/\s+/g,"-");}
function getTransaction(id){return transactions.find(t=>t.id===id);}

/* NAVIGATION */

function showPage(pageId){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===pageId));
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===pageId));
  const link=document.querySelector('[data-page="'+pageId+'"]');
  if(link)document.getElementById("pageTitle").textContent=link.textContent.trim();
  if(pageId==="alerts"){renderFraudAlerts();updateAlertStatistics();}
}
document.querySelectorAll(".nav-link").forEach(link=>{
  link.addEventListener("click",event=>{
    event.preventDefault();
    showPage(link.dataset.page);
  });
});

/* DASHBOARD */

function renderDashboard(){
  document.getElementById("totalTransactions").textContent=transactions.length;
  document.getElementById("flaggedTransactions").textContent=transactions.filter(t=>["Flagged","Escalated"].includes(t.status)).length;
  document.getElementById("openCases").textContent=transactions.filter(t=>["Flagged","Escalated","Pending","Pending Review"].includes(t.status)).length;
  document.getElementById("highRiskTransactions").textContent=transactions.filter(t=>t.risk==="High").length;

  document.getElementById("dashboardTransactions").innerHTML=transactions.slice(0,5).map(t=>`
    <tr><td>${safe(t.id)}</td><td>${safe(t.customer)}</td><td>${money(t.amount)}</td>
    <td><span class="risk-badge ${riskClass(t.risk)}">${safe(t.risk)}</span></td>
    <td><span class="status-badge ${statusClass(t.status)}">${safe(t.status)}</span></td></tr>
  `).join("")||'<tr><td colspan="5">No transactions available.</td></tr>';

  const counts={
    High:transactions.filter(t=>t.risk==="High").length,
    Medium:transactions.filter(t=>t.risk==="Medium").length,
    Low:transactions.filter(t=>t.risk==="Low").length
  };
  const total=transactions.length||1;
  document.getElementById("riskOverview").innerHTML=Object.entries(counts).map(([name,count])=>`
    <div><div class="risk-line"><span>${name} risk</span><strong>${count}</strong></div>
    <div class="progress"><div class="progress-fill ${name.toLowerCase()}-fill" style="width:${count/total*100}%"></div></div></div>
  `).join("");
}

/* TRANSACTIONS */

function renderTransactions(searchText=""){
  const search=String(searchText).toLowerCase();
  const filtered=transactions.filter(t=>
    t.id.toLowerCase().includes(search)||
    t.customer.toLowerCase().includes(search)||
    t.status.toLowerCase().includes(search)
  );
  document.getElementById("transactionTable").innerHTML=filtered.map(t=>`
    <tr><td>${safe(t.id)}</td><td>${safe(t.customer)}</td><td>${money(t.amount)}</td>
    <td>${money(t.averageAmount)}</td>
    <td><span class="risk-badge ${riskClass(t.risk)}">${safe(t.risk)}</span></td>
    <td><span class="status-badge ${statusClass(t.status)}">${safe(t.status)}</span></td>
    <td><button class="table-btn" onclick="openInvestigation('${safe(t.id)}')">Review</button></td></tr>
  `).join("")||'<tr><td colspan="7">No matching transactions found.</td></tr>';
}
document.getElementById("transactionSearch").addEventListener("input",function(){renderTransactions(this.value);});

/* CSV TEMPLATE, IMPORT AND EXPORT */

const CSV_HEADERS=[
  "id","customer","amount","averageAmount","newBeneficiary",
  "transactionsLastHour","customerRisk","status"
];

function setImportMessage(message,type=""){
  const box=document.getElementById("importMessage");
  box.textContent=message;
  box.className="import-message "+type;
}

function downloadFile(filename,content,type="text/csv;charset=utf-8;"){
  const blob=new Blob(["\uFEFF"+content],{type:type});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

document.getElementById("downloadTemplateButton").addEventListener("click",()=>{
  const sample=[
    CSV_HEADERS.join(","),
    "TXN2001,Alex Morgan,25000,7000,true,5,Medium,Pending",
    "TXN2002,Jamie Taylor,3500,5000,false,1,Low,Cleared"
  ];
  downloadFile("fraudguard-transaction-template.csv",sample.join("\n"));
  setImportMessage("CSV template downloaded. Fill it in and then import it.","success");
});

function csvEscape(value){
  const text=String(value??"");
  return '"'+text.replace(/"/g,'""')+'"';
}

document.getElementById("exportCsvButton").addEventListener("click",()=>{
  if(!transactions.length){
    setImportMessage("There are no transactions to export.","error");
    return;
  }
  const rows=[CSV_HEADERS.join(",")];
  transactions.forEach(t=>{
    rows.push([
      t.id,t.customer,t.amount,t.averageAmount,t.newBeneficiary,
      t.transactionsLastHour,t.customerRisk,t.status
    ].map(csvEscape).join(","));
  });
  downloadFile("fraudguard-transactions-export.csv",rows.join("\n"));
  setImportMessage("Transaction export downloaded successfully.","success");
});

/* CSV parser supports quoted fields and commas inside quoted values. */

function parseCSV(text){
  const rows=[];
  let row=[];
  let field="";
  let quoted=false;

  for(let i=0;i<text.length;i++){
    const char=text[i];
    const next=text[i+1];

    if(char==='"'&&quoted&&next==='"'){
      field+='"';i++;
    }else if(char==='"'){
      quoted=!quoted;
    }else if(char===","&&!quoted){
      row.push(field);field="";
    }else if((char==="\n"||char==="\r")&&!quoted){
      if(char==="\r"&&next==="\n")i++;
      row.push(field);field="";
      if(row.some(value=>value.trim()!==""))rows.push(row);
      row=[];
    }else{
      field+=char;
    }
  }

  row.push(field);
  if(row.some(value=>value.trim()!==""))rows.push(row);
  return rows;
}

function normaliseHeader(value){
  return String(value||"").replace(/^\uFEFF/,"").trim().toLowerCase();
}

function parseBoolean(value){
  const text=String(value||"").trim().toLowerCase();
  if(["true","yes","1","y"].includes(text))return true;
  if(["false","no","0","n"].includes(text))return false;
  return null;
}

function importTransactionsFromCSV(text){
  const rows=parseCSV(text);
  if(rows.length<2)throw new Error("The CSV file has no transaction rows.");

  const headers=rows[0].map(normaliseHeader);
  const required=CSV_HEADERS;
  const missing=required.filter(header=>!headers.includes(header));
  if(missing.length)throw new Error("Missing columns: "+missing.join(", "));

  const index={};
  headers.forEach((header,i)=>index[header]=i);

  const imported=[];
  const errors=[];

  rows.slice(1).forEach((row,rowNumber)=>{
    const line=rowNumber+2;
    const get=key=>String(row[index[key]]??"").trim();

    const id=get("id");
    const customer=get("customer");
    const amount=Number(get("amount"));
    const averageAmount=Number(get("averageamount"));
    const newBeneficiary=parseBoolean(get("newbeneficiary"));
    const transactionsLastHour=Number(get("transactionslasthour"));
    const customerRisk=get("customerrisk");
    const status=get("status")||"Pending";

    if(!id||!customer){
      errors.push("Row "+line+": transaction ID and customer are required.");
      return;
    }
    if(!Number.isFinite(amount)||amount<0||!Number.isFinite(averageAmount)||averageAmount<0){
      errors.push("Row "+line+": amount and averageAmount must be valid non-negative numbers.");
      return;
    }
    if(newBeneficiary===null){
      errors.push("Row "+line+": newBeneficiary must be true or false.");
      return;
    }
    if(!Number.isInteger(transactionsLastHour)||transactionsLastHour<0){
      errors.push("Row "+line+": transactionsLastHour must be a whole number of zero or more.");
      return;
    }
    if(!["Low","Medium","High"].includes(customerRisk)){
      errors.push("Row "+line+": customerRisk must be Low, Medium or High.");
      return;
    }

    imported.push({
      id:id,
      customer:customer,
      amount:amount,
      averageAmount:averageAmount,
      newBeneficiary:newBeneficiary,
      transactionsLastHour:transactionsLastHour,
      customerRisk:customerRisk,
      risk:"Low",
      status:status
    });
  });

  if(errors.length)throw new Error(errors.slice(0,8).join(" "));
  if(!imported.length)throw new Error("No valid transaction records were found.");

  const existingIds=new Set(transactions.map(t=>t.id.toLowerCase()));
  const newRecords=imported.filter(t=>!existingIds.has(t.id.toLowerCase()));
  const duplicates=imported.length-newRecords.length;

  if(!newRecords.length)throw new Error("No new records imported. All transaction IDs already exist.");

  transactions=transactions.concat(newRecords);
  saveTransactions();

  /* Automatically assess every imported transaction. */
  newRecords.forEach(transaction=>{
    const assessment=calculateTransactionRisk(transaction);
    transaction.risk=assessment.risk;

    if(assessment.risk==="High"&&transaction.status==="Cleared"){
      transaction.status="Flagged";
    }

    riskAssessments.push(assessment);
  });

  saveTransactions();
  saveRiskAssessments();
  createAlertsFromAssessments();

  refreshAll();

  return {added:newRecords.length,duplicates:duplicates};
}

document.getElementById("importCsvButton").addEventListener("click",async()=>{
  const input=document.getElementById("csvFileInput");
  const file=input.files[0];

  if(!file){
    setImportMessage("Please choose a CSV file first.","error");
    return;
  }

  if(!file.name.toLowerCase().endsWith(".csv")){
    setImportMessage("Please select a file ending in .csv.","error");
    return;
  }

  try{
    const text=await file.text();
    const result=importTransactionsFromCSV(text);
    setImportMessage(
      result.added+" transaction(s) imported and assessed. "+
      result.duplicates+" duplicate record(s) skipped.",
      "success"
    );
    input.value="";
  }catch(error){
    setImportMessage("Import unsuccessful: "+error.message,"error");
  }
});

/* INVESTIGATIONS */

function renderInvestigations(){
  document.getElementById("investigationTable").innerHTML=transactions.map(t=>`
    <tr><td>${safe(t.id)}</td><td>${safe(t.customer)}</td><td>${money(t.amount)}</td>
    <td><span class="risk-badge ${riskClass(t.risk)}">${safe(t.risk)}</span></td>
    <td><span class="status-badge ${statusClass(t.status)}">${safe(t.status)}</span></td>
    <td><button class="table-btn" onclick="openInvestigation('${safe(t.id)}')">Investigate</button></td></tr>
  `).join("")||'<tr><td colspan="6">No transactions available.</td></tr>';

  document.getElementById("savedInvestigations").innerHTML=investigations.map(item=>`
    <div class="saved-note"><strong>${safe(item.transactionId)} · ${safe(item.outcome)}</strong>
    <p>${safe(item.notes)}</p><small>${safe(item.date)}</small></div>
  `).join("")||'<div class="alert-empty">No investigation notes saved yet.</div>';
}

function openInvestigation(id){
  const t=getTransaction(id);
  if(!t)return;
  document.getElementById("caseTransactionId").value=id;
  document.getElementById("caseSummary").innerHTML=`
    <strong>Transaction:</strong> ${safe(t.id)}<br>
    <strong>Customer:</strong> ${safe(t.customer)}<br>
    <strong>Amount:</strong> ${money(t.amount)}<br>
    <strong>Risk:</strong> ${safe(t.risk)}<br>
    <strong>Status:</strong> ${safe(t.status)}`;
  document.getElementById("caseOutcome").value="";
  document.getElementById("caseNotes").value="";
  document.getElementById("investigationModal").classList.add("open");
}

function closeInvestigation(){document.getElementById("investigationModal").classList.remove("open");}
document.getElementById("closeModalButton").addEventListener("click",closeInvestigation);
document.getElementById("investigationModal").addEventListener("click",event=>{
  if(event.target.id==="investigationModal")closeInvestigation();
});

document.getElementById("caseForm").addEventListener("submit",event=>{
  event.preventDefault();
  const id=document.getElementById("caseTransactionId").value;
  const outcome=document.getElementById("caseOutcome").value;
  const notes=document.getElementById("caseNotes").value.trim();
  const t=getTransaction(id);
  if(!t||!outcome||!notes)return;

  t.status=outcome;
  if(outcome==="Cleared")t.risk="Low";

  investigations.unshift({
    transactionId:id,
    outcome:outcome,
    notes:notes,
    date:new Date().toLocaleString()
  });

  saveTransactions();saveInvestigations();refreshAll();closeInvestigation();
});

/* CUSTOMERS AND KYC */

function renderCustomers(searchText=""){
  const search=String(searchText).toLowerCase();
  const filtered=customers.filter(c=>
    c.name.toLowerCase().includes(search)||
    c.ref.toLowerCase().includes(search)||
    c.kyc.toLowerCase().includes(search)
  );

  document.getElementById("customerTable").innerHTML=filtered.map(c=>`
    <tr><td>${safe(c.ref)}</td><td>${safe(c.name)}</td><td>${safe(c.contact)}</td>
    <td>${safe(c.occupation)}</td><td>${safe(c.funds)}</td>
    <td><span class="status-badge ${statusClass(c.kyc)}">${safe(c.kyc)}</span></td>
    <td><span class="risk-badge ${riskClass(c.risk)}">${safe(c.risk)}</span></td></tr>
  `).join("")||'<tr><td colspan="7">No matching customers.</td></tr>';

  document.getElementById("customerTotal").textContent=customers.length;
  document.getElementById("customerVerified").textContent=customers.filter(c=>c.kyc==="Verified").length;
  document.getElementById("customerPending").textContent=customers.filter(c=>c.kyc==="Pending").length;
  document.getElementById("customerHighRisk").textContent=customers.filter(c=>c.risk==="High").length;
}
document.getElementById("customerSearch").addEventListener("input",function(){renderCustomers(this.value);});

document.getElementById("customerForm").addEventListener("submit",event=>{
  event.preventDefault();
  const customer={
    name:document.getElementById("customerName").value.trim(),
    ref:document.getElementById("customerRef").value.trim(),
    contact:document.getElementById("customerContact").value.trim(),
    occupation:document.getElementById("customerOccupation").value.trim(),
    funds:document.getElementById("customerFunds").value,
    kyc:document.getElementById("customerKYC").value,
    risk:document.getElementById("customerRisk").value
  };

  if(customers.some(c=>c.ref.toLowerCase()===customer.ref.toLowerCase())){
    alert("That customer reference already exists.");return;
  }

  customers.push(customer);
  saveCustomers();
  event.target.reset();
  refreshAll();
  alert("Customer profile added.");
});

/* RISK ENGINE */

function calculateTransactionRisk(t){
  let score=0;
  const reasons=[];

  if(t.averageAmount>0&&t.amount>t.averageAmount*3){
    score+=30;reasons.push("Transaction exceeds three times normal amount.");
  }
  if(t.newBeneficiary){
    score+=20;reasons.push("New beneficiary detected.");
  }
  if(t.transactionsLastHour>=5){
    score+=25;reasons.push("Five or more transactions within one hour.");
  }
  if(t.amount>=50000){
    score+=15;reasons.push("Transaction amount is R50,000 or higher.");
  }
  if(t.customerRisk==="High"){
    score+=10;reasons.push("Customer has a high-risk classification.");
  }

  score=Math.min(score,100);
  const risk=score>=60?"High":score>=30?"Medium":"Low";

  return {transactionId:t.id,score:score,risk:risk,reasons:reasons,date:new Date().toLocaleString()};
}

function saveAssessment(result){
  const index=riskAssessments.findIndex(a=>a.transactionId===result.transactionId);
  if(index>=0)riskAssessments[index]=result;
  else riskAssessments.push(result);

  const t=getTransaction(result.transactionId);
  if(t){
    t.risk=result.risk;
    if(result.risk==="High"&&t.status==="Cleared")t.status="Flagged";
  }
}

function displayRiskResult(result){
  document.getElementById("riskResult").innerHTML=`
    <strong>${safe(result.transactionId)}</strong> scored <strong>${result.score}/100</strong>
    and was classified as <span class="risk-badge ${riskClass(result.risk)}">${safe(result.risk)}</span>.
    ${result.reasons.length?safe(result.reasons.join(" ")):"No configured indicators were triggered."}`;
}

function renderRiskEngine(){
  document.getElementById("riskEngineTable").innerHTML=transactions.map(t=>{
    const a=riskAssessments.find(item=>item.transactionId===t.id);
    return `<tr><td>${safe(t.id)}</td><td>${money(t.amount)}</td>
    <td>${a?a.score+"/100":"Not assessed"}</td>
    <td>${a?`<span class="risk-badge ${riskClass(a.risk)}">${safe(a.risk)}</span>`:"—"}</td>
    <td>${a?safe(a.reasons.join(", ")||"No indicators"):"Awaiting assessment"}</td>
    <td><button class="table-btn" onclick="assessSingleTransaction('${safe(t.id)}')">Assess</button></td></tr>`;
  }).join("")||'<tr><td colspan="6">No transactions available.</td></tr>';

  document.getElementById("assessedCount").textContent=riskAssessments.length;
  document.getElementById("engineHighCount").textContent=riskAssessments.filter(a=>a.risk==="High").length;
  document.getElementById("engineMediumCount").textContent=riskAssessments.filter(a=>a.risk==="Medium").length;
  document.getElementById("engineLowCount").textContent=riskAssessments.filter(a=>a.risk==="Low").length;
}

function assessSingleTransaction(id){
  const t=getTransaction(id);if(!t)return;
  const result=calculateTransactionRisk(t);
  saveAssessment(result);
  saveRiskAssessments();saveTransactions();
  displayRiskResult(result);
  createAlertsFromAssessments();
  refreshAll();
  displayRiskResult(result);
}

function assessAllTransactions(){
  transactions.forEach(t=>saveAssessment(calculateTransactionRisk(t)));
  saveRiskAssessments();saveTransactions();
  createAlertsFromAssessments();
  refreshAll();
  if(riskAssessments.length)displayRiskResult(riskAssessments[riskAssessments.length-1]);
  alert("Risk assessment completed for all transactions.");
}
document.getElementById("assessAllButton").addEventListener("click",assessAllTransactions);

/* FRAUD ALERTS */

function createAlertsFromAssessments(){
  riskAssessments.forEach(a=>{
    if(a.score<60)return;
    const existing=fraudAlerts.find(item=>item.transactionId===a.transactionId);

    if(existing){
      existing.score=a.score;
      existing.reasons=a.reasons;
      existing.priority=a.score>=85?"Critical":"High";
      return;
    }

    fraudAlerts.push({
      id:"ALT-"+a.transactionId,
      transactionId:a.transactionId,
      score:a.score,
      priority:a.score>=85?"Critical":"High",
      status:"New",
      reasons:a.reasons,
      recommendation:"Review the transaction, verify customer activity and beneficiary details, document findings and escalate where appropriate.",
      created:new Date().toLocaleString()
    });
  });
  saveFraudAlerts();renderFraudAlerts();updateAlertStatistics();
}

function renderFraudAlerts(){
  const filter=document.getElementById("alertFilter").value;
  const filtered=fraudAlerts.filter(a=>filter==="All"||a.status===filter);

  document.getElementById("alertTable").innerHTML=filtered.map(a=>`
    <tr><td>${safe(a.id)}</td><td>${safe(a.transactionId)}</td><td>${a.score}/100</td>
    <td><span class="alert-priority ${a.priority.toLowerCase()}">${safe(a.priority)}</span></td>
    <td><span class="alert-status ${a.status.toLowerCase()}">${safe(a.status)}</span></td>
    <td><button class="table-btn" onclick="displayAlertDetails('${safe(a.id)}')">View alert</button></td></tr>
  `).join("")||'<tr><td colspan="6">No alerts match this filter.</td></tr>';
}

function displayAlertDetails(id){
  const a=fraudAlerts.find(item=>item.id===id);if(!a)return;
  const t=getTransaction(a.transactionId);

  document.getElementById("alertDetails").innerHTML=`
    <div class="alert-detail-card"><h4>${safe(a.id)}</h4>
    <div class="alert-detail-line"><strong>Transaction:</strong> ${safe(a.transactionId)}</div>
    <div class="alert-detail-line"><strong>Customer:</strong> ${t?safe(t.customer):"Not available"}</div>
    <div class="alert-detail-line"><strong>Amount:</strong> ${t?money(t.amount):"Not available"}</div>
    <div class="alert-detail-line"><strong>Score:</strong> ${a.score}/100</div>
    <div class="alert-detail-line"><strong>Priority:</strong> ${safe(a.priority)}</div>
    <div class="alert-detail-line"><strong>Status:</strong> ${safe(a.status)}</div>
    <div class="alert-detail-line"><strong>Created:</strong> ${safe(a.created)}</div>
    <div class="alert-explanation"><strong>Risk indicators</strong><br>${a.reasons.map(safe).join("<br>")}</div>
    <div class="alert-explanation"><strong>Recommended action</strong><br>${safe(a.recommendation)}</div>
    <div class="alert-actions">
      ${a.status==="New"?`<button class="primary-btn" onclick="updateAlertStatus('${safe(a.id)}','Acknowledged')">Acknowledge</button>`:""}
      ${a.status!=="Resolved"?`<button class="primary-btn" onclick="updateAlertStatus('${safe(a.id)}','Resolved')">Resolve alert</button>`:""}
    </div></div>`;
}

function updateAlertStatus(id,status){
  const a=fraudAlerts.find(item=>item.id===id);if(!a)return;
  a.status=status;saveFraudAlerts();renderFraudAlerts();updateAlertStatistics();displayAlertDetails(id);
}

function updateAlertStatistics(){
  document.getElementById("newAlertCount").textContent=fraudAlerts.filter(a=>a.status==="New").length;
  document.getElementById("acknowledgedAlertCount").textContent=fraudAlerts.filter(a=>a.status==="Acknowledged").length;
  document.getElementById("resolvedAlertCount").textContent=fraudAlerts.filter(a=>a.status==="Resolved").length;
  document.getElementById("urgentAlertCount").textContent=fraudAlerts.filter(a=>a.priority==="Critical"&&a.status!=="Resolved").length;
}
document.getElementById("alertFilter").addEventListener("change",renderFraudAlerts);
document.getElementById("refreshAlertsButton").addEventListener("click",()=>{
  createAlertsFromAssessments();alert("Alerts refreshed.");
});

/* ENHANCED REPORTS */

function updateReports(){
  const totalValue=transactions.reduce((sum,t)=>sum+Number(t.amount||0),0);
  document.getElementById("reportTotal").textContent=transactions.length;
  document.getElementById("reportValue").textContent=money(totalValue);
  document.getElementById("reportFlagged").textContent=transactions.filter(t=>["Flagged","Escalated","Confirmed Suspicious"].includes(t.status)).length;
  document.getElementById("reportHigh").textContent=transactions.filter(t=>t.risk==="High").length;
  document.getElementById("reportCustomers").textContent=customers.length;
  document.getElementById("reportCases").textContent=investigations.length;

  const total=transactions.length||1;
  const riskCounts={
    High:transactions.filter(t=>t.risk==="High").length,
    Medium:transactions.filter(t=>t.risk==="Medium").length,
    Low:transactions.filter(t=>t.risk==="Low").length
  };

  document.getElementById("reportRiskSummary").innerHTML=Object.entries(riskCounts).map(([name,count])=>`
    <div class="report-bar-row"><span>${name}</span>
    <div class="report-bar-track"><div class="report-bar-fill" style="width:${count/total*100}%"></div></div>
    <strong>${count}</strong></div>
  `).join("");

  const alertCounts={
    New:fraudAlerts.filter(a=>a.status==="New").length,
    Acknowledged:fraudAlerts.filter(a=>a.status==="Acknowledged").length,
    Resolved:fraudAlerts.filter(a=>a.status==="Resolved").length
  };
  const alertTotal=fraudAlerts.length||1;

  document.getElementById("reportAlertSummary").innerHTML=Object.entries(alertCounts).map(([name,count])=>`
    <div class="report-bar-row"><span>${name}</span>
    <div class="report-bar-track"><div class="report-bar-fill" style="width:${count/alertTotal*100}%"></div></div>
    <strong>${count}</strong></div>
  `).join("");

  const highRisk=transactions.filter(t=>t.risk==="High").sort((a,b)=>{
    const scoreA=(riskAssessments.find(x=>x.transactionId===a.id)||{}).score||0;
    const scoreB=(riskAssessments.find(x=>x.transactionId===b.id)||{}).score||0;
    return scoreB-scoreA;
  });

  document.getElementById("reportHighRiskTable").innerHTML=highRisk.slice(0,10).map(t=>{
    const a=riskAssessments.find(x=>x.transactionId===t.id);
    return `<tr><td>${safe(t.id)}</td><td>${safe(t.customer)}</td><td>${money(t.amount)}</td><td>${a?a.score+"/100":"Not assessed"}</td><td><span class="risk-badge high">High</span></td></tr>`;
  }).join("")||'<tr><td colspan="5">No high-risk transactions.</td></tr>';
}

document.getElementById("printReportButton").addEventListener("click",()=>{
  showPage("reports");window.print();
});

/* REFRESH AND START */

function refreshAll(){
  renderDashboard();
  renderTransactions(document.getElementById("transactionSearch").value);
  renderInvestigations();
  renderCustomers(document.getElementById("customerSearch").value);
  renderRiskEngine();
  renderFraudAlerts();
  updateAlertStatistics();
  updateReports();
}

refreshAll();
console.log("FraudGuard CRM v1.1 successfully loaded.");

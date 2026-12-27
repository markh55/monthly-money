'use strict';
const $=id=>document.getElementById(id);
const storageKey='monthly-money-v1:'+location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
const icons={
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-1.9 1.9-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.55V20h-2.68v-.08a1.7 1.7 0 0 0-1.03-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06-1.9-1.9.06-.06A1.7 1.7 0 0 0 7.8 15a1.7 1.7 0 0 0-1.55-1.03H6v-2.68h.08A1.7 1.7 0 0 0 7.63 10a1.7 1.7 0 0 0-.34-1.87l-.06-.06 1.9-1.9.06.06a1.7 1.7 0 0 0 1.87.34A1.7 1.7 0 0 0 12.1 5H15v.08a1.7 1.7 0 0 0 1.03 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06 1.9 1.9-.06.06a1.7 1.7 0 0 0-.34 1.87A1.7 1.7 0 0 0 21 11.1v2.7h-.08A1.7 1.7 0 0 0 19.4 15Z" transform="translate(-1 -1)"/>',
 left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 income:'<path d="M7 6h11v11M18 6 6 18"/>',outgoings:'<path d="M17 18H6V7M6 18 18 6"/>',
 history:'<path d="M3 12a9 9 0 1 1 3 6.7M3 7v5h5M12 7v5l3 2"/>',plus:'<path d="M12 5v14M5 12h14"/>',wallet:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M21 10h-6a2 2 0 0 0 0 4h6M3 8h15"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.list)+'</svg>';}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const categories={income:['Salary','Freelance','Benefits','Other income'],outgoings:['Mortgage / Rent','Council tax','Utilities','Groceries','Transport / Car','Insurance','Phone / Internet','Subscriptions','Debt repayments','Savings','Entertainment','Other']};
const newId=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const currentMonth=()=>{let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
const shift=(m,n)=>{let [y,mo]=m.split('-').map(Number),d=new Date(y,mo-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
const monthName=m=>new Date(Number(m.slice(0,4)),Number(m.slice(5))-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const money=p=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(p/100);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validMonth=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m)&&Number(m.slice(0,4))>=1900;
const intervals={daily:1,weekly:7,'2weekly':14,'3weekly':21,'4weekly':28};
const monthIntervals={monthly:1,'2monthly':2,quarterly:3,halfyearly:6,yearly:12};
const frequencyLabels={daily:'Daily',weekly:'Weekly','2weekly':'Every 2 weeks','3weekly':'Every 3 weeks','4weekly':'Every 4 weeks',monthly:'Monthly','2monthly':'Every 2 months',quarterly:'Quarterly',halfyearly:'Every 6 months',yearly:'Yearly',once:'One-off'};
const frequencyOf=e=>e.frequency||(e.recurring?'monthly':'once');
const needsAnchor=f=>Object.hasOwn(intervals,f)||Object.hasOwn(monthIntervals,f);
const dateUTC=d=>Date.parse(d+'T00:00:00Z');
const dayMs=86400000;
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&validMonth(d.slice(0,7))&&Number.isFinite(dateUTC(d))&&new Date(dateUTC(d)).toISOString().slice(0,10)===d;
const daysInMonth=m=>new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5)),0)).getUTCDate();
const dayInMonth=(m,d)=>m+'-'+String(Math.min(d,daysInMonth(m))).padStart(2,'0');
const monthIndex=m=>Number(m.slice(0,4))*12+Number(m.slice(5,7))-1;
function occurrenceDates(e,m){
 if(e.start>m||(e.end!==null&&e.end<m))return [];
 const f=frequencyOf(e);
 if(f==='once')return e.anchor?(e.anchor.slice(0,7)===m?[e.anchor]:[]):[e.day?dayInMonth(m,e.day):null];
 if(f==='monthly'&&!e.anchor)return [e.day?dayInMonth(m,e.day):null];
 const anchor=e.anchor;
 if(!validDate(anchor)||anchor.slice(0,7)>m)return [];
 if(Object.hasOwn(monthIntervals,f)){
  const delta=monthIndex(m)-monthIndex(anchor.slice(0,7));
  return delta>=0&&delta%monthIntervals[f]===0?[dayInMonth(m,Number(anchor.slice(8,10)))]:[];
 }
 const begin=dateUTC(m+'-01'),end=begin+daysInMonth(m)*dayMs,first=dateUTC(anchor),step=intervals[f]*dayMs;
 const dates=[];
 for(let t=first+Math.max(0,Math.ceil((begin-first)/step))*step;t<end;t+=step)dates.push(new Date(t).toISOString().slice(0,10));
 return dates;
}
let data={version:1,entries:[]},selected=currentMonth(),tab='overview',editing=null,deleteTarget=null,toastTimer;
function validate(obj){
 if(!obj||obj.version!==1||!Array.isArray(obj.entries)||obj.entries.length>10000)throw new Error('Invalid Monthly Money backup.');
 const ids=new Set();
 for(const e of obj.entries){
  if(!e||typeof e.id!=='string'||!e.id||ids.has(e.id)||typeof e.series!=='string'||!e.series||!['income','outgoings'].includes(e.type)||typeof e.name!=='string'||!e.name.trim()||e.name.length>80||!Number.isSafeInteger(e.amount)||e.amount<1||e.amount>10000000000||!categories[e.type].includes(e.category)||!validMonth(e.start)||(e.end!==null&&(!validMonth(e.end)||e.end<e.start))||typeof e.recurring!=='boolean'||(!e.recurring&&e.end!==e.start)||(e.day!==null&&(!Number.isInteger(e.day)||e.day<1||e.day>31)))throw new Error('The backup contains an invalid entry.');
  const f=frequencyOf(e);
  if(!Object.hasOwn(frequencyLabels,f)||e.recurring!==(f!=='once')||(e.anchor!=null&&!validDate(e.anchor))||(needsAnchor(f)&&f!=='monthly'&&!validDate(e.anchor))||(f==='once'&&e.anchor&&e.anchor.slice(0,7)!==e.start))throw new Error('The backup contains an invalid payment frequency or date.');
  ids.add(e.id);
 }
 const bySeries=new Map();
 for(const e of obj.entries){if(!bySeries.has(e.series))bySeries.set(e.series,[]);bySeries.get(e.series).push(e);}
 for(const items of bySeries.values()){items.sort((a,b)=>a.start.localeCompare(b.start));for(let i=1;i<items.length;i++){if(items[i-1].end===null||items[i-1].end>=items[i].start)throw new Error('The backup contains overlapping recurring entries.');}}
 return {version:1,entries:obj.entries.map(e=>({id:e.id,series:e.series,type:e.type,name:e.name,amount:e.amount,category:e.category,day:e.day,recurring:e.recurring,frequency:frequencyOf(e),anchor:e.anchor||null,start:e.start,end:e.end}))};
}
try{const raw=localStorage.getItem(storageKey);if(raw)data=validate(JSON.parse(raw));}catch(e){alert('Saved data could not be loaded. No changes have been made. Restore a valid backup before adding entries.');}
function notify(msg){clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3200);}
function save(entries){try{const next=validate({version:1,entries});localStorage.setItem(storageKey,JSON.stringify(next));data=next;return true;}catch(e){alert('Unable to save data. '+e.message);return false;}}
function active(m=selected){return data.entries.map(e=>{const dates=occurrenceDates(e,m);return {...e,dates,count:dates.length,paymentAmount:e.amount,amount:e.amount*dates.length};}).filter(e=>e.count>0).sort((a,b)=>(a.dates[0]||'9999') .localeCompare(b.dates[0]||'9999')||a.name.localeCompare(b.name));}
function sums(m=selected){const rows=active(m);let income=0,outgoings=0;for(const e of rows){if(e.type==='income')income+=e.amount;else outgoings+=e.amount;}return {income,outgoings,net:income-outgoings,rows};}
function changeMonth(m){if(!validMonth(m))return;selected=m;render();}
function setTab(t){tab=t;render();window.scrollTo({top:0,behavior:'instant'});}
function dateLabel(e){
 const dates=e.dates.filter(Boolean);
 if(!dates.length)return '';
 const days=dates.map(d=>Number(d.slice(8,10)));
 if(days.length>6)return ' · '+days.length+' payments';
 return ' · '+days.join(', ')+' '+monthName(selected).split(' ')[0];
}
function row(e){return '<button class="entry" data-edit="'+esc(e.id)+'"><span class="entry-icon '+(e.type==='outgoings'?'out':'')+'">'+icon(e.type)+'</span><span class="entry-info"><strong>'+esc(e.name)+'</strong><small>'+esc(e.category)+' · '+frequencyLabels[frequencyOf(e)]+dateLabel(e)+'</small>'+(e.count>1?'<small>'+e.count+' × '+money(e.paymentAmount)+'</small>':'')+'</span><span class="entry-amount">'+money(e.amount)+'</span>'+icon('right')+'</button>';}
function empty(title,message){return '<div class="empty">'+icon('list')+'<strong>'+title+'</strong>'+message+'</div>';}
function addBtn(type,cls='primary'){return '<button class="'+cls+'" data-add="'+type+'">'+icon('plus')+' Add '+(type==='income'?'income':'outgoing')+'</button>';}
function summaryMetric(title,val,type){return '<div class="metric"><div class="metric-label">'+icon(type)+title+'</div><strong>'+money(val)+'</strong></div>';}
function overview(){const {income,outgoings,net,rows}=sums();const percent=income?Math.round(outgoings/income*100):0;let grouped={};rows.filter(e=>e.type==='outgoings').forEach(e=>grouped[e.category]=(grouped[e.category]||0)+e.amount);
 const breakdown=Object.entries(grouped).sort((a,b)=>b[1]-a[1]).map(([cat,amount])=>'<div class="category-row"><div class="category-label"><span>'+esc(cat)+'</span><strong>'+money(amount)+'</strong></div><div class="category-bar"><div style="width:'+Math.round(amount/outgoings*100)+'%"></div></div></div>').join('');
 const desc=income?percent+'% of income allocated':outgoings?'No income added':'Add your income and bills';
 return '<section class="balance"><div class="balance-top">'+icon('wallet')+' Available after outgoings</div><h1 class="'+(net<0?'negative':'')+'">'+money(net)+'</h1><div class="bar" role="progressbar" aria-label="Income allocated" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,percent)+'"><div style="width:'+Math.min(100,percent)+'%"></div></div><div class="bar-caption"><span>'+desc+'</span><span>'+(income?Math.max(0,100-percent)+'% left':'')+'</span></div></section><div class="summary-grid">'+summaryMetric('Total income',income,'income')+summaryMetric('Total outgoings',outgoings,'outgoings')+'</div><div class="actions">'+addBtn('income')+addBtn('outgoings','secondary')+'</div><div class="section-head"><h2>Outgoings breakdown</h2><button data-go="outgoings">View all</button></div><div class="panel">'+(breakdown||empty('No outgoings yet','Add bills and expenses to see your breakdown.'))+'</div><div class="section-head"><h2>This month’s entries</h2></div><div class="panel">'+(rows.map(row).join('')||empty('Nothing added yet','Your income and spending will appear here.'))+'</div>';
}
function typePage(type){const {rows,...totals}=sums();const list=rows.filter(e=>e.type===type);const title=type==='income'?'Income':'Outgoings';const recurring=list.filter(e=>e.recurring),once=list.filter(e=>!e.recurring);
 return '<h1 class="page-title">'+title+'</h1><div class="page-total"><span>Total '+title.toLowerCase()+'</span><strong>'+money(totals[type])+'</strong></div>'+addBtn(type,'primary full')+'<div class="section-head"><h2>Recurring payments</h2></div><div class="panel">'+(recurring.map(row).join('')||empty('No recurring entries','Recurring entries appear in the months they are due.'))+'</div><div class="section-head"><h2>One-off entries</h2></div><div class="panel">'+(once.map(row).join('')||empty('No one-off entries','These only apply to the selected month.'))+'</div>';
}
function history(){const months=[];let start=selected;for(let i=0;i<12;i++){const m=shift(start,-i);if(validMonth(m))months.push(m);}return '<h1 class="page-title">Monthly history</h1><div class="panel">'+months.map(m=>{const s=sums(m);return '<button class="history-row" data-month="'+m+'"><span><strong>'+monthName(m)+'</strong><small>'+money(s.income)+' in · '+money(s.outgoings)+' out</small></span><span class="net '+(s.net<0?'negative':'')+'">'+money(s.net)+'<small>Remaining</small></span></button>';}).join('')+'</div>';}
function settings(){return '<h1 class="page-title">Settings</h1><div class="panel"><div class="settings-row"><h3>Back up your data</h3><p>Download a copy of your entries. Keep this file somewhere private, because it contains your financial information.</p><button class="primary" id="backupButton">Download backup</button></div><div class="settings-row"><h3>Restore a backup</h3><p>Replace the data on this device with a previously downloaded backup.</p><button class="secondary" id="restoreButton">Choose backup file</button></div><div class="settings-row"><h3>Install on your phone</h3><p>On iPhone, open the hosted app in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome and choose Install app or Add to Home screen.</p></div><div class="settings-row"><h3>Privacy</h3><p>Entries are saved in this browser on this device. No bank connection, account, analytics or server storage. Clearing site data may erase your entries. Back up regularly.</p></div></div>';}
function render(){
 $('monthButton').textContent=monthName(selected);$('monthInput').value=selected;
 $('monthHint').textContent=selected===currentMonth()?'Current month':'Tap to choose a month';
 document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 $('view').innerHTML=tab==='overview'?overview():tab==='history'?history():tab==='settings'?settings():typePage(tab);
 $('prevMonth').disabled=selected==='1900-01';$('nextMonth').disabled=selected==='9999-12';
}
$('prevMonth').onclick=()=>changeMonth(shift(selected,-1));$('nextMonth').onclick=()=>changeMonth(shift(selected,1));
$('monthButton').onclick=()=>{let el=$('monthInput');try{el.showPicker();}catch{let value=prompt('Enter month (YYYY-MM)',selected);if(validMonth(value))changeMonth(value);}};
$('monthInput').onchange=e=>changeMonth(e.target.value);$('settingsShortcut').onclick=()=>setTab('settings');
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
$('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.add)openForm(b.dataset.add);else if(b.dataset.edit)openForm(null,b.dataset.edit);
 else if(b.dataset.go)setTab(b.dataset.go);else if(b.dataset.month){selected=b.dataset.month;setTab('overview');}
 else if(b.id==='backupButton'){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='monthly-money-backup-'+currentMonth()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup downloaded');}
 else if(b.id==='restoreButton')$('restoreInput').click();
});
function fillCategories(value){$('entryCategory').innerHTML=categories[$('entryType').value].map(c=>'<option>'+esc(c)+'</option>').join('');if(value&&categories[$('entryType').value].includes(value))$('entryCategory').value=value;}
function legacyDate(e){
 if(!e)return selected+'-01';
 let m=e.start;
 if(e.day&&frequencyOf(e)==='monthly'){
  while(daysInMonth(m)<e.day&&m>'1900-01')m=shift(m,-1);
 }
 return dayInMonth(m,e.day||1);
}
const chosenFrequency=()=>$('repeatAutomatically').checked?$('entryRepeat').value:'once';
function formHelp(){
 const f=chosenFrequency();
 $('repeatField').hidden=f==='once';
 $('anchorLabel').textContent=f==='once'?'Payment date':'First payment date';
 const onlyThis=editing&&editing.recurring&&$('entryScope').value==='month';
 $('formHelp').textContent=(onlyThis?'Changes apply to all scheduled payments in this month only. Other months stay unchanged. ': '')+(f==='monthly'?'Automatically repeats on the same date each month until you change or stop it. Shorter months use the last day.':f==='once'?'Applies only to the date you choose.':'Automatically repeats from the chosen date. The tracker calculates each payment due in the selected month.');
}
function openForm(type,id){
 editing=id?data.entries.find(e=>e.id===id):null;
 $('entryForm').reset();$('formTitle').textContent=editing?'Edit entry':'Add '+(type==='income'?'income':'outgoing');$('formMonth').textContent=monthName(selected);
 $('entryType').value=editing?.type||type;$('entryName').value=editing?.name||'';$('entryAmount').value=editing?(editing.amount/100).toFixed(2):'';
 $('repeatAutomatically').checked=!editing||editing.recurring;$('entryRepeat').value=editing?.recurring?frequencyOf(editing):'monthly';$('entryAnchor').value=editing?.anchor||legacyDate(editing);fillCategories(editing?.category);$('scopeField').hidden=!editing?.recurring;$('entryScope').value='future';$('deleteEntry').hidden=!editing;formHelp();$('entryDialog').showModal();
}
$('entryType').onchange=()=>fillCategories();$('entryRepeat').onchange=formHelp;$('repeatAutomatically').onchange=formHelp;$('entryScope').onchange=formHelp;
function editEntries(target, replacement, future){
 let list=[];
 for(const e of data.entries){
  if(e.series!==target.series){list.push(e);continue;}
  if(future){
   if(e.end!==null&&e.end<selected)list.push(e);
   else if(e.start<selected)list.push({...e,end:shift(selected,-1)});
  }else if(e.id!==target.id)list.push(e);
  else{
   if(e.start<selected)list.push({...e,end:shift(selected,-1)});
   if(e.end===null||e.end>selected)list.push({...e,id:newId(),start:shift(selected,1)});
  }
 }
 if(replacement)list.push(replacement);
 return list;
}
$('entryForm').onsubmit=e=>{
 e.preventDefault();
 const name=$('entryName').value.trim();if(!name){$('entryName').setCustomValidity('Enter a name');$('entryName').reportValidity();return;}
 const frequency=chosenFrequency();
 const recurring=frequency!=='once',anchor=$('entryAnchor').value;
 if(!validDate(anchor)){alert('Please choose a valid payment date.');return;}
 const anchorMonth=anchor.slice(0,7);
 const onlyThis=editing?.recurring&&$('entryScope').value==='month';
 if(onlyThis&&anchorMonth>selected){alert('Choose a date that is on or before the selected month.');return;}
 if(onlyThis&&!recurring&&anchorMonth!==selected){alert('Choose a payment date in the selected month.');return;}
 const replaceFuture=!!editing&&!onlyThis&&(editing.recurring||recurring);
 const start=(!editing||!recurring)?anchorMonth:selected;
 if(editing&&editing.recurring&&!recurring&&start<selected){alert('Choose a date in the selected month or later.');return;}
 const movingOneOff=!!editing&&!recurring&&start!==selected;
 const record={id:newId(),series:movingOneOff?newId():(editing?.series||newId()),type:$('entryType').value,name,amount:Math.round(Number($('entryAmount').value)*100),day:null,category:$('entryCategory').value,recurring,frequency,anchor,start,end:recurring&&!onlyThis?null:start};
 if(onlyThis&&occurrenceDates(record,selected).length===0){alert('There are no scheduled payments in the selected month with this date.');return;}
 const list=editing?editEntries(editing,record,replaceFuture):[...data.entries,record];
 if(save(list)){$('entryDialog').close();if(!editing||movingOneOff||(!onlyThis&&anchorMonth>selected))selected=anchorMonth;render();notify('Entry saved');}
};
$('entryName').oninput=()=>$('entryName').setCustomValidity('');
$('deleteEntry').onclick=()=>{deleteTarget=editing;$('entryDialog').close();$('deleteHelp').textContent=deleteTarget.recurring?'Choose whether to remove all payments this month or stop the recurring entry from '+monthName(selected)+'.':'This will remove the entry from '+monthName(selected)+'.';$('deleteFuture').hidden=!deleteTarget.recurring;$('deleteDialog').showModal();};
function deleteRecord(future){if(deleteTarget&&save(editEntries(deleteTarget,null,future))){$('deleteDialog').close();render();notify('Entry deleted');}}
$('deleteMonth').onclick=()=>deleteRecord(false);$('deleteFuture').onclick=()=>deleteRecord(true);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('restoreInput').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>5000000)throw Error('Backup is too large.');const backup=validate(JSON.parse(await file.text()));if(confirm('Replace all current entries with this backup? This cannot be undone.')&&save(backup.entries)){render();notify('Backup restored');}}catch(err){alert('Could not restore backup: '+err.message);}};
render();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

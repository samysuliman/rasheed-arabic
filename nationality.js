/* Optional nationality, shared by all registrations and reports. */ 
(function(){
'use strict';
const codes=["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW","ZZ"];
const ar=new Intl.DisplayNames(['ar'],{type:'region'}),en=new Intl.DisplayNames(['en'],{type:'region'});
const label=(code, bilingual=false)=>!code?'غير مسجلة':code==='ZZ'?'أفضل عدم الإفصاح'+(bilingual?' | Prefer not to disclose':''):ar.of(code)+(bilingual?' | '+en.of(code):'');

const order=codes.filter(v=>v!=='ZZ').sort((a,b)=>ar.of(a).localeCompare(ar.of(b),'ar'));
function populate(select,mode='registration'){
 if(!select)return;const selected=select.value;
 select.replaceChildren(new Option(mode==='filter'?'الكل':mode==='admin'?'غير مسجلة':'اختر الجنسية | Select nationality',''));
 if(mode==='filter')select.add(new Option('غير مسجلة','UNKNOWN'));
 for(const c of order)select.add(new Option(label(c,mode==='registration'),c));
 // Preserve old records; no new registration can select ZZ.
 if(mode!=='registration')select.add(new Option(label('ZZ'),'ZZ'));
 select.value=selected;
}
const normalize=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0300-\u036f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim();
const countries=order.map(code=>({code,ar:ar.of(code),en:en.of(code),label:label(code,true),keys:[ar.of(code),en.of(code),code].map(normalize)}));
const enhanced=new WeakMap();
function enhance(select){
 if(enhanced.has(select))return;
 const holder=document.createElement('div');holder.className='rn-search-wrap';
 holder.style.cssText='position:relative;width:100%;max-width:100%;box-sizing:border-box';
 const input=document.createElement('input');input.type='text';input.id='rnNationalitySearch';input.required=true;input.autocomplete='off';input.spellcheck=false;input.placeholder='اكتب أول حرف من الجنسية | Search nationality';
 input.style.cssText='display:block;width:100%;max-width:100%;box-sizing:border-box;padding:12px;border:1px solid #bbd5e0;border-radius:11px;font:inherit;background:#fff';
 input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls','rnNationalityList');
 const list=document.createElement('div');list.id='rnNationalityList';list.setAttribute('role','listbox');list.hidden=true;
 list.style.cssText='position:absolute;inset-inline:0;top:100%;margin-top:4px;max-height:230px;overflow-y:auto;overscroll-behavior:contain;background:white;border:1px solid #b6d1d4;border-radius:10px;box-shadow:0 8px 22px #25445226;z-index:1000';
 select.before(holder);holder.append(input,list);select.hidden=true;select.style.display='none';select.required=false;const cap=document.querySelector('label[for="'+select.id+'"]');if(cap)cap.htmlFor=input.id;
 let matches=[],active=-1;const invalidMessage='يرجى اختيار الجنسية من القائمة | Select a nationality from the list';
 const validate=()=>input.setCustomValidity(select.value?'':invalidMessage);
 function show(){list.hidden=false;input.setAttribute('aria-expanded','true')}
 function close(){list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1}
 function highlight(i){active=i;input.removeAttribute('aria-activedescendant');Array.from(list.children).forEach((b,j)=>{const on=j===i;if(b.getAttribute('role')==='option'){b.setAttribute('aria-selected',String(on));b.style.background=on?'#e4f2f1':'#fff'}});const el=list.children[i];if(el&&el.id){input.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'})}}
 function choose(code){const row=countries.find(x=>x.code===code);if(!row)return;select.value=row.code;input.value=row.label;validate();close();select.dispatchEvent(new Event('change',{bubbles:true}))}
 function render(query=''){const q=normalize(query);matches=countries.filter(c=>!q||c.keys.some(k=>k.includes(q))).sort((a,b)=>Number(!a.keys.some(k=>k.startsWith(q)))-Number(!b.keys.some(k=>k.startsWith(q))));list.replaceChildren();active=-1;input.removeAttribute('aria-activedescendant');
 if(!matches.length){const msg=document.createElement('div');msg.style.padding='12px';msg.textContent='لا توجد نتائج مطابقة | No matching nationalities';list.append(msg)}
 matches.forEach((row,i)=>{const opt=document.createElement('div');opt.id='rn-nationality-option-'+row.code;opt.setAttribute('role','option');opt.setAttribute('aria-selected','false');opt.textContent=row.label;opt.style.cssText='padding:10px 12px;cursor:pointer;line-height:1.5;border-bottom:1px solid #edf3f3;background:#fff';opt.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});opt.addEventListener('click',()=>{choose(row.code);input.focus()});list.append(opt)});show();}
 input.addEventListener('focus',()=>{if(!select.value)render(input.value)});
 input.addEventListener('click',()=>{if(list.hidden)render(select.value?'':input.value)});
 input.addEventListener('input',()=>{select.value='';validate();render(input.value)});
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.hidden)render(select.value?'':input.value);if(matches.length)highlight(e.key==='ArrowDown'?Math.min(active+1,matches.length-1):active<0?matches.length-1:Math.max(0,active-1))}else if(e.key==='Enter'&&!list.hidden){e.preventDefault();if(matches.length)choose(matches[active<0?0:active].code)}else if(e.key==='Escape'){close();e.preventDefault()}else if(e.key==='Tab'){close()}});
 input.addEventListener('blur',()=>{if(select.value){const row=countries.find(x=>x.code===select.value);if(row)input.value=row.label}validate()});document.addEventListener('pointerdown',e=>{if(!holder.contains(e.target))close()});
 input.addEventListener('invalid',()=>{if(!select.value)render(input.value)});
 select.form?.addEventListener('reset',()=>setTimeout(()=>{input.value='';select.value='';validate();close()},0));
 enhanced.set(select,{input,choose});if(select.value)choose(select.value);else validate();
}
function setValue(code){const select=document.getElementById('rnNationality');if(!select||!order.includes(code))return;select.value=code;enhanced.get(select)?.choose(code)}
const value=()=>document.getElementById('rnNationality')?.value||null;
const matches=(row,filter)=>!filter||(filter==='UNKNOWN'?!row.nationality:row.nationality===filter);
async function attach(rows,quiz=null){
 try{const data=await Rasheed.rpc('rasheed_quiz_nationalities',{p_quiz_code:quiz});const vals=new Map(data.map(v=>[v.submission_id,v.nationality]));rows.forEach(r=>r.nationality=vals.get(r.id)||null);return true;}
 catch(e){console.warn('Nationality unavailable',e);rows.forEach(r=>r.nationality=null);return false;}
}
const include=()=>!!document.getElementById('rnExport')?.checked;

function init(){for(const s of document.querySelectorAll('select[data-rn]')){populate(s,s.dataset.rn);if(s.dataset.rn==='registration')enhance(s);}}
window.RasheedNationality={label,populate,value,setValue,matches,attach,include};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
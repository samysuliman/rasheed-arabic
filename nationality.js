/* Optional nationality, shared by all registrations and reports. */ 
(function(){
'use strict';
const codes=["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW","ZZ"];
const ar=new Intl.DisplayNames(['ar'],{type:'region'}),en=new Intl.DisplayNames(['en'],{type:'region'});
const label=(code, bilingual=false)=>!code?'غير مسجلة':code==='ZZ'?'أفضل عدم الإفصاح'+(bilingual?' | Prefer not to disclose':''):ar.of(code)+(bilingual?' | '+en.of(code):'');
function populate(select,mode='registration'){
 if(!select)return;const selected=select.value;
 select.replaceChildren(new Option(mode==='filter'?'الكل':mode==='admin'?'غير مسجلة':'استخدام الجنسية المسجلة إن وجدت | Use saved nationality if available',''));
 if(mode==='filter')select.add(new Option('غير مسجلة','UNKNOWN'));
 for(const c of codes.filter(v=>v!=='ZZ').sort((a,b)=>ar.of(a).localeCompare(ar.of(b),'ar')))select.add(new Option(label(c,mode==='registration'),c));
 select.add(new Option(label('ZZ',mode==='registration'),'ZZ'));select.value=selected;
}
const value=()=>document.getElementById('rnNationality')?.value||null;
const matches=(row,filter)=>!filter||(filter==='UNKNOWN'?!row.nationality:row.nationality===filter);
async function attach(rows,quiz=null){
 try{const data=await Rasheed.rpc('rasheed_quiz_nationalities',{p_quiz_code:quiz});const vals=new Map(data.map(v=>[v.submission_id,v.nationality]));rows.forEach(r=>r.nationality=vals.get(r.id)||null);return true;}
 catch(e){console.warn('Nationality unavailable',e);rows.forEach(r=>r.nationality=null);return false;}
}
const include=()=>!!document.getElementById('rnExport')?.checked;
function init(){for(const s of document.querySelectorAll('select[data-rn]'))populate(s,s.dataset.rn);}
window.RasheedNationality={label,populate,value,matches,attach,include};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
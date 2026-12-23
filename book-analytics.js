/* Rasheed Bookstore: anonymous activity counts, not Lulu purchases. */
(function(){
  'use strict';
  var key='sb_publishable_3eJET0uhZw4D4DowMK13fQ_oWK3PdIQ';
  var endpoint='https://wcyamoqmpwpribsgspjn.supabase.co/rest/v1/rasheed_book_events';
  var page=location.pathname.split('/').pop();
  var pages={'library.html':'library','arabic-letters.html':'arabic-letters','letter-stories-part-2.html':'letter-stories-part-2'};
  var current=pages[page];
  if(!current)return;
  var source=current==='library'?'library':'book_page';
  function track(book,event){
    return fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({book_code:book,event_type:event,source:source}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.ok}).catch(function(){return false});
  }
  var cacheKey='rasheed_book_view_'+current, now=Date.now(), recent=false;
  try{recent=now-Number(sessionStorage.getItem(cacheKey)||0)<30*60*1000}catch(e){}
  if(!recent)track(current,'view').then(function(ok){if(ok)try{sessionStorage.setItem(cacheKey,String(now))}catch(e){}});
  function clicked(e){
    if(!e.isTrusted || (e.type==='auxclick' && e.button!==1))return;
    var a=e.target.closest && e.target.closest('a[href]');
    if(!a)return;
    var url;try{url=new URL(a.href,location.href)}catch(err){return}
    var book=null,kind=null;
    if(url.hostname==='www.lulu.com'||url.hostname==='lulu.com'){
      if(/product-84gdpyv\.html$/.test(url.pathname))book='arabic-letters';
      if(/product-7k2dzk9\.html$/.test(url.pathname))book='letter-stories-part-2';
      kind='buy_click';
    }else if(url.hostname==='samysuliman.github.io'){
      if(/\/rasheed-series-arabic-letters\.pdf$/.test(url.pathname))book='arabic-letters';
      if(/\/letter-stories-part-2\.pdf$/.test(url.pathname))book='letter-stories-part-2';
      kind='preview_click';
    }
    if(book&&kind)track(book,kind);
  }
  document.addEventListener('click',clicked,true);
  document.addEventListener('auxclick',clicked,true);
})();

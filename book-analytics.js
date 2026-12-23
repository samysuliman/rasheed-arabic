/* Rasheed: dynamic public library catalog and anonymous activity; never actual purchases. */
(function(){
  'use strict';
  const key='sb_publishable_3eJET0uhZw4D4DowMK13fQ_oWK3PdIQ';
  const endpoint='https://wcyamoqmpwpribsgspjn.supabase.co/rest/v1/rasheed_book_events';
  const validCode=code=>/^(?:arabic-letters|letter-stories-part-2|book-[a-z0-9][a-z0-9-]{0,63})$/.test(code||'');
  const titleOf=card=>(card.dataset.bookTitle||card.querySelector('h3 .ar')?.textContent||card.querySelector('h3')?.textContent||card.querySelector('img[alt]')?.alt||'').trim();
  function hash(s){let n=2166136261;for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619)}return (n>>>0).toString(36)}
  function codeForCard(card,base){
    if(validCode(card.dataset.bookCode))return card.dataset.bookCode;
    const title=titleOf(card);if(!title)return null;
    const src=card.querySelector('.cover img,img[alt]')?.getAttribute('src');
    let slug='';
    if(src)try{slug=decodeURIComponent(new URL(src,base).pathname.split('/').pop()).replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,64)}catch(e){}
    return 'book-'+(slug||'title-'+hash(title));
  }
  function eventForLink(a,base){
    let url;try{url=new URL(a.getAttribute('href'),base)}catch(e){return null}
    if(url.protocol!=='https:')return null;
    if(['www.lulu.com','lulu.com'].includes(url.hostname)&&/\/product-[a-z0-9]+\.html$/i.test(url.pathname))return 'buy_click';
    if(a.matches('.preview,.sample,[data-book-action="preview"]')&&url.hostname==='samysuliman.github.io'&&/\.pdf$/i.test(url.pathname))return 'preview_click';
    return null;
  }
  function catalog(doc,base){
    const seen=new Set(), results=[];
    for(const card of doc.querySelectorAll('main article')){
      const code=codeForCard(card,base),title=titleOf(card);
      if(!code||!title||seen.has(code))continue;
      seen.add(code);
      const available=Array.from(card.querySelectorAll('a[href]')).some(a=>eventForLink(a,base)==='buy_click');
      results.push({code,title,available});
    }
    return results;
  }
  window.RasheedBookCatalog={catalog,codeForCard,eventForLink,validCode};
  const page=location.pathname.split('/').pop();
  const isLibrary=page==='library.html';
  const explicit=document.querySelector('meta[name="rasheed-book-code"]')?.content;
  const current=isLibrary?'library':validCode(explicit)?explicit:null;
  if(!current)return;
  const source=isLibrary?'library':'book_page';
  function track(book,event){
    if(book!=='library'&&!validCode(book))return Promise.resolve(false);
    return fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({book_code:book,event_type:event,source}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.ok).catch(()=>false);
  }
  const cacheKey='rasheed_book_view_'+current,now=Date.now();let recent=false;
  try{recent=now-Number(sessionStorage.getItem(cacheKey)||0)<30*60*1000}catch(e){}
  if(!recent)track(current,'view').then(ok=>{if(ok)try{sessionStorage.setItem(cacheKey,String(now))}catch(e){}});
  function clicked(e){
    if(!e.isTrusted||(e.type==='auxclick'&&e.button!==1))return;
    const a=e.target.closest?.('a[href]');if(!a)return;
    const kind=eventForLink(a,location.href);if(!kind)return;
    const card=isLibrary?a.closest('main article'):null;
    const book=isLibrary?(card&&codeForCard(card,location.href)):current;
    if(book)track(book,kind);
  }
  document.addEventListener('click',clicked,true);
  document.addEventListener('auxclick',clicked,true);
})();

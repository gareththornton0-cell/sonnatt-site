/* Sonnatt.ai enquiries.
   Every form on the site sends through here. The enquiry is emailed to the team first, and saved to the
   team database as well when that is available. If neither works, the visitor can send it by email in one tap. */
(function(){
 if(window.__sonnattForms)return;window.__sonnattForms=1;
 var HOST='https://tiny-unicorn-7e6a0f.netlify.app/',F=window.fetch;
 var LABEL={name:'Name',business:'Business',email:'Email',phone:'Phone',interest:'Asking about',plan:'Asking about',slot:'Call requested for',message:'Message',transcript:'Chat',page:'Page'};
 function parse(b){try{return JSON.parse(b)||{}}catch(e){return{}}}
 function lines(o){var out=[];Object.keys(LABEL).forEach(function(k){if(k!=='transcript'&&k!=='page'&&o[k]&&typeof o[k]!=='object')out.push(LABEL[k]+': '+o[k])});return out.join('\n')}
 function within(ms,p){return new Promise(function(ok){var t=setTimeout(function(){ok(false)},ms);p.then(function(v){clearTimeout(t);ok(v)},function(){clearTimeout(t);ok(false)})})}
 /* The form service can't tell another site "got it", so first make sure it is up by loading its icon. */
 function up(){return within(8000,new Promise(function(ok){var i=new Image();i.onload=function(){ok(true)};i.onerror=function(){ok(false)};i.src=HOST+'favicon.ico?'+Date.now()}))}
 function mail(o,kind,leaving){
  var about=o.interest||o.plan||kind,msg=o.message||'';
  if(o.slot)msg='Call requested for '+say(o.slot)+(msg?'. '+msg:'');
  var d={'form-name':'chatbot-lead','bot-field':'',name:o.name||kind,business:o.business,email:o.email,phone:o.phone,interest:kind+(about!==kind?': '+about:''),message:msg||kind,transcript:o.transcript,page:o.page||location.pathname},q=new URLSearchParams();
  Object.keys(d).forEach(function(k){var v=d[k];q.append(k,v==null?'':(typeof v==='object'?JSON.stringify(v):String(v)).slice(0,8000))});
  function go(){return within(12000,F.call(window,HOST,{method:'POST',mode:'no-cors',credentials:'omit',keepalive:!!leaving,body:q}).then(function(){return true}))}
  if(leaving)return go();
  return up().then(function(ok){return ok?go().then(function(y){return y||go()}):false});
 }
 window.sonnattSend=mail;
 function reply(status,o){return new Response(status===201?null:JSON.stringify(o||{}),{status:status,headers:{'Content-Type':'application/json'}})}
 function say(slot){var m=/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d:\d\d)/.exec(slot||'');if(!m)return slot||'';var d=new Date(+m[1],m[2]-1,+m[3]);return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+' at '+m[4]}
 function show(o){
  if(document.getElementById('fbk')||!(o.email||o.phone))return;var t=lines(o),w=document.createElement('div'),c=document.createElement('div');
  w.id='fbk';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','fbk-h');
  w.style.cssText='position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:18px;background:rgba(5,12,30,.55)';
  c.style.cssText='width:100%;max-width:420px;background:#fff;color:#0B0B0F;border-radius:24px;padding:26px;font:16px/1.5 Inter,-apple-system,system-ui,sans-serif;box-shadow:0 30px 70px -20px rgba(0,0,0,.5)';
  function el(t,x,s){var e=document.createElement(t);e.textContent=x;e.style.cssText=s;return e}
  var h=el('h2','One more tap to send it','font-size:22px;line-height:1.25;margin:0 0 8px;color:#0B0B0F;text-shadow:none');h.id='fbk-h';c.appendChild(h);
  c.appendChild(el('p','That didn’t go through, so please send your details by email. We’ve filled it in for you.','margin:0 0 18px;color:#333'));
  var B='display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:999px;padding:15px 18px;font:600 16px/1.2 Inter,-apple-system,system-ui,sans-serif;cursor:pointer;text-decoration:none;';
  var a=el('a','Send by email',B+'background:#0A66E8;color:#fff;margin-bottom:10px');a.href='mailto:info@sonnattai.com?subject='+encodeURIComponent('Website enquiry')+'&body='+encodeURIComponent(t);c.appendChild(a);
  var k=el('button','Copy my details',B+'background:#E8EEF9;color:#0B2A5B;margin-bottom:10px');k.type='button';k.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){k.textContent='Copied. Email info@sonnattai.com'})};c.appendChild(k);
  var x=el('button','Close',B+'background:transparent;color:#333');x.type='button';x.onclick=function(){w.remove()};c.appendChild(x);
  w.appendChild(c);w.addEventListener('click',function(e){if(e.target===w)w.remove()});document.addEventListener('keydown',function f(e){if(e.key==='Escape'){w.remove();document.removeEventListener('keydown',f)}});
  document.body.appendChild(w);a.focus();
 }
 window.fetch=function(u,o){
  var s=String((u&&u.url)||u),self=this,args=arguments;
  if(!o||o.method!=='POST')return F.apply(self,args);
  if(/\/rest\/v1\/website_leads/.test(s)){
   var row=parse(o.body);if(!row.page)row.page=location.pathname;
   var db=within(12000,F.apply(self,args).then(function(r){return r.ok}));
   return Promise.all([mail(row,row.form_name==='chat-transcript'?'Website chat':'Website enquiry',document.visibilityState==='hidden'),db]).then(function(x){if(x[0]||x[1])return reply(201);show(row);return reply(503)});
  }
  if(/\/functions\/v1\/book-call/.test(s)){
   var bk=parse(o.body);
   return within(12000,F.apply(self,args).then(function(r){return r.ok||r.status===409||r.status===400?r:null})).then(function(r){
    if(r)return r;if(bk.website)return reply(200,{ok:true,when:say(bk.slot),requested:true});
    bk.page=location.pathname;
    return mail(bk,'Call request').then(function(ok){if(ok)return reply(200,{ok:true,when:say(bk.slot),requested:true});show(bk);return reply(503,{message:'not sent'})})});
  }
  return F.apply(self,args);
 };
})();

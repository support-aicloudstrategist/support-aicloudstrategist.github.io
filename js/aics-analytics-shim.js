(function(){
  var endpoint='/api/events';
  var allowedProps=new Set(['cta','destination','form','offer','section','source','status']);
  var aliases={'cta whatsapp click':'whatsapp_click','cta phone click':'phone_click','cta email click':'email_click','cta pricing click':'cta_click','cta free review click':'cta_click','cta button click':'cta_click','contact form submit attempt':'form_submit_attempt','contact form submit success':'form_submit_success','contact form submit error':'form_submit_error'};
  function sessionId(){var key='aics_measurement_session_v1';try{var value=sessionStorage.getItem(key);if(!value){value=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2))+'-'+Date.now().toString(36);sessionStorage.setItem(key,value);}return value;}catch(e){return '';}}
  function normalizeName(name){var raw=String(name||'event').toLowerCase().trim();return aliases[raw]||raw.replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');}
  function safeProps(input){var out={};Object.keys(input||{}).forEach(function(key){if(allowedProps.has(key))out[key]=String(input[key]==null?'':input[key]).slice(0,120);});return out;}
  function send(payload){var body=JSON.stringify(payload);if(navigator.sendBeacon){try{if(navigator.sendBeacon(endpoint,new Blob([body],{type:'application/json'})))return;}catch(e){}}fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true,credentials:'same-origin'}).catch(function(){});}
  function record(name,options){var event={name:normalizeName(name),path:location.pathname,session:sessionId(),props:safeProps((options&&options.props)||{})};window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'aics_'+event.name,aics:event});send(event);}
  window.plausible=window.plausible||record;
  window.aicsAnalytics={track:record,mode:'first-party-kv',privacy:'non-PII allowlist'};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){record('page_view',{props:{source:'browser'}});},{once:true});else record('page_view',{props:{source:'browser'}});
})();
// Google Analytics runs only after the visitor says yes, in every country.
// It never runs on a local copy.
(function(){
  var KEY='aics:analytics-choice:v1',live=/^(www\.)?aicloudstrategist\.com$/.test(location.hostname),started=false,box=null;
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments);}
  function read(){try{return localStorage.getItem(KEY)||'';}catch(e){return '';}}
  function save(value){try{localStorage.setItem(KEY,value);}catch(e){}}
  function start(){
    if(started||!live)return;started=true;
    gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    gtag('js',new Date());
    gtag('config','G-5F6Y7JZFB5',{transport_type:'beacon'});
    var tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id=G-5F6Y7JZFB5';document.head.appendChild(tag);
  }
  function clearCookies(){
    document.cookie.split(';').forEach(function(part){
      var name=part.split('=')[0].trim();if(!/^_ga/.test(name))return;
      ['','; domain=.aicloudstrategist.com','; domain='+location.hostname].forEach(function(where){document.cookie=name+'=; Max-Age=0; path=/'+where;});
    });
  }
  function choose(value){
    var before=read();save(value);close();
    if(value==='yes')start();
    else{clearCookies();if(before==='yes'&&started)location.reload();}
  }
  function close(){if(box){box.remove();box=null;}}
  function ask(focus){
    if(box)return;
    box=document.createElement('div');box.className='ck';box.setAttribute('role','region');box.setAttribute('aria-label','Visitor statistics');
    box.innerHTML='<p><b>Can we count your visit?</b> Google Analytics uses cookies to show us which pages help people. The website works the same either way. <a href="/privacy">Privacy policy</a></p><div><button type="button" data-ck="yes">Yes, that is fine</button><button type="button" data-ck="no">No, thanks</button></div>';
    box.addEventListener('click',function(event){var b=event.target.closest('[data-ck]');if(b)choose(b.getAttribute('data-ck'));});
    document.body.appendChild(box);
    if(focus)box.querySelector('button').focus();
  }
  function ready(){
    document.addEventListener('click',function(event){if(event.target.closest('[data-consent-open]'))ask(true);});
    var choice=read();if(choice==='yes')start();else if(choice!=='no'){
      // Ask once the visitor has moved past the opening screen, so nothing there is covered.
      var later=function(){if(window.scrollY<window.innerHeight*.6)return;window.removeEventListener('scroll',later);if(!read())ask(false);};
      window.addEventListener('scroll',later,{passive:true});later();
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

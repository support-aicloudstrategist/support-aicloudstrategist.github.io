(function(){
  var endpoint='/api/events';
  var MARK_KEY='aics_traffic_mark_v1',VISITOR_KEY='aics_measurement_visitor_v1',CHOICE_KEY='aics:analytics-choice:v2';
  var allowedProps=new Set(['cta','destination','form','offer','section','source','status','provider','channel','campaign','device','visitor','visitor_kind','traffic_class','trigger','depth','seconds','dwell_mode']);
  var aliases={'cta whatsapp click':'whatsapp_click','cta phone click':'phone_click','cta email click':'email_click','cta pricing click':'cta_click','cta free review click':'cta_click','cta button click':'cta_click','contact form submit attempt':'form_submit_attempt','contact form submit success':'form_submit_success','contact form submit error':'form_submit_error'};
  function sessionId(){var key='aics_measurement_session_v1';try{var value=sessionStorage.getItem(key);if(!value){value=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2))+'-'+Date.now().toString(36);sessionStorage.setItem(key,value);}return value;}catch(e){return '';}}
  function stored(key){try{return localStorage.getItem(key)||'';}catch(e){return '';}}
  // Our own browsers are marked on the dashboard, so their visits stay out of the visitor count.
  function trafficClass(){
    if(!/^(www\.)?aicloudstrategist\.com$/.test(location.hostname))return 'test';
    return /^(internal|owner|rajiv)$/i.test(stored(MARK_KEY))?'internal':'external';
  }
  // A lasting visitor number exists only after the visitor says yes.
  var visitorNow=null;
  function visitor(){
    if(stored(CHOICE_KEY)!=='yes')return {id:'',kind:'unknown'};
    if(visitorNow)return visitorNow;
    var id=stored(VISITOR_KEY),kind='returning';
    try{if(sessionStorage.getItem('aics:new-visitor:v1'))kind='new';}catch(e){}
    if(!id){
      id=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2));kind='new';
      try{localStorage.setItem(VISITOR_KEY,id);sessionStorage.setItem('aics:new-visitor:v1','1');}catch(e){return {id:'',kind:'unknown'};}
    }
    return visitorNow={id:id,kind:kind};
  }
  function device(){var w=window.innerWidth||0;return w<768?'mobile':w<1100?'tablet':'desktop';}
  // Where the visit came from, kept until the tab is closed.
  function origin(){
    var key='aics:visit-origin:v1';
    try{var saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved&&saved.provider)return saved;}catch(e){}
    var q=new URLSearchParams(location.search),host='';
    try{host=new URL(document.referrer).hostname.toLowerCase();}catch(e){}
    if(host===location.hostname)host='';
    var known=[['gemini.google.','gemini'],['chatgpt.com','chatgpt'],['perplexity.ai','perplexity'],['claude.ai','claude'],['google.','google'],['bing.com','bing'],['linkedin.','linkedin'],['lnkd.in','linkedin'],['instagram.','instagram'],['facebook.','facebook'],['youtube.','youtube'],['twitter.','twitter']];
    var match=known.filter(function(k){return host.indexOf(k[0])>-1;})[0];
    if(!match&&(host==='x.com'||host==='t.co'))match=['','twitter'];
    var out={provider:(q.get('utm_source')||(match?match[1]:host?'referral':'direct')).slice(0,120),channel:(q.get('utm_medium')||'').slice(0,120),campaign:(q.get('utm_campaign')||'').slice(0,120)};
    try{sessionStorage.setItem(key,JSON.stringify(out));}catch(e){}
    return out;
  }
  function normalizeName(name){var raw=String(name||'event').toLowerCase().trim();return aliases[raw]||raw.replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');}
  function safeProps(input){var out={};Object.keys(input||{}).forEach(function(key){if(allowedProps.has(key))out[key]=String(input[key]==null?'':input[key]).slice(0,120);});return out;}
  function send(payload){var body=JSON.stringify(payload);if(navigator.sendBeacon){try{if(navigator.sendBeacon(endpoint,new Blob([body],{type:'application/json'})))return;}catch(e){}}fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true,credentials:'same-origin'}).catch(function(){});}
  function record(name,options){
    var props=safeProps((options&&options.props)||{}),who=visitor(),from=origin();
    if(who.id)props.visitor=who.id;
    props.visitor_kind=who.kind;props.traffic_class=trafficClass();props.device=device();
    props.provider=from.provider;if(from.channel)props.channel=from.channel;if(from.campaign)props.campaign=from.campaign;
    var event={name:normalizeName(name),path:location.pathname,session:sessionId(),props:props};window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'aics_'+event.name,aics:event});send(event);}
  window.plausible=window.plausible||record;
  window.aicsAnalytics={track:record,mode:'first-party-kv',privacy:'non-PII allowlist'};
  // How far people scroll and how long they actively read. Time stops when the tab is hidden
  // or nobody has touched the page for two minutes.
  function watchReading(){
    var marks=[25,50,75,100],unsent=0,last=Date.now(),active=Date.now();
    function onScroll(){
      active=Date.now();
      var room=document.documentElement.scrollHeight-window.innerHeight;if(room<=0)return;
      var done=window.scrollY/room*100+.5;
      while(marks.length&&done>=marks[0])record('scroll_depth',{props:{depth:marks.shift()}});
    }
    function reading(){return document.visibilityState==='visible'&&Date.now()-active<120000;}
    function advance(){var now=Date.now();if(reading())unsent+=Math.min(35,(now-last)/1000);last=now;}
    function flush(){var s=Math.round(unsent);if(s<1)return;unsent=0;record('dwell_tick',{props:{seconds:s,dwell_mode:'delta'}});}
    window.addEventListener('scroll',onScroll,{passive:true});
    ['pointerdown','pointermove','keydown'].forEach(function(n){window.addEventListener(n,function(){active=Date.now();},{passive:true});});
    setInterval(function(){advance();if(reading()){flush();record('presence_ping',{props:{trigger:'heartbeat'}});}},30000);
    document.addEventListener('visibilitychange',function(){
      if(document.visibilityState==='hidden'){var now=Date.now();if(now-active<120000)unsent+=Math.min(35,(now-last)/1000);last=now;flush();}
      else{last=active=Date.now();}
    });
  }
  function begin(){record('page_view',{props:{source:'browser'}});watchReading();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
})();
// Google Analytics runs only after the visitor says yes, in every country.
// It never runs on a local copy.
(function(){
  var KEY='aics:analytics-choice:v2',live=/^(www\.)?aicloudstrategist\.com$/.test(location.hostname),started=false,box=null;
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
  function forget(){
    try{localStorage.removeItem('aics_measurement_visitor_v1');}catch(e){}
    document.cookie.split(';').forEach(function(part){
      var name=part.split('=')[0].trim();if(!/^_ga/.test(name))return;
      ['','; domain=.aicloudstrategist.com','; domain='+location.hostname].forEach(function(where){document.cookie=name+'=; Max-Age=0; path=/'+where;});
    });
  }
  function choose(value){
    var before=read();save(value);close();
    if(value==='yes')start();
    else{forget();if(before==='yes'&&started)location.reload();}
  }
  function close(){if(box){box.remove();box=null;}}
  function ask(focus){
    if(box)return;
    box=document.createElement('div');box.className='ck';box.setAttribute('role','region');box.setAttribute('aria-label','Visitor statistics');
    box.innerHTML='<p><b>Can we use analytics cookies?</b> Google Analytics cookies and a random number in your browser show us which pages help people and who comes back. The website works the same either way. <a href="/privacy">Privacy policy</a></p><div><button type="button" data-ck="yes">Yes, that is fine</button><button type="button" data-ck="no">No, thanks</button></div>';
    box.addEventListener('click',function(event){var b=event.target.closest('[data-ck]');if(b)choose(b.getAttribute('data-ck'));});
    document.body.appendChild(box);
    if(focus)box.querySelector('button').focus();
  }
  function ready(){
    document.addEventListener('click',function(event){if(event.target.closest('[data-consent-open]'))ask(true);});
    var choice=read();
    // Numbers left by our earlier website had no consent, so they go.
    if(choice!=='yes')forget();
    if(choice==='yes')start();else if(choice!=='no'){
      // Ask once the visitor has moved past the opening screen, so nothing there is covered.
      var later=function(){if(window.scrollY<window.innerHeight*.6)return;window.removeEventListener('scroll',later);if(!read())ask(false);};
      window.addEventListener('scroll',later,{passive:true});later();
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

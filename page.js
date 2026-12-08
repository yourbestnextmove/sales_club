// 1. Fills the one-page sheet in, and boxes the part being built, as each workshop reaches the middle of the screen.
(function(){
  var sheet=document.querySelector('.sheet');
  var steps=document.querySelectorAll('.step');
  if(!sheet||!steps.length) return;
  var fills=sheet.querySelectorAll('.sheet__fill');
  var boxes=sheet.querySelectorAll('.sheet__focus');
  if(!('IntersectionObserver' in window)){
    fills.forEach(function(f){f.classList.add('is-on');});
    return;
  }
  function show(n){
    sheet.setAttribute('data-at',n);
    fills.forEach(function(f){f.classList.toggle('is-on',Number(f.getAttribute('data-from'))<=n);});
    boxes.forEach(function(b){b.classList.toggle('is-on',Number(b.getAttribute('data-at'))===n);});
  }
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting) show(Number(e.target.getAttribute('data-step')));
    });
  },{rootMargin:'-45% 0px -45% 0px'});
  steps.forEach(function(s){io.observe(s);});
})();

// 2. Review carousel: slides on every 7 seconds, pauses on hover or focus, and only moves on click when motion is reduced.
(function(){
  var root=document.querySelector('.quotes');
  if(!root) return;
  var track=root.querySelector('.quotes__track');
  var slides=root.querySelectorAll('.quotes__slide');
  var dots=root.querySelectorAll('.quotes__dot');
  var i=0, timer=null, paused=false;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(n){
    i=(n+slides.length)%slides.length;
    track.style.transform='translateX('+(-100*i)+'%)';
    slides.forEach(function(s,k){s.setAttribute('aria-hidden',k===i?'false':'true');s.querySelectorAll('a').forEach(function(a){if(k===i)a.removeAttribute('tabindex');else a.setAttribute('tabindex','-1');});});
    dots.forEach(function(d,k){d.setAttribute('aria-current',k===i?'true':'false');});
  }
  function start(){ if(still) return; stop(); timer=setInterval(function(){ if(!paused) go(i+1); },7000); }
  function stop(){ if(timer) clearInterval(timer); timer=null; }
  dots.forEach(function(d){d.addEventListener('click',function(){go(Number(d.getAttribute('data-go'))); start();});});
  root.addEventListener('mouseenter',function(){paused=true;});
  root.addEventListener('mouseleave',function(){paused=false;});
  root.addEventListener('focusin',function(){paused=true;});
  root.addEventListener('focusout',function(){paused=false;});
  go(0); start();
})();

// 3. Review rows: each row waits, slides one card along, then stops so people can read.
//    The top row moves left, the bottom row right. Cards are moved round, so there's never a gap.
(function(){
  var rows=document.querySelectorAll('.reviews__row');
  if(!rows.length) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var section=document.querySelector('.reviews');
  var paused=false;
  section.addEventListener('mouseenter',function(){paused=true;});
  section.addEventListener('mouseleave',function(){paused=false;});
  section.addEventListener('focusin',function(){paused=true;});
  section.addEventListener('focusout',function(){paused=false;});
  function stepOf(track){
    var a=track.children[0], b=track.children[1];
    return b.getBoundingClientRect().left-a.getBoundingClientRect().left;
  }
  function move(row){
    if(paused) return;
    var track=row.querySelector('.reviews__track');
    var d=stepOf(track);
    if(row.getAttribute('data-dir')==='left'){
      track.style.transition='transform .8s cubic-bezier(.65,0,.35,1)';
      track.style.transform='translateX('+(-d)+'px)';
      track.addEventListener('transitionend',function done(){
        track.removeEventListener('transitionend',done);
        track.style.transition='none';
        track.appendChild(track.firstElementChild);
        track.style.transform='translateX(0)';
      });
    } else {
      track.style.transition='none';
      track.insertBefore(track.lastElementChild,track.firstElementChild);
      track.style.transform='translateX('+(-d)+'px)';
      track.getBoundingClientRect();
      track.style.transition='transform .8s cubic-bezier(.65,0,.35,1)';
      track.style.transform='translateX(0)';
    }
  }
  rows.forEach(function(row,k){
    setTimeout(function(){
      move(row);
      setInterval(function(){move(row);},8000);
    },6000+k*4000);
  });
})();

// 4. Who goes for a call. Three steps are counted, each once per visit at most where that makes sense:
//    a click on any "Book a call" button, the calendar coming into view, and a first click inside the calendar.
//    Nothing is sent unless the visitor accepted cookies: consent.js holds these back until then.
(function(){
  function send(name,params,meta){
    function go(){
      if(window.gtag) window.gtag('event',name,params||{});
      if(meta && window.fbq) window.fbq('trackCustom',meta,params||{});
    }
    if(window.ybnmOnConsent) window.ybnmOnConsent(go); else go();
  }
  document.querySelectorAll('a[data-track]').forEach(function(a){
    a.addEventListener('click',function(){
      send('sales_club_book_click',{button:a.getAttribute('data-track')},'BookCallClick');
    });
  });
  var cal=document.querySelector('.calendar');
  if(!cal) return;
  if('IntersectionObserver' in window){
    var seen=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting) return;
        seen.disconnect();
        send('sales_club_calendar_seen');
      });
    },{threshold:.4});
    seen.observe(cal);
  }
  // The calendar is HubSpot's own frame, so the page can't see clicks inside it.
  // It can see the moment the frame takes focus, which is the visitor's first click on a date or time.
  var touched=false;
  window.addEventListener('blur',function(){
    if(touched) return;
    setTimeout(function(){
      var el=document.activeElement;
      if(el && el.tagName==='IFRAME' && cal.contains(el)){
        touched=true;
        send('sales_club_calendar_click',null,'CalendarClick');
      }
    },0);
  });
})();

// 5. The whole desk on small screens: when it comes into view it glides sideways once, slowly, so the whole desk passes by.
//    Any touch, click, wheel or key stops it and the strip is then swiped by hand. Skipped when motion is reduced.
(function(){
  var sc=document.querySelector('.behind__scroll');
  if(!sc || !('IntersectionObserver' in window)) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting) return;
      io.disconnect();
      var max=sc.scrollWidth-sc.clientWidth;
      if(max<40) return; // wide screens: the desk already fits
      var stopped=false,t0=null,dur=Math.min(12000,Math.max(5000,max*14));
      function halt(){stopped=true;}
      ['pointerdown','touchstart','wheel','keydown'].forEach(function(n){
        sc.addEventListener(n,halt,{passive:true,once:true});
      });
      function step(t){
        if(stopped) return;
        if(t0===null) t0=t;
        var p=Math.min(1,(t-t0)/dur);
        var k=p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2;
        sc.scrollLeft=max*k;
        if(p<1) requestAnimationFrame(step);
      }
      setTimeout(function(){requestAnimationFrame(step);},700);
    });
  },{threshold:.6});
  io.observe(sc);
})();

// 6. The "What is Sales Club?" video plays on the page. Until it is clicked it shows the poster and the Watch label;
//    the click starts it with the normal controls. Without the script the video simply has its controls from the start.
//    A play and a watch to the end are counted in GA4 and Meta, only once the visitor has accepted cookies.
(function(){
  function track(ga,meta){
    function go(){ if(window.gtag) window.gtag('event',ga); if(window.fbq) window.fbq('trackCustom',meta); }
    if(window.ybnmOnConsent) window.ybnmOnConsent(go); else go();
  }
  document.querySelectorAll('.video').forEach(function(box){
    var v=box.querySelector('video'),b=box.querySelector('.video__start');
    if(!v||!b) return;
    v.removeAttribute('controls');
    b.hidden=false;
    b.addEventListener('click',function(){
      b.hidden=true;
      v.setAttribute('controls','');
      var p=v.play(); if(p&&p.catch) p.catch(function(){});
      v.focus();
      track('sales_club_video_play','VideoPlay');
    });
    // Watched to the end: counted once per visit.
    var done=false;
    v.addEventListener('ended',function(){ if(done) return; done=true; track('sales_club_video_complete','VideoComplete'); });
  });
})();

// 7. Cookie-free count of visits from ads (7 Dec 2026). Runs for every visitor, whatever they choose on the
//    cookie banner, but only when the link carries ad tags (utm_source) or a Meta click ID. It sends the ad tags
//    already in the link, the page and the event to Paul's Google Sheet "Sales Club ad visits (cookie-free counter)"
//    via an Apps Script web app. Nothing is stored on the device and no ID is kept, so no consent is needed.
//    Events: "arrived" on load, "stayed 15s" if the page is still open and visible 15 seconds later, plus the
//    cookie banner choice (see below).
(function () {
  var COUNTER = 'https://script.google.com/macros/s/AKfycbyB3YR-l-dhlvMqC54lU7LT_HDNM_aAl7WzVy4pPX_65lTJ-BZfOmzVcWqUFWGtnNrm/exec';
  if (COUNTER.indexOf('https://') !== 0) return;
  var q = new URLSearchParams(location.search);
  var src = q.get('utm_source') || '';
  var fb = q.has('fbclid');
  if (!src && !fb) return;
  function send(ev) {
    var body = JSON.stringify({
      ev: ev, src: src, med: q.get('utm_medium') || '', camp: q.get('utm_campaign') || '',
      ad: q.get('utm_content') || '', place: q.get('utm_term') || '', page: location.pathname, fb: fb
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(COUNTER, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(COUNTER, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }); } catch (e) {}
  }
  send('arrived');
  setTimeout(function () { if (document.visibilityState === 'visible') send('stayed 15s'); }, 15000);
  // Cookie banner button pressed (8 Dec 2026): "cookies accepted" or "cookies rejected". After Accept, a check
  // 5 seconds later says whether Google Analytics actually loaded, so a fault inside the Facebook or Instagram
  // app browser shows up in the sheet. No row means the visitor ignored the banner.
  document.addEventListener('ybnm-consent', function (e) {
    var c = e && e.detail;
    if (c === 'accept') {
      send('cookies accepted');
      setTimeout(function () { send(window.google_tag_manager ? 'GA loaded' : 'GA did not load'); }, 5000);
    } else if (c === 'reject') {
      send('cookies rejected');
    }
  });
})();

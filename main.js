/*
Copyright (c) 2026 Keprivo. All rights reserved.
No licence or permission is granted to copy, download for reuse, modify, redistribute, sell, scrape, reverse engineer or create derivative works from this code, design, text, images or the Keprivo name and logo. Personal viewing and installing the app for your own use are the only permitted uses. Third-party libraries in /vendor and /fonts keep their own licences.
*/
/* Keprivo website. GSAP + ScrollTrigger + SplitText, Lenis, custom WebGL shader, canvas particles. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  if (!window.gsap) { document.documentElement.classList.add('no-js'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  var HOME = !!$('#hero');

  /* ============ page transition curtain ============ */
  var curtain = $('#curtain'), curtainLogo = curtain && $('img', curtain);
  function curtainIn(url) {
    gsap.timeline({ onComplete: function () { sessionStorage.setItem('kt', '1'); location.href = url; } })
      .set(curtain, { y: '100%' })
      .to(curtain, { y: 0, borderRadius: '0%', duration: .8, ease: 'power4.inOut' })
      .fromTo(curtainLogo, { opacity: 0, scale: .5, rotate: -20 }, { opacity: 1, scale: 1, rotate: 0, duration: .5, ease: 'back.out(2.2)' }, '-=.35');
  }
  function curtainOut() {
    gsap.set(curtain, { y: 0 }); gsap.set(curtainLogo, { opacity: 1, scale: 1 });
    return gsap.timeline()
      .to(curtainLogo, { opacity: 0, scale: 1.4, duration: .35, delay: .1 })
      .to(curtain, { y: '-100%', duration: .9, ease: 'power4.inOut' }, '-=.15');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-transition]');
    if (!a || e.metaKey || e.ctrlKey || !curtain) return;
    e.preventDefault(); curtainIn(a.href);
  });
  var arrived = sessionStorage.getItem('kt') === '1'; sessionStorage.removeItem('kt');
  window.addEventListener('pageshow', function (e) { if (e.persisted && curtain) gsap.set(curtain, { y: '100%' }); });

  /* ============ smooth scroll ============ */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function scrollToEl(t, off) {
    if (lenis) lenis.scrollTo(t, { offset: off || 0, duration: 1.8, easing: function (x) { return x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; } });
    else t.scrollIntoView({ behavior: 'smooth' });
  }

  /* ============ mobile menu ============ */
  var menu = $('#menu'), menuBtn = $('#menuBtn'), menuOpen = false;
  function setMenu(open) {
    if (!menu || open === menuOpen) return; menuOpen = open;
    menuBtn.classList.toggle('open', open); nav.classList.toggle('is-menu', open); menuBtn.setAttribute('aria-expanded', open); menu.setAttribute('aria-hidden', !open);
    var from = 'circle(0px at calc(100% - 38px) 38px)', to = 'circle(160% at calc(100% - 38px) 38px)';
    if (open) {
      if (lenis) lenis.stop(); menu.style.pointerEvents = 'auto';
      gsap.fromTo(menu, { clipPath: from }, { clipPath: to, duration: 1, ease: 'power4.inOut' });
      gsap.fromTo('#menu a', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .07, duration: .9, ease: 'expo.out', delay: .3 });
    } else {
      gsap.to(menu, { clipPath: from, duration: .7, ease: 'power3.inOut', onComplete: function () { menu.style.pointerEvents = 'none'; } });
      if (lenis) lenis.start();
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    var t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    var wasOpen = menuOpen; setMenu(false);
    setTimeout(function () { scrollToEl(t, a.getAttribute('href') === '#top' ? 0 : -10); }, wasOpen ? 350 : 0);
  });

  /* ============ progress bar, nav hide/show, active pill ============ */
  var bar = $('#progress'), nav = $('#nav'), lastY = 0;
  function onScroll(y, limit) {
    if (bar) bar.style.transform = 'scaleX(' + (limit > 0 ? Math.min(1, y / limit) : 0) + ')';
    var down = y > lastY && y > 240 && !menuOpen;
    gsap.to(nav, { yPercent: down ? -170 : 0, duration: .5, ease: 'power3.out', overwrite: true });
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (l) { onScroll(l.scroll, l.limit); });
  else window.addEventListener('scroll', function () { onScroll(window.scrollY, document.documentElement.scrollHeight - innerHeight); }, { passive: true });

  /* ============ custom cursor ============ */
  if (fine && !reduce && $('#cDot')) {
    var dot = $('#cDot'), ring = $('#cRing'), cText = $('#cText');
    var dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    var rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { gsap.to([dot, ring], { opacity: 1, duration: .3, overwrite: 'auto' }); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor],a,button'); if (!t) return;
      var txt = t.getAttribute('data-cursor-text');
      ring.classList.add(txt ? 'has-text' : 'is-hover'); cText.textContent = txt || '';
      gsap.to(ring, { scale: txt ? 1.9 : 1.55, duration: .35, ease: 'power3.out' }); gsap.to(dot, { scale: 0, duration: .2 });
    });
    document.addEventListener('mouseout', function (e) {
      if (!e.target.closest('[data-cursor],a,button')) return;
      ring.classList.remove('is-hover', 'has-text'); cText.textContent = '';
      gsap.to(ring, { scale: 1, duration: .35, ease: 'power3.out' }); gsap.to(dot, { scale: 1, duration: .2 });
    });
  }

  /* ============ magnetic buttons ============ */
  if (fine && !reduce) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .32, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', function () { gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1,.35)' }); });
    });
  }

  /* ============ text scramble ============ */
  var GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function scramble(el) {
    var final = el.dataset.final || (el.dataset.final = el.textContent), n = final.length, t0 = performance.now(), dur = 900;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), out = '';
      for (var i = 0; i < n; i++) {
        var ch = final[i];
        out += (ch === ' ' || i < p * n * 1.15 - 2) ? ch : GL[Math.floor(Math.random() * GL.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    })(t0);
  }
  if (!reduce) $$('[data-scramble]').forEach(function (el) {
    if (el.closest('.hero')) return; // hero eyebrow handled by intro
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { scramble(el); } });
  });

  /* ============ WebGL hero shader ============ */
  (function shader() {
    var cv = $('#gl'); if (!cv) return;
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { cv.style.display = 'none'; return; }
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision mediump float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
      'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return v;}',
      'void main(){',
      ' vec2 uv=gl_FragCoord.xy/R;vec2 p=uv*vec2(R.x/R.y,1.)*1.7;float t=T*.07;',
      ' float d=distance(uv,M);p+=(M-uv)*exp(-d*4.5)*.35;',
      ' vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));',
      ' vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.4),fbm(p+3.*q+vec2(8.3,2.8)+t*1.1+S*.6));',
      ' float f=fbm(p+3.*r);',
      ' vec3 cream=vec3(.988,.976,.953),blush=vec3(1.,.851,.894),butter=vec3(.984,.871,.486),sage=vec3(.816,.914,.8),mer=vec3(.42,.16,.27);',
      ' vec3 c=mix(cream,blush,smoothstep(.25,.75,f));',
      ' c=mix(c,butter,smoothstep(.55,1.,q.x*f*2.2)*.85);',
      ' c=mix(c,sage,smoothstep(.45,1.,r.y)*.28);',
      ' c=mix(c,mer,smoothstep(.78,1.,f*r.x*1.6)*.22);',
      ' c=mix(c,cream,smoothstep(.75,.0,uv.x)*.55);',
      ' gl_FragColor=vec4(c,1.);}'
    ].join('\n');
    function mk(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.style.display = 'none'; return; }
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uM = gl.getUniformLocation(pr, 'M'), uS = gl.getUniformLocation(pr, 'S');
    var mouse = { x: .7, y: .5 }, mt = { x: .7, y: .5 }, visible = true, t0 = performance.now();
    function size() {
      var s = Math.min(window.devicePixelRatio || 1, 1.25) * .6;
      cv.width = Math.max(2, Math.floor(cv.clientWidth * s)); cv.height = Math.max(2, Math.floor(cv.clientHeight * s));
      gl.viewport(0, 0, cv.width, cv.height);
    }
    size(); window.addEventListener('resize', size);
    window.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); mt.x = (e.clientX - r.left) / r.width; mt.y = 1 - (e.clientY - r.top) / r.height; });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
    (function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      mouse.x += (mt.x - mouse.x) * .06; mouse.y += (mt.y - mouse.y) * .06;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, reduce ? 0 : (performance.now() - t0) / 1000);
      gl.uniform2f(uM, mouse.x, mouse.y); gl.uniform1f(uS, (window.scrollY || 0) / 800);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })();
    setTimeout(function () { cv.classList.add('on'); }, 200);
  })();

  /* ============ heading line-mask reveals ============ */
  function initHeadings() {
    if (reduce) { $$('[data-split]').forEach(function (h) { h.style.opacity = 1; }); return; }
    $$('[data-split]').forEach(function (h) {
      SplitText.create(h, {
        type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'sl',
        onSplit: function (self) {
          gsap.set(h, { opacity: 1 });
          return gsap.from(self.lines, { yPercent: 115, rotate: 3, duration: 1.3, ease: 'expo.out', stagger: .11, scrollTrigger: { trigger: h, start: 'top 88%' } });
        }
      });
    });
  }

  /* ============ preloader + intro ============ */
  var pre = $('#preloader'), seen = sessionStorage.getItem('kpSeen') === '1';
  function intro() {
    document.documentElement.classList.add('ready');
    initHeadings();
    if (!HOME) { ScrollTrigger.refresh(); return; }
    var split = $$('#heroTitle .line').map(function (l) { return SplitText.create(l, { type: 'lines,chars', mask: 'lines' }); });
    var chars = []; split.forEach(function (s) { chars = chars.concat(s.chars); });
    var eb = $('.hero .eyebrow');
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(chars, { yPercent: 120, rotate: 8, duration: 1.3, stagger: .02 })
      .from(eb, { opacity: 0, x: -20, duration: 1, onStart: function () { if (!reduce) scramble(eb); } }, 0)
      .from('[data-hero]', { y: 40, opacity: 0, duration: 1.1, stagger: .12 }, .35)
      .from('#stage .phone', { y: 140, rotateY: -40, rotateX: 14, opacity: 0, duration: 1.8 }, .1)
      .from('.rings i', { scale: .3, opacity: 0, duration: 2, stagger: .18, ease: 'power3.out' }, .2)
      .from('.float-chip', { scale: .4, opacity: 0, duration: 1, stagger: .15, ease: 'back.out(1.8)' }, .8)
      .from('.scroll-cue', { opacity: 0, y: 20, duration: 1 }, 1.4);
    ScrollTrigger.refresh();
  }
  function runPre() {
    if (!pre || !HOME || reduce || seen || arrived) {
      if (pre) pre.style.display = 'none';
      if (arrived && curtain) curtainOut();
      intro(); return;
    }
    if (lenis) lenis.stop();
    var num = $('#plNum'), barEl = $('#plBar'), o = { v: 0 };
    var tl = gsap.timeline({ onComplete: function () { pre.style.display = 'none'; if (lenis) lenis.start(); sessionStorage.setItem('kpSeen', '1'); } });
    tl.to('.pl-k', { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' })
      .to(o, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: function () { num.textContent = Math.round(o.v); barEl.style.width = o.v + '%'; } }, 0)
      .to('.pl-inner', { scale: .85, opacity: 0, duration: .5, ease: 'power2.in' }, 1.5)
      .to('.pl-count', { y: -40, opacity: 0, duration: .4 }, 1.55)
      .to(pre, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, 1.75)
      .add(intro, 2.1);
  }
  var fontReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  Promise.race([fontReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(runPre);

  /* ============ generic reveals ============ */
  if (!reduce) {
    var rv = $$('[data-reveal]');
    if (rv.length) {
      gsap.set(rv, { opacity: 0, y: 40 });
      ScrollTrigger.batch(rv, { start: 'top 90%', onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: .12, ease: 'power3.out', overwrite: true }); } });
    }
  }

  /* ============ hero ============ */
  var hp = $('#heroPhone');
  if (hp && !reduce) {
    var stage = $('#stage');
    var rY = gsap.quickTo(hp, 'rotationY', { duration: .9, ease: 'power3' }), rX = gsap.quickTo(hp, 'rotationX', { duration: .9, ease: 'power3' });
    $('#hero').addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      rY(x * 24); rX(-y * 16);
      hp.style.setProperty('--gx', (50 + x * 80) + '%'); hp.style.setProperty('--gy', (30 + y * 60) + '%');
      $$('.float-chip').forEach(function (c) { var d = +c.dataset.depth || 40; gsap.to(c, { x: x * d, y: y * d * .8, duration: 1.1, ease: 'power3.out', overwrite: 'auto' }); });
      $$('.rings i').forEach(function (c, i) { gsap.to(c, { x: -x * (14 + i * 10), y: -y * (14 + i * 10), duration: 1.4, ease: 'power3.out', overwrite: 'auto' }); });
    });
    gsap.to(hp, { y: -16, duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    var a = $('#hp1'), b = $('#hp2');
    gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 4.5 })
      .to(b, { opacity: 1, duration: 1 }).to(a, { opacity: 0, duration: .01 }, '<')
      .to({}, { duration: 2.4 })
      .to(a, { opacity: 1, duration: .01 }).to(b, { opacity: 0, duration: 1 }, '<');
    gsap.to('#stage', { yPercent: -10, scale: .93, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { yPercent: 14, opacity: .2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom 30%', scrub: true } });
    gsap.to('.rings', { rotation: 60, scale: 1.2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ============ marquees (velocity driven) ============ */
  (function marquees() {
    if (reduce) return;
    var rows = [{ el: $('#mq'), dir: -1, speed: 1.1, skew: true }, { el: $('#mq2'), dir: 1, speed: .8 }].filter(function (r) { return r.el; });
    rows.forEach(function (r) { r.w = r.el.children[0].offsetWidth; r.x = r.dir > 0 ? -r.w : 0; });
    window.addEventListener('resize', function () { rows.forEach(function (r) { r.w = r.el.children[0].offsetWidth; }); });
    var vel = 0;
    gsap.ticker.add(function () {
      var v = lenis ? lenis.velocity : 0; vel += (v - vel) * .1;
      rows.forEach(function (r) {
        r.x += r.dir * (r.speed + Math.abs(vel) * .8);
        if (r.dir < 0 && r.x <= -r.w) r.x += r.w; if (r.dir > 0 && r.x >= 0) r.x -= r.w;
        var sk = Math.max(-9, Math.min(9, -vel * .8 * r.dir * -1));
        gsap.set(r.el, { x: r.x, skewX: r.skew ? Math.max(-9, Math.min(9, -vel * .8)) : 0 });
      });
    });
  })();

  /* ============ scenes ============ */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
    if ($('#story')) {
      var steps = $$('.story-step'), shots = $$('#storyScreen > img'), dots = $$('#storyDots i'), n = steps.length;
      gsap.set(steps.slice(1), { autoAlpha: 0, y: 60 });
      gsap.set(shots.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'storyPin', trigger: '#story', start: 'top top', end: function () { return '+=' + innerHeight * (n - 1) * 1.1; }, pin: true, scrub: .8, anticipatePin: 1,
          onUpdate: function (s) { var i = Math.round(s.progress * (n - 1)); dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); }
        }
      });
      for (var i = 1; i < n; i++) {
        tl.to(steps[i - 1], { autoAlpha: 0, y: -60, duration: .35 }, i - .4)
          .to(shots[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: .75, ease: 'power2.inOut' }, i - .55)
          .fromTo(steps[i], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .4 }, i - .1)
          .to('#storyPhone', { rotationY: i % 2 ? -16 : 16, rotationX: 5, scale: 1 + (i % 2) * .03, duration: 1 }, i - .6);
      }
      tl.to('#storyPhone', { rotationY: 0, rotationX: 0, duration: .5 });
    }

    var track = $('#gTrack');
    if (track) {
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth + innerWidth * .04); };
      var move = gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: '#gallery', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true } });
      $$('.g-item').forEach(function (it) {
        gsap.fromTo($('.phone', it), { rotate: -5, yPercent: 7 }, { rotate: 5, yPercent: -7, ease: 'none', scrollTrigger: { trigger: it, containerAnimation: move, start: 'left 95%', end: 'right 5%', scrub: true } });
      });
      var setV = gsap.quickSetter(track, '--v');
      gsap.ticker.add(function () { setV(lenis ? Math.max(-6, Math.min(6, lenis.velocity * -.35)) : 0); });
    }
  });

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    /* expanding dark section */
    if ($('#offline')) gsap.fromTo('#offline', { clipPath: 'inset(0% 5% round 80px)' }, { clipPath: 'inset(0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '#offline', start: 'top 98%', end: 'top 15%', scrub: true } });

    /* bento */
    $$('.card').forEach(function (c, i) {
      gsap.from(c, { y: 90, rotate: i % 2 ? 2.5 : -2.5, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 92%' } });
      if (fine) {
        c.addEventListener('mousemove', function (e) {
          var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
          gsap.to(c, { rotationY: (x - .5) * 10, rotationX: -(y - .5) * 10, transformPerspective: 900, duration: .5, ease: 'power3.out' });
        });
        c.addEventListener('mouseleave', function () { gsap.to(c, { rotationY: 0, rotationX: 0, duration: .9, ease: 'elastic.out(1,.5)' }); });
      }
    });
    if ($('.c1 .big')) gsap.fromTo('.c1 .big', { yPercent: 18 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.c1', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* health ring */
    var rf = $('#ringFg'), rn = $('#ringNum');
    if (rf) {
      var C = 2 * Math.PI * 42; rf.style.strokeDasharray = C; rf.style.strokeDashoffset = C;
      var ro = { v: 0 };
      ScrollTrigger.create({ trigger: '.c6', start: 'top 85%', once: true, onEnter: function () {
        gsap.to(rf, { strokeDashoffset: 0, duration: 2.2, ease: 'power3.out' });
        gsap.to(ro, { v: 100, duration: 2.2, ease: 'power3.out', onUpdate: function () { rn.textContent = Math.round(ro.v); } });
      } });
    }

    /* scrubbed words + stats */
    var sc = $('#scrub');
    if (sc) {
      var sp = SplitText.create(sc, { type: 'words', wordsClass: 'w' });
      gsap.fromTo(sp.words, { opacity: .16 }, { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: sc, start: 'top 82%', end: 'bottom 48%', scrub: true } });
    }
    if ($('.stats')) gsap.from('.stat', { y: 70, opacity: 0, stagger: .12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 88%' } });
    if ($('.try-stage')) {
      gsap.from('#demoPhone', { y: 160, rotateY: 30, rotate: 4, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.try-stage', start: 'top 80%' } });
      gsap.from('.try-glow', { scale: .2, opacity: 0, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: '.try-stage', start: 'top 80%' } });
    }
    if ($('#faqList')) gsap.from('.faq', { y: 40, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#faqList', start: 'top 88%' } });
    if ($('#install')) gsap.from('.install li', { x: -40, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#install', start: 'top 92%' } });
    if ($('#giant')) gsap.fromTo('#giant', { xPercent: 4, backgroundPosition: '100% 0' }, { xPercent: -14, backgroundPosition: '0% 0', ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });

  /* counters */
  $$('[data-count]').forEach(function (el) {
    var to = +el.dataset.count, suf = el.dataset.suffix || '', o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () {
      gsap.to(o, { v: to, duration: reduce ? 0 : 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v) + suf; }, onComplete: function () { el.textContent = to + suf; } });
    } });
  });

  /* ============ languages ============ */
  (function langs() {
    var scr = $('#langScreen'); if (!scr) return;
    var imgs = $$('img', scr), tags = $$('#langTags button'), cur = 0, timer = null, vis = false;
    gsap.set(imgs.slice(1), { clipPath: 'inset(0 100% 0 0)' });
    function go(i) {
      if (i === cur) return;
      var from = imgs[cur], to = imgs[i], dirR = i > cur || (cur === 2 && i === 0);
      imgs.forEach(function (m, k) { m.style.zIndex = k === i ? 3 : (k === cur ? 2 : 1); });
      gsap.fromTo(to, { clipPath: dirR ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1, ease: 'power4.inOut' });
      gsap.fromTo(to, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'power3.out' });
      var prev = cur; cur = i;
      gsap.delayedCall(1.05, function () { if (cur !== prev) gsap.set(from, { clipPath: 'inset(0 100% 0 0)' }); });
      tags.forEach(function (t, k) { t.classList.toggle('on', k === i); });
    }
    function auto() { clearInterval(timer); timer = setInterval(function () { if (vis) go((cur + 1) % 3); }, 3200); }
    tags.forEach(function (t, k) { t.addEventListener('click', function () { go(k); auto(); }); });
    ScrollTrigger.create({ trigger: scr, start: 'top 90%', end: 'bottom 10%', onToggle: function (s) { vis = s.isActive; } });
    if (!reduce) auto();
    gsap.from('#langPhone', { y: 140, rotate: 6, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: '#langPhone', start: 'top 85%' } });
  })();

  /* ============ interactive PIN demo ============ */
  (function demo() {
    var scr = $('#demoScreen'); if (!scr) return;
    var PIN = '2580', entered = '', tries = 5, locked = false, busy = false, level = 0;
    var dots = $$('.d-dot', scr), msg = $('#dMsg'), load = $('#dLoad'), lockV = $('#lockView'), dDots = $('#dDots'), relock = $('#relock');
    var imgs = $$('#appView > img'), tabs = $$('#appTabs button'), cur = 0, hint = $('.tab-hint'), explored = false;
    var LOCKS = [30, 60, 300];
    gsap.set(lockV, { clipPath: 'circle(150% at 50% 90%)' });
    gsap.set(imgs.slice(1), { opacity: 0 });
    function render() { dots.forEach(function (d, i) { d.classList.toggle('on', i < entered.length); }); }
    function say(t, err) { msg.textContent = t; msg.classList.toggle('err', !!err); gsap.killTweensOf(msg); gsap.fromTo(msg, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35 }); }
    function clearMsg() { gsap.to(msg, { opacity: 0, duration: .25 }); }
    function press(k) {
      if (busy || locked) return;
      if (k === 'del') { entered = entered.slice(0, -1); render(); return; }
      if (k === 'fp') return fingerprint();
      if (entered.length >= 4) return;
      entered += k; render(); clearMsg();
      gsap.fromTo(dots[entered.length - 1], { scale: .5 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
      if (entered.length === 4) { busy = true; setTimeout(check, 180); }
    }
    function check() {
      if (entered === PIN) return verify();
      tries--;
      gsap.fromTo(dDots, { x: 0 }, { keyframes: [{ x: -14 }, { x: 14 }, { x: -10 }, { x: 10 }, { x: -5 }, { x: 0 }], duration: .55, ease: 'power2.inOut' });
      dots.forEach(function (d) { d.classList.add('bad'); });
      if (tries <= 0) {
        var secs = LOCKS[Math.min(level, LOCKS.length - 1)]; level++; locked = true;
        say('Too many attempts. Vault locked for ' + secs + 's', true);
        $$('.d-key', scr).forEach(function (k) { k.classList.add('off'); });
        var end = Date.now() + secs * 1000;
        var iv = setInterval(function () {
          var left = Math.ceil((end - Date.now()) / 1000);
          if (left <= 0) { clearInterval(iv); locked = false; tries = 5; $$('.d-key', scr).forEach(function (k) { k.classList.remove('off'); }); clearMsg(); }
          else msg.textContent = 'Too many attempts. Vault locked for ' + left + 's';
        }, 250);
      } else say('Incorrect PIN • ' + tries + (tries === 1 ? ' try left' : ' tries left'), true);
      setTimeout(function () { entered = ''; dots.forEach(function (d) { d.classList.remove('bad'); }); render(); busy = false; }, 650);
    }
    function fingerprint() {
      if (busy) return; busy = true; clearMsg();
      var key = $('.d-key.fp', scr);
      gsap.fromTo(key, { boxShadow: '0 0 0 0 rgba(107,38,64,.5)' }, { boxShadow: '0 0 0 22px rgba(107,38,64,0)', duration: .9, ease: 'power2.out' });
      dots.forEach(function (d, i) { setTimeout(function () { d.classList.add('on'); gsap.fromTo(d, { scale: .5 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); }, 160 + i * 130); });
      setTimeout(verify, 900);
    }
    function verify() {
      gsap.to(load, { opacity: 1, duration: .25 }); gsap.to(msg, { opacity: 0, duration: .15 });
      setTimeout(unlock, 1100);
    }
    function unlock() {
      gsap.to(load, { opacity: 0, duration: .2 });
      gsap.to(lockV, { clipPath: 'circle(0% at 50% 90%)', duration: 1.1, ease: 'power4.inOut', onComplete: function () { lockV.style.visibility = 'hidden'; } });
      gsap.fromTo('#appView', { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'power3.out' });
      gsap.to(relock, { opacity: 1, pointerEvents: 'auto', duration: .5, delay: .8 });
      if (hint && !explored) { hint.style.display = 'block'; }
      tries = 5; level = 0;
      var big = $('#demoPhone'); if (window.burstAt) { var r = big.getBoundingClientRect(); window.burstAt(r.left + r.width / 2, r.top + r.height * .4, 70); }
    }
    function lockAgain() {
      entered = ''; render(); busy = false; lockV.style.visibility = 'visible';
      gsap.to(lockV, { clipPath: 'circle(150% at 50% 90%)', duration: .9, ease: 'power4.inOut' });
      gsap.to(relock, { opacity: 0, pointerEvents: 'none', duration: .3 });
      go(0, true);
    }
    function go(i, instant) {
      if (i === cur) return; var from = imgs[cur], to = imgs[i], dir = i > cur ? 1 : -1;
      imgs.forEach(function (m, k) { m.style.zIndex = k === i ? 3 : (k === cur ? 2 : 1); });
      if (instant) { gsap.set(imgs, { opacity: 0 }); gsap.set(to, { opacity: 1, x: 0 }); }
      else {
        gsap.fromTo(to, { opacity: 0, x: 40 * dir, scale: 1.03 }, { opacity: 1, x: 0, scale: 1, duration: .7, ease: 'power3.out' });
        gsap.to(from, { opacity: 0, x: -30 * dir, duration: .5, ease: 'power2.in' });
      }
      cur = i;
    }
    $$('.d-key', scr).forEach(function (k) { k.addEventListener('click', function () { press(k.dataset.k); gsap.fromTo(k, { scale: .88 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); }); });
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); explored = true; if (hint) hint.style.display = 'none'; gsap.fromTo(t, { backgroundColor: 'rgba(251,222,124,.55)' }, { backgroundColor: 'rgba(251,222,124,0)', duration: .6 }); }); });
    relock.addEventListener('click', lockAgain);
    if (hint) hint.style.display = 'none';
  })();

  /* ============ constellation canvas ============ */
  (function constellation() {
    var cv = $('#constellation'); if (!cv || reduce) return;
    var ctx = cv.getContext('2d'), pts = [], W = 0, H = 0, mouse = { x: -999, y: -999 }, vis = false, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(110, W * H / 14000));
      pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 1 + Math.random() * 2 });
    }
    size(); window.addEventListener('resize', size);
    cv.parentElement.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(cv);
    (function frame() {
      requestAnimationFrame(frame); if (!vis) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 22500) { var d = Math.sqrt(d2) || 1, f = (150 - d) / 150; p.vx += dx / d * f * .22; p.vy += dy / d * f * .22; }
        p.vx *= .985; p.vy *= .985; p.vx += (Math.random() - .5) * .01; p.vy += (Math.random() - .5) * .01;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dd = ax * ax + ay * ay;
          if (dd < 16900) { ctx.strokeStyle = 'rgba(255,217,228,' + (.22 * (1 - dd / 16900)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(251,222,124,.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    })();
  })();

  /* ============ FAQ accordion ============ */
  $$('.faq').forEach(function (f) {
    var btn = $('button', f), ans = $('.ans', f);
    btn.addEventListener('click', function () {
      var open = f.classList.contains('open');
      $$('.faq.open').forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); gsap.to($('.ans', o), { height: 0, duration: .6, ease: 'power3.inOut' }); });
      if (!open) { f.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); gsap.to(ans, { height: 'auto', duration: .7, ease: 'power3.inOut', onComplete: function () { ScrollTrigger.refresh(); } }); }
      else ScrollTrigger.refresh();
    });
  });

  /* ============ confetti + download ============ */
  var toastEl = $('#toast');
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('show'); }, 3800); }
  var bc = $('#burst'), bx = bc && bc.getContext('2d'), parts = [], running = false;
  function fit() { if (bc) { bc.width = innerWidth; bc.height = innerHeight; } } fit(); window.addEventListener('resize', fit);
  function burst(cx, cy, count) {
    if (!bx) return;
    var cols = ['#FBDE7C', '#FFD9E4', '#5A2238', '#D0E9CC', '#2F121E', '#FFE0C4'];
    for (var i = 0; i < (count || 110); i++) {
      var a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 11;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, r: 3 + Math.random() * 5, c: cols[i % cols.length], l: 1, rot: Math.random() * 6, vr: (Math.random() - .5) * .4, sq: Math.random() > .5 });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  window.burstAt = burst;
  function tick() {
    bx.clearRect(0, 0, bc.width, bc.height);
    parts = parts.filter(function (p) { return p.l > 0; });
    parts.forEach(function (p) {
      p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.l -= .012; p.rot += p.vr;
      bx.save(); bx.globalAlpha = Math.max(0, p.l); bx.translate(p.x, p.y); bx.rotate(p.rot); bx.fillStyle = p.c;
      if (p.sq) bx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { bx.beginPath(); bx.arc(0, 0, p.r / 1.4, 0, 6.3); bx.fill(); }
      bx.restore();
    });
    if (parts.length) requestAnimationFrame(tick); else running = false;
  }
  $$('a[href$=".apk"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = a.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2);
      toast('Download started. Open the file to install Keprivo.');
      gsap.fromTo('#install li', { backgroundColor: '#FFD9E4' }, { backgroundColor: '#F3EFE6', duration: 1.6, stagger: .15 });
      if (a.id === 'dlBtn') {
        var lbl = $('.lbl', a), prog = $('.prog', a); a.classList.add('busy'); lbl.textContent = 'Downloading…';
        gsap.fromTo(prog, { scaleX: 0 }, { scaleX: 1, duration: 2.2, ease: 'power2.inOut', onComplete: function () {
          lbl.textContent = 'Downloaded. Open the file';
          setTimeout(function () { a.classList.remove('busy'); lbl.textContent = 'Download app'; gsap.set(prog, { scaleX: 0 }); }, 4200);
        } });
      }
    });
  });
  var cp = $('#copySha');
  if (cp) cp.addEventListener('click', function () {
    var txt = $('#sha').textContent.replace('SHA-256: ', '');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { cp.textContent = 'Copied'; toast('SHA-256 copied'); }, function () { toast('Select the hash to copy it'); });
    setTimeout(function () { cp.textContent = 'Copy'; }, 1800);
  });

  var cu = $('#copyUpi');
  if (cu) cu.addEventListener('click', function () {
    var txt = $('#upiId').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { cu.textContent = 'Copied'; toast('UPI ID copied'); }, function () { toast('Select the UPI ID to copy it'); });
    setTimeout(function () { cu.textContent = 'Copy'; }, 1800);
  });

  function initNavPill() {
    var pill = $('#navPill');
    if (!pill || !HOME) return;
    var links = $$('#navLinks a');
    var movePill = function (a) {
      if (!a) { gsap.to(pill, { opacity: 0, duration: .3 }); return; }
      gsap.to(pill, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: .7, ease: 'power4.out' });
      links.forEach(function (l) { l.classList.toggle('active', l === a); });
    };
    links.forEach(function (a) {
      var sec = $(a.getAttribute('href')); if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: sec.id === 'story' ? function () { var p = ScrollTrigger.getById('storyPin'); return p ? p.end : 'bottom 55%'; } : 'bottom 55%', onToggle: function (s) { if (s.isActive) movePill(a); } });
    });
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) { movePill(null); links.forEach(function (l) { l.classList.remove('active'); }); } } });
  }

  /* ============ support link: works with or without a desktop mail app ============ */
  (function support() {
    var links = $$('a[href^="mailto:"]'); if (!links.length) return;
    var raw = links[0].getAttribute('href').replace('mailto:', ''), addr = raw.split('?')[0], subject = 'Keprivo support';
    var pop = document.createElement('div'); pop.id = 'supportPop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Contact Keprivo Support');
    pop.innerHTML = '<div class="sp-card"><button class="sp-x" aria-label="Close">\u00d7</button><h3>Keprivo Support</h3><p>How would you like to write to us?</p>' +
      '<a class="sp-btn sp-gmail" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(addr) + '&su=' + encodeURIComponent(subject) + '">Open Gmail</a>' +
      '<a class="sp-btn" href="mailto:' + addr + '?subject=' + encodeURIComponent(subject) + '">Open my mail app</a>' +
      '<button class="sp-btn sp-copy" type="button">Copy email address</button></div>';
    document.body.appendChild(pop);
    var card = $('.sp-card', pop), open = false;
    function show(v) {
      if (v === open) return; open = v;
      if (v) { pop.classList.add('on'); if (lenis) lenis.stop(); gsap.fromTo(card, { y: 40, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: 'expo.out' }); }
      else { gsap.to(card, { y: 20, opacity: 0, duration: .25, onComplete: function () { pop.classList.remove('on'); if (lenis) lenis.start(); } }); }
    }
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (window.matchMedia('(pointer:coarse)').matches) return; // phones: open the mail app directly
        e.preventDefault(); show(true);
      });
    });
    pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('.sp-x') || e.target.closest('.sp-gmail') || (e.target.closest('a.sp-btn') && !e.target.closest('.sp-gmail'))) show(false); });
    $('.sp-copy', pop).addEventListener('click', function () {
      var b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(addr) : Promise.reject()).then(function () { b.textContent = 'Copied \u2713'; toast('Support email copied'); setTimeout(function () { show(false); b.textContent = 'Copy email address'; }, 900); }, function () { b.textContent = addr; });
    });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(false); });
  })();

  initNavPill();
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

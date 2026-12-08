/* סיור מודרך בכניסה הראשונה: חלונות קטנים שמסבירים את הפיצ׳רים.
   מוצג פעם אחת (נשמר בטלפון). אפשר להפעיל שוב מהקישור "איך משתמשים?" בתחתית מסך הבית. */
(function () {
  var KEY = 'vivokitchen:tour';
  var STEPS = [
    { page: 'home', t: 'ברוך הבא!', x: 'זה ספר המתכונים שלך. סיור קצר של חצי דקה, ואתה מכיר את כל הפינות.' },
    { page: 'home', sel: '.search', t: 'חיפוש', x: 'מחפשים לפי שם של מתכון, לפי מצרך (למשל "ביצים"), או לפי ממי המתכון.' },
    { page: 'home', sel: '.sec-head', t: 'פרקים', x: 'לוחצים על פרק כדי לפתוח את המתכונים שבו. ליד כל מתכון כתוב בקטן ממי הוא.' },
    { page: 'home', sel: '#tips', t: 'טיפים', x: 'בתחתית הדף יש פתקים עם טיפים קטנים למטבח.', opt: true },
    { page: 'recipe', t: 'מתכון לדוגמה', x: 'עכשיו נכנסנו למתכון. ככה נראה כל מתכון בספר.' },
    { page: 'recipe', sel: '.ing', t: 'סימון מצרכים', x: 'לוחצים על מצרך כדי לסמן שהוא כבר מוכן על השיש. לחיצה נוספת מבטלת.' },
    { page: 'recipe', sel: '.qty', t: 'כמויות', x: '÷2 מחלק את הכמויות, ×2 מכפיל. החץ שמופיע לידם מחזיר לכמות המקורית.' },
    { page: 'recipe', sel: '.step', t: 'איפה אני עומד?', x: 'לוחצים על שלב כדי לסמן אותו. ככה לא הולכים לאיבוד באמצע הבישול.' },
    { page: 'recipe', sel: '#reset-ing', t: 'איפוס', x: 'אחרי שסימנת משהו מופיע כפתור "איפוס". הוא מנקה את הסימונים ומתחילים מחדש.', pre: function () { var r = el('#reset-ing'), g = el('.ing'); if (r && r.hidden && g) { g.click(); demo = true; } } },
    { page: 'home', t: 'זהו, בתיאבון!', x: 'טיפ: באייפון לוחצים על כפתור השיתוף ← "הוספה למסך הבית", והספר יושב לך בטלפון כמו אפליקציה.' }
  ];
  var i = 0, box, hole, demo = false;
  function undo() { if (demo) { var r = el('#reset-ing'); if (r && !r.hidden) r.click(); demo = false; } }
  function el(s) { return s ? document.querySelector(s) : null; }
  function sample() { var a = document.querySelector('.row') || null; return a ? a.getAttribute('href') : null; }
  function go(page, cb) {
    var onRecipe = location.hash.indexOf('#/r/') === 0;
    if (page === 'recipe' && !onRecipe) {
      var h = sample() || (window.RECIPES && RECIPES[0] ? '#/r/' + encodeURIComponent(RECIPES[0].t) : null);
      if (!h) return cb(false);
      location.hash = h; return setTimeout(function () { cb(true); }, 250);
    }
    if (page === 'home' && onRecipe) { location.hash = '#/'; return setTimeout(function () { cb(true); }, 250); }
    cb(true);
  }
  function close(done) {
    undo();
    if (box) box.remove(); if (hole) hole.remove(); box = hole = null;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    document.documentElement.classList.remove('touring');
    if (done && location.hash.indexOf('#/r/') === 0) location.hash = '#/';
  }
  function show() {
    var s = STEPS[i];
    if (!s) return close(true);
    go(s.page, function (ok) {
      if (s.pre) s.pre();
      var t = el(s.sel);
      if ((s.sel && !t) || !ok) { if (s.opt || !ok || s.sel) { i++; return show(); } }
      if (t) t.scrollIntoView({ block: 'center' });
      setTimeout(function () { draw(s, t); }, t ? 300 : 0);
    });
  }
  function draw(s, t) {
    if (!hole) { hole = document.createElement('div'); hole.className = 'tour-hole'; document.body.appendChild(hole); }
    if (!box) { box = document.createElement('div'); box.className = 'tour-box'; box.setAttribute('role', 'dialog'); document.body.appendChild(box); }
    var total = STEPS.length, last = i === total - 1;
    box.innerHTML = '<div class="tour-t">' + s.t + '</div><div class="tour-x">' + s.x + '</div>' +
      '<div class="tour-foot"><span class="tour-dots">' + STEPS.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' +
      (last ? '' : '<button class="tour-skip">דלג</button>') +
      '<button class="tour-next">' + (last ? 'סיום' : i === 0 ? 'יאללה' : 'הבא') + '</button></div>';
    box.querySelector('.tour-next').onclick = function () { undo(); i++; show(); };
    var sk = box.querySelector('.tour-skip'); if (sk) sk.onclick = function () { close(true); };
    var vh = window.innerHeight;
    if (t) {
      var r = t.getBoundingClientRect(), p = 8;
      hole.style.cssText = 'top:' + (r.top - p) + 'px;left:' + (r.left - p) + 'px;width:' + (r.width + 2 * p) + 'px;height:' + (r.height + 2 * p) + 'px';
      hole.classList.remove('full');
      var below = r.bottom + 16, bh = box.offsetHeight;
      box.style.top = (below + bh < vh - 10 ? below : Math.max(10, r.top - bh - 16)) + 'px';
    } else {
      hole.className = 'tour-hole full'; hole.style.cssText = '';
      box.style.top = Math.max(10, (vh - box.offsetHeight) / 2) + 'px';
    }
    document.documentElement.classList.add('touring');
  }
  window.startTour = function () { i = 0; show(); };
  var seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (!seen && !/[?&]notour/.test(location.search)) window.addEventListener('load', function () { setTimeout(window.startTour, 600); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tour-again')) { e.preventDefault(); window.startTour(); } });
})();

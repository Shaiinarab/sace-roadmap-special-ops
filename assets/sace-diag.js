/* SACE pathway diagnostic engine (shared, config-driven).
   window.SACE_DIAG = {title, intro, stages:[{num,title,qs:[{q,opts,a,concept}]}]}
   Scoring: a stage is mastered when ALL its questions are correct.
   Placement = first unmastered stage. Gaps = unmastered stages at/before
   placement (prerequisite holes) + concept of the first missed question
   in the placement stage ("stuck on X"). No storage, no network. */
(function () {
  var cfg = window.SACE_DIAG;
  var root = document.getElementById('sace-diag');
  if (!cfg || !root) return;
  var stages = cfg.stages;
  var total = stages.reduce(function (n, s) { return n + s.qs.length; }, 0);
  var idx = 0, answers = {}, done = false;
  var fa = function (n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };

  function flat() {
    var out = [];
    stages.forEach(function (s, si) { s.qs.forEach(function (q) { out.push({ s: si, q: q }); }); });
    return out;
  }
  var items = flat();

  function render() {
    if (done) return report();
    var it = items[idx], s = stages[it.s], q = it.q, key = 'q' + idx;
    var pct = Math.round((idx / total) * 100);
    var html = '<p class="sace-eyebrow">SACE DIAGNOSTIC · ' + fa(idx + 1) + ' / ' + fa(total) + '</p>' +
      '<h2>' + cfg.title + '</h2><p class="sace-sub">' + cfg.intro + '</p>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sace-q"><p class="stage">STAGE ' + s.num + ' · ' + s.title + '</p><h3>' + q.q + '</h3><div class="sace-opts">';
    q.opts.forEach(function (o, oi) {
      html += '<button type="button" class="sace-opt' + (answers[key] === oi ? ' sel' : '') + '" data-k="' + key + '" data-v="' + oi + '">' + o + '</button>';
    });
    html += '<button type="button" class="sace-opt' + (answers[key] === -1 ? ' sel' : '') + '" data-k="' + key + '" data-v="-1">نمی‌دانم — رد شو</button></div></div>' +
      '<div class="sace-nav">' +
      '<button type="button" class="sace-btn" id="sace-next" ' + (answers[key] === undefined ? 'disabled' : '') + '>' +
      (idx === total - 1 ? 'دیدن نتیجهٔ من' : 'سؤال بعد') + '</button>' +
      (idx > 0 ? '<button type="button" class="sace-btn ghost" id="sace-prev">سؤال قبل</button>' : '') +
      '<span class="sace-count">مرحله: ' + s.title + ' — برای هر مرحله باید همه سؤال‌هایش درست باشد تا «مسلط» شمرده شوی.</span></div>';
    root.innerHTML = html;
    root.querySelectorAll('.sace-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        answers[b.dataset.k] = +b.dataset.v;
        root.querySelectorAll('.sace-opt').forEach(function (x) { x.classList.toggle('sel', x === b); });
        document.getElementById('sace-next').disabled = false;
      });
    });
    var nx = document.getElementById('sace-next');
    if (nx) nx.addEventListener('click', function () { if (idx === total - 1) { done = true; report(); } else { idx++; render(); } });
    var pv = document.getElementById('sace-prev');
    if (pv) pv.addEventListener('click', function () { idx--; render(); });
  }

  function report() {
    var per = stages.map(function (s, si) {
      var right = 0, tot = s.qs.length, firstMiss = null;
      s.qs.forEach(function (q, qi) {
        var pos = items.findIndex(function (x) { return x.s === si; }) + qi;
        if (answers['q' + pos] === q.a) right++;
        else if (!firstMiss) firstMiss = q.concept;
      });
      return { s: s, right: right, tot: tot, ok: right === tot, miss: firstMiss };
    });
    var place = per.findIndex(function (p) { return !p.ok; });
    if (place === -1) place = per.length; // all mastered
    var gaps = per.filter(function (p) { return !p.ok; });
    var verdict, detail;
    if (place === 0) { verdict = 'در نقطهٔ شروع هستی — و این بهترین جای شروع است.'; detail = 'از مرحلهٔ صفر شروع کن؛ پایین این صفحه کارت شروع مسیر هست. هیچ میان‌بری لازم نیست: هر مرحله روی قبلی سوار می‌شود.'; }
    else if (place >= per.length - 1) { verdict = 'در آخرین ایستگاه مسیر هستی.'; detail = 'تقریباً همهٔ مراحل را بلدی؛ روی پروژهٔ پایانی و یک شاخهٔ تخصصی تمرکز کن، نه روی شروع دوباره.'; }
    else { verdict = 'جایگاه تو: مرحلهٔ «' + per[place].s.title + '» — درست وسط مسیر.'; detail = 'مراحل قبل را مسلطی. این‌جا گیر کرده‌ای روی مفهومی مشخص (پایین)، و بقیهٔ مسیر روی همین مفهوم سوار می‌شود.'; }
    if (place === per.length) { verdict = 'همهٔ مراحل را مسلطی — وقتش پروژهٔ پایانی است.'; detail = 'آزمون تشخیصی مسیر را کامل پاس کردی. حالا خروجی واقعی بساز و در کارگاه‌های مرتبط ارائه بده.'; }
    var stuck = gaps.length ? ('<p><b>گیر اصلی تو:</b> ' + gaps[0].s.title + ' — مفهوم «' + (gaps[0].miss || gaps[0].s.title) + '». اول همین را رفع کن، بعد برگرد سراغ سؤال‌ها.</p>') : '';
    var gapList = gaps.length > 1 ? '<p><b>حفره‌های پیش‌نیاز</b> (مراحل بلدنشده پیش از جایگاهت): ' + gaps.slice(1).map(function (g) { return g.s.title; }).join('، ') + ' — ترتیب یادگیری را از همین‌ها بچین.</p>' : '';
    var rows = per.map(function (p) {
      return '<li><span>' + p.s.num + ' · ' + p.s.title + '</span><span class="' + (p.ok ? 'ok' : 'gap') + '">' + (p.ok ? '✓ مسلط (' + fa(p.right) + '/' + fa(p.tot) + ')' : '✗ نیاز به کار (' + fa(p.right) + '/' + fa(p.tot) + ') — مفهوم: ' + (p.miss || '—')) + '</span></li>';
    }).join('');
    root.innerHTML = '<p class="sace-eyebrow">SACE DIAGNOSTIC · RESULT</p><h2>نتیجهٔ تشخیص جایگاهی</h2>' +
      '<div class="sace-result"><h3 class="verdict">' + verdict + '</h3><p>' + detail + '</p>' + stuck + gapList +
      '<ul class="sace-stages">' + rows + '</ul>' +
      (cfg.nextLinks ? '<div class="sace-links">' + cfg.nextLinks.map(function (l) { return '<a class="sace-link" href="' + l.href + '"><b>' + l.t + '</b><span>' + l.d + '</span></a>'; }).join('') + '</div>' : '') +
      '<div class="sace-nav"><button type="button" class="sace-btn ghost" id="sace-restart">آزمون دوباره</button></div></div>';
    document.getElementById('sace-restart').addEventListener('click', function () { idx = 0; answers = {}; done = false; render(); root.scrollIntoView({ behavior: 'smooth' }); });
  }
  render();
})();

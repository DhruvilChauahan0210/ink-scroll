/*
 * The probe for annotate-pair.html, the same on both pages: it only calls
 * rough-notation's public API (window.RoughNotation) and reads what ends up
 * in the DOM, so whatever differs comes from the library under it.
 */
(function () {
  /** One configuration per element. */
  var CONFIGS = {
    u: { type: 'underline' },
    b: { type: 'box', padding: [4, 10] },
    c: { type: 'circle', iterations: 3 },
    h: { type: 'highlight', color: '#fd4' },
    s: { type: 'strike-through', rtl: true, strokeWidth: 3 },
    x: { type: 'crossed-off', iterations: 1, color: '#c33' },
    k: { type: 'bracket', brackets: ['left', 'right'], padding: 3 },
    m: { type: 'underline', multiline: true, animationDuration: 1200 },
    g1: { type: 'underline' },
    g2: { type: 'box', animationDuration: 400 },
    g3: { type: 'circle' },
    w: { type: 'underline', animate: false },
  };
  var made = {};
  var $ = function (id) { return document.getElementById(id); };
  var svgOf = function (id) {
    var el = $(id);
    return [el.nextElementSibling, el.previousElementSibling].find(function (n) {
      return n && n.matches && n.matches('svg.rough-annotation');
    }) || null;
  };

  window.__probe = {
    make: function (id, extra) {
      made[id] = RoughNotation.annotate($(id), Object.assign({}, CONFIGS[id], extra || {}));
    },
    makeAll: function () { for (var id in CONFIGS) window.__probe.make(id); },
    show: function (id) { made[id].show(); },
    hide: function (id) { made[id].hide(); },
    remove: function (id) { made[id].remove(); },
    isShowing: function (id) { return made[id].isShowing(); },
    showAll: function (ids) { (ids || Object.keys(made)).forEach(function (id) { made[id].show(); }); },
    group: function (ids) { RoughNotation.annotationGroup(ids.map(function (id) { return made[id]; })).show(); },
    set: function (id, name, value) { made[id][name] = value; },
    get: function (id, name) { return made[id][name]; },
    style: function (id, css) { $(id).style.cssText += css; },
    /** Every animation on the page, paused at `t` ms from its start. */
    pauseAt: function (t) {
      document.getAnimations().forEach(function (a) { a.pause(); a.currentTime = t; });
    },
    /** The svg, its strokes and their union box, relative to the element. */
    read: function (id) {
      var el = $(id);
      var svg = svgOf(id);
      if (!svg) return null;
      var er = el.getBoundingClientRect();
      var sr = svg.getBoundingClientRect();
      var paths = Array.prototype.slice.call(svg.querySelectorAll('path'));
      var box = null;
      var total = 0;
      var drawn = 0;
      paths.forEach(function (p) {
        var b = p.getBBox();
        var l = sr.left + b.x - er.left, t = sr.top + b.y - er.top;
        var r = l + b.width, btm = t + b.height;
        box = box ? [Math.min(box[0], l), Math.min(box[1], t), Math.max(box[2], r), Math.max(box[3], btm)] : [l, t, r, btm];
        var len = p.getTotalLength();
        var off = parseFloat(getComputedStyle(p).strokeDashoffset) || 0;
        total += len;
        drawn += Math.min(len, Math.max(0, len - off));
      });
      return {
        where: svg === el.nextElementSibling ? 'after' : 'before',
        cls: svg.getAttribute('class'),
        style: svg.getAttribute('style'),
        position: el.style.position,
        count: paths.length,
        attrs: paths.map(function (p) { return [p.getAttribute('fill'), p.getAttribute('stroke'), p.getAttribute('stroke-width')]; }),
        box: box && box.map(function (v) { return Math.round(v * 10) / 10; }),
        size: [Math.round(er.width), Math.round(er.height)],
        lines: el.getClientRects().length,
        drawn: total ? drawn / total : 0,
      };
    },
    /** Each stroke's animation: [delay, duration, easing], in pen order. */
    timeline: function (id) {
      var svg = svgOf(id);
      return Array.prototype.slice.call(svg.querySelectorAll('path')).map(function (p) {
        var a = p.getAnimations()[0];
        if (!a) return null;
        var t = a.effect.getTiming();
        var easing = t.easing !== 'linear' ? t.easing : a.effect.getKeyframes()[0].easing;
        return [Math.round(t.delay * 10) / 10, Math.round(t.duration * 10) / 10, easing];
      });
    },
  };
  window.__ready = true;
})();

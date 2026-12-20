/* Species scale: the three length facts, drawn instead of listed.

   Body length, shoulder height and tail length are the three figures on a
   species page that nobody can picture. "44 to 56 in" is a number you read
   and forget. A silhouette standing next to a person your own height is a
   size you feel, and it is the same information.

   The drawing is scaled by published head-body length, the one measurement
   that exists for all forty species (the IUCN SSC Cat Specialist Group
   publishes weight, head-body, tail, longevity and litter size, and no
   height at all). Shoulder height is read back off the fitted art rather
   than carried as data, so nothing on the page can disagree with the
   picture.

   The page owns the numbers: species and head-body length come off data
   attributes, so this file never has to be edited to add a species.

   Needs silhouettes40.js loaded first. Does nothing without it, which is
   the right failure: the facts above it still read fine on their own. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var HOUSECAT = { key: 'housecat', hb: 18 };   // reference animal, head-body in inches
  var DEF_IN = 69;                              // 5 ft 9
  var FT_MIN = 2, FT_MAX = 8;

  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
    return e;
  }
  function sil(key) {
    return (typeof SIL40 !== 'undefined' && SIL40[key]) ? SIL40[key] : null;
  }
  function human() {
    return (typeof HUMAN !== 'undefined') ? HUMAN : null;
  }

  /* A cat standing on y = 0 of the parent's coordinate system, scaled so
     its head-body length is `hbIn` inches, x growing right in inches. */
  function placeCat(parent, key, hbIn, cls) {
    var a = sil(key);
    if (!a) return 0;
    var k = hbIn / a.hbw;
    var w = a.bw * k;
    var mirror = a.flip ? 'translate(' + w + ' 0) scale(-1 1)' : '';
    var toFloor = 'translate(' + (-a.x0 * k) + ' ' + (a.ground * k) + ') scale(' + k + ' ' + (-k) + ')';
    var outer = el('g', { transform: (mirror + ' ' + toFloor).trim() });
    var inner = el('g', a.tr ? { transform: a.tr } : {});
    a.d.forEach(function (d) { inner.appendChild(el('path', { d: d, class: cls })); });
    outer.appendChild(inner);
    parent.appendChild(outer);
    return w;
  }
  function catWidth(key, hbIn) {
    var a = sil(key); return a ? a.bw * (hbIn / a.hbw) : 0;
  }
  function catShoulder(key, hbIn) {
    var a = sil(key); return a ? (a.ground - a.withers) * (hbIn / a.hbw) : 0;
  }
  /* Full drawn height, paws to the highest point. Labels hang off this,
     not off the shoulder: ears and a raised tail sit above the shoulder,
     so a shoulder-relative label lands on the animal. */
  function catTop(key, hbIn) {
    var a = sil(key); return a ? a.ground * (hbIn / a.hbw) : 0;
  }

  /* The person, placed like the cats but scaled by total height, since
     stature is the number the reader supplies. */
  function placeHuman(parent, heightIn, cls) {
    var a = human();
    if (!a) return 0;
    var k = heightIn / a.bh;
    var w = a.bw * k;
    var outer = el('g', { transform: 'translate(' + (-a.x0 * k) + ' ' + (a.ground * k) + ') scale(' + k + ' ' + (-k) + ')' });
    var inner = el('g', a.tr ? { transform: a.tr } : {});
    a.d.forEach(function (d) { inner.appendChild(el('path', { d: d, class: cls })); });
    outer.appendChild(inner);
    parent.appendChild(outer);
    return w;
  }
  function humanWidth(heightIn) {
    var a = human(); return a ? a.bw * (heightIn / a.bh) : 0;
  }

  function init(root) {
    var key = root.getAttribute('data-species');
    var hb = parseFloat(root.getAttribute('data-hb'));
    if (!sil(key) || !human() || !isFinite(hb)) return;   // leave the markup alone

    var svg = root.querySelector('.scale__svg');
    var cap = root.querySelector('.scale__caption');
    var ftI = root.querySelector('.scale__ft');
    var inI = root.querySelector('.scale__in');
    var cmI = root.querySelector('.scale__cm');
    var impG = root.querySelector('.scale__imp');
    var metG = root.querySelector('.scale__met');
    var hint = root.querySelector('.scale__hint');
    var bIn = root.querySelector('.scale__unit-in');
    var bCm = root.querySelector('.scale__unit-cm');
    if (!svg) return;

    var unit = 'in', heightIn = DEF_IN;
    var inToCm = function (i) { return Math.round(i * 2.54); };
    var fmtFt = function (i) { return Math.floor(i / 12) + '\u2032' + Math.round(i % 12) + '\u2033'; };

    function paint() {
      var W = 640, H = 300, pad = 24;
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      var catS = catShoulder(key, hb);
      // One scale for the scene, set by whichever is taller. Shrink the
      // person and the cat grows on screen: that is the whole point.
      var tallest = Math.max(heightIn, catS * 1.25);
      var sceneH = tallest * 1.12;
      var personW = humanWidth(heightIn);
      var gap = tallest * 0.10;
      var hcW0 = catWidth(HOUSECAT.key, HOUSECAT.hb);
      var catW0 = catWidth(key, hb);
      var sceneW = personW + gap + catW0 + gap + hcW0;
      var k = Math.min((W - pad * 2) / sceneW, (H - pad * 2) / sceneH);

      var groundY = H - pad - 14;
      var Y = function (y) { return groundY - y * k; };
      var root_g = el('g');
      root_g.appendChild(el('line', { x1: pad, y1: groundY, x2: W - pad, y2: groundY, class: 'scale__ground' }));

      var x = pad + Math.max(0, (W - pad * 2 - sceneW * k) / 2);

      var hg = el('g', { transform: 'translate(' + x + ' ' + groundY + ') scale(' + k + ' ' + (-k) + ')' });
      placeHuman(hg, heightIn, 'scale__human');
      root_g.appendChild(hg);
      var t = el('text', { x: x + personW * k * 0.5, y: Y(heightIn) - 6, class: 'scale__tag', 'text-anchor': 'middle' });
      t.textContent = 'you';
      root_g.appendChild(t);
      x += (personW + gap) * k;

      var cg = el('g', { transform: 'translate(' + x + ' ' + groundY + ') scale(' + k + ' ' + (-k) + ')' });
      var catPx = placeCat(cg, key, hb, 'scale__cat') * k;
      root_g.appendChild(cg);

      // Shoulder line run back to the person, so the two are read against
      // the same rule. No figure on it: where it lands on your leg is the
      // comparison, and the inches would only ask you to convert a number
      // back into the picture you are already looking at.
      var shoulderPx = Y(catS);
      root_g.appendChild(el('line', {
        x1: x - (personW + gap) * k + personW * k * 0.5, y1: shoulderPx,
        x2: x + catPx * 0.62, y2: shoulderPx, class: 'scale__dash'
      }));

      // Nose to tail tip, measured across the drawing's own width. The rule
      // has a tick at each end, so it already says what it spans.
      var yA = Y(catS) - 14;
      root_g.appendChild(el('line', { x1: x, y1: yA, x2: x + catPx, y2: yA, class: 'scale__rule' }));
      root_g.appendChild(el('line', { x1: x, y1: yA - 4, x2: x, y2: yA + 4, class: 'scale__rule' }));
      root_g.appendChild(el('line', { x1: x + catPx, y1: yA - 4, x2: x + catPx, y2: yA + 4, class: 'scale__rule' }));
      var tA = el('text', { x: x + catPx / 2, y: yA - 5, class: 'scale__dim', 'text-anchor': 'middle' });
      tA.textContent = Math.round(catW0) + ' in';
      root_g.appendChild(tA);
      x += catPx + gap * k;

      var hx = Math.min(x, W - pad - hcW0 * k);
      var hcg = el('g', { transform: 'translate(' + hx + ' ' + groundY + ') scale(' + k + ' ' + (-k) + ')' });
      placeCat(hcg, HOUSECAT.key, HOUSECAT.hb, 'scale__alt');
      root_g.appendChild(hcg);
      var th = el('text', { x: hx + hcW0 * k * 0.5, y: Y(catTop(HOUSECAT.key, HOUSECAT.hb)) - 6, class: 'scale__tag', 'text-anchor': 'middle' });
      th.textContent = 'House cat';
      root_g.appendChild(th);

      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.appendChild(root_g);
      svg.setAttribute('aria-label',
        root.getAttribute('data-name') + ' drawn to scale beside a ' +
        fmtFt(heightIn) + ' person and a house cat. Nose to tail tip about ' +
        Math.round(catW0) + ' inches, shoulder about ' + Math.round(catS) + ' inches.');
      if (cap) cap.textContent = 'Drawn to scale with a ' + fmtFt(heightIn) + ' adult and a house cat.';
    }

    function syncFields() {
      if (unit === 'in') {
        var total = Math.round(heightIn);
        ftI.value = Math.floor(total / 12);
        inI.value = total % 12;
      } else {
        cmI.value = inToCm(heightIn);
      }
    }
    function showHint() {
      hint.textContent = unit === 'in' ? inToCm(heightIn) + ' cm' : fmtFt(heightIn);
    }
    /* 5 ft 11 plus one click is 6 ft, not a dead end. The inches box may
       reach exactly 12 and -1, one step past either end, and a value
       landing there carries into feet. Only 12 and -1 carry: typing a
       two digit figure passes through 1 on its way to 14, and normalising
       on every keystroke would move the caret out from under the typist. */
    function carryInches() {
      if (unit !== 'in') return;
      var ft = parseFloat(ftI.value), inch = parseFloat(inI.value);
      if (!isFinite(inch) || !isFinite(ft)) return;
      if (inch === 12) {
        if (ft + 1 <= FT_MAX) { ftI.value = ft + 1; inI.value = 0; } else { inI.value = 11; }
      } else if (inch === -1) {
        if (ft - 1 >= FT_MIN) { ftI.value = ft - 1; inI.value = 11; } else { inI.value = 0; }
      }
    }
    function read() {
      carryInches();
      var inches;
      if (unit === 'in') {
        var ft = parseFloat(ftI.value), inch = parseFloat(inI.value);
        // Either box may be mid-edit and empty; treat a blank as zero
        // rather than throwing the whole reading away.
        inches = (isFinite(ft) ? ft : 0) * 12 + (isFinite(inch) ? inch : 0);
        if (!isFinite(ft) && !isFinite(inch)) return;
      } else {
        var cm = parseFloat(cmI.value);
        if (!isFinite(cm)) return;
        inches = cm / 2.54;
      }
      // Bounds are exactly what the boxes can spell, so the field can
      // never show a height the drawing is not using.
      heightIn = Math.min(FT_MAX * 12 + 11, Math.max(FT_MIN * 12, inches));
      paint(); showHint();
    }
    function setUnit(u) {
      unit = u;
      bIn.setAttribute('aria-pressed', String(u === 'in'));
      bCm.setAttribute('aria-pressed', String(u === 'cm'));
      impG.hidden = u !== 'in';
      metG.hidden = u !== 'cm';
      syncFields(); showHint();
    }

    ['input', 'change'].forEach(function (ev) {
      [ftI, inI, cmI].forEach(function (f) {
        f.addEventListener(ev, function () {
          read();
          if (ev === 'change') syncFields();
        });
      });
    });
    bIn.addEventListener('click', function () { setUnit('in'); });
    bCm.addEventListener('click', function () { setUnit('cm'); });

    root.hidden = false;
    setUnit('in');
    paint();
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-species][data-hb]');
    for (var i = 0; i < nodes.length; i++) init(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

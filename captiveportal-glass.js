/* ทำให้ขอบกล่อง .glass หักเหภาพพื้นหลังเหมือนแก้วหนา
   ใช้ได้เฉพาะเบราว์เซอร์ตระกูล Chromium เบราว์เซอร์อื่นจะเห็นกระจกเบลอจาก CSS แทน
   หน้าเว็บทำงานได้ตามปกติแม้ไฟล์นี้โหลดไม่สำเร็จ */
(function () {
  'use strict';

  if (!/Chrome\/\d/.test(navigator.userAgent) || !window.ResizeObserver ||
      !window.CSS || !CSS.supports('backdrop-filter', 'url(#a) blur(1px)')) { return; }

  var NS = 'http://www.w3.org/2000/svg';
  var EDGE = 14;   // ความกว้างของขอบที่หักเห (px)
  var BEND = -90;  // แรงหักเห ค่าลบดึงภาพจากด้านในออกมาที่ขอบ

  function add(parent, name, attrs) {
    var node = document.createElementNS(NS, name);
    for (var key in attrs) { node.setAttribute(key, attrs[key]); }
    parent.appendChild(node);
    return node;
  }

  // แผนที่การเลื่อนพิกเซล: แดง = แนวนอน น้ำเงิน = แนวตั้ง ตรงกลางเป็นค่ากลางจึงไม่บิด
  function lensMap(w, h, radius) {
    var box = 'width="' + w + '" height="' + h + '"';
    return 'data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="' + NS + '" ' + box + '><defs>' +
      '<linearGradient id="x"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>' +
      '<linearGradient id="y" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>' +
      '<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + EDGE / 2 + '"/></filter></defs>' +
      '<rect ' + box + ' fill="url(#x)"/>' +
      '<rect ' + box + ' fill="url(#y)" style="mix-blend-mode:screen"/>' +
      '<rect x="' + EDGE + '" y="' + EDGE + '" width="' + Math.max(0, w - 2 * EDGE) +
      '" height="' + Math.max(0, h - 2 * EDGE) + '" rx="' + Math.max(0, radius - EDGE / 2) +
      '" fill="rgb(128,0,128)" filter="url(#b)"/></svg>');
  }

  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', 0);
  defs.setAttribute('height', 0);
  defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  document.body.appendChild(defs);

  Array.prototype.forEach.call(document.querySelectorAll('.glass'), function (panel, i) {
    var id = 'lens' + i;
    var filter = add(defs, 'filter', {
      id: id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, 'color-interpolation-filters': 'sRGB'
    });
    var map = add(filter, 'feImage', { x: 0, y: 0, preserveAspectRatio: 'none', result: 'map' });
    add(filter, 'feDisplacementMap', {
      'in': 'SourceGraphic', in2: 'map', scale: BEND, xChannelSelector: 'R', yChannelSelector: 'B'
    });

    new ResizeObserver(function () {
      var w = panel.offsetWidth, h = panel.offsetHeight;
      if (!w || !h) { return; }
      [filter, map].forEach(function (node) {
        node.setAttribute('width', w);
        node.setAttribute('height', h);
      });
      map.setAttribute('href', lensMap(w, h, parseFloat(getComputedStyle(panel).borderTopLeftRadius)));
      panel.style.setProperty('--lens', 'url(#' + id + ')');
      panel.classList.add('has-lens');
    }).observe(panel);
  });
})();

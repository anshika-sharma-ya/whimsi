'use strict';

// Whimsi sticker set: small original SVG illustrations (no emoji anywhere in the UI).
// Usage: WhimsiStickers.sticker('heart') returns an <svg> element.

(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1f1a1c';

  const C = {
    pink: '#ee6aa7', blush: '#ffb8d4', sun: '#ffd95a', teal: '#8fd9e0', lime: '#b9e38a',
    lav: '#cdb8ff', red: '#ff6b6b', white: '#ffffff', cream: '#fffaf3', green: '#4cae78',
  };

  function el(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
    return node;
  }

  // Each sticker is a list of [tag, attributes]. Shared stroke defaults are applied to every shape.
  const ART = {
    star: [
      ['polygon', { points: '32,5 40,23 59,25 44,38 49,57 32,47 15,57 20,38 5,25 24,23', fill: C.sun }],
    ],
    heart: [
      ['path', { d: 'M32 57C10 41 5 27 11 17C17 8 28 10 32 19C36 10 47 8 53 17C59 27 54 41 32 57Z', fill: C.pink }],
      ['path', { d: 'M18 21C20 18 24 18 26 21', fill: 'none', stroke: C.white, 'stroke-width': 3 }],
    ],
    sparkle: [
      ['path', { d: 'M32 4C34 22 42 30 60 32C42 34 34 42 32 60C30 42 22 34 4 32C22 30 30 22 32 4Z', fill: C.sun }],
    ],
    envelope: [
      ['rect', { x: 6, y: 14, width: 52, height: 37, rx: 5, fill: C.white }],
      ['path', { d: 'M7 17L32 36L57 17', fill: 'none' }],
      ['circle', { cx: 32, cy: 36, r: 6, fill: C.pink }],
    ],
    flower: [
      ['circle', { cx: 32, cy: 17, r: 11, fill: C.blush }],
      ['circle', { cx: 47, cy: 28, r: 11, fill: C.blush }],
      ['circle', { cx: 41, cy: 46, r: 11, fill: C.blush }],
      ['circle', { cx: 23, cy: 46, r: 11, fill: C.blush }],
      ['circle', { cx: 17, cy: 28, r: 11, fill: C.blush }],
      ['circle', { cx: 32, cy: 33, r: 8, fill: C.sun }],
    ],
    crown: [
      ['path', { d: 'M7 49L11 20L24 33L32 13L40 33L53 20L57 49Z', fill: C.sun }],
      ['path', { d: 'M7 49H57V55H7Z', fill: C.pink }],
      ['circle', { cx: 11, cy: 18, r: 3, fill: C.pink }],
      ['circle', { cx: 32, cy: 11, r: 3, fill: C.pink }],
      ['circle', { cx: 53, cy: 18, r: 3, fill: C.pink }],
    ],
    cloud: [
      ['path', { d: 'M17 47C6 47 4 32 15 30C15 19 30 15 37 24C46 18 58 27 52 37C60 39 58 47 49 47Z', fill: C.teal }],
      ['path', { d: 'M18 26C20 23 23 22 26 23', fill: 'none', stroke: C.white, 'stroke-width': 3 }],
    ],
    smiley: [
      ['circle', { cx: 32, cy: 32, r: 25, fill: C.sun }],
      ['circle', { cx: 23, cy: 27, r: 3, fill: INK, 'stroke-width': 1 }],
      ['circle', { cx: 41, cy: 27, r: 3, fill: INK, 'stroke-width': 1 }],
      ['path', { d: 'M20 38Q32 50 44 38', fill: 'none' }],
      ['circle', { cx: 17, cy: 36, r: 4, fill: C.blush, stroke: 'none' }],
      ['circle', { cx: 47, cy: 36, r: 4, fill: C.blush, stroke: 'none' }],
    ],
    bubble: [
      ['path', { d: 'M10 12H54Q59 12 59 17V40Q59 45 54 45H35L22 57V45H10Q5 45 5 40V17Q5 12 10 12Z', fill: C.lav }],
      ['circle', { cx: 21, cy: 29, r: 2.6, fill: INK, 'stroke-width': 1 }],
      ['circle', { cx: 32, cy: 29, r: 2.6, fill: INK, 'stroke-width': 1 }],
      ['circle', { cx: 43, cy: 29, r: 2.6, fill: INK, 'stroke-width': 1 }],
    ],
    strawberry: [
      ['path', { d: 'M32 58C13 46 9 30 15 24C23 17 41 17 49 24C55 30 51 46 32 58Z', fill: C.red }],
      ['path', { d: 'M21 20L32 10L43 20L32 25Z', fill: C.lime }],
      ['ellipse', { cx: 25, cy: 33, rx: 1.8, ry: 2.6, fill: C.sun, 'stroke-width': 1 }],
      ['ellipse', { cx: 39, cy: 33, rx: 1.8, ry: 2.6, fill: C.sun, 'stroke-width': 1 }],
      ['ellipse', { cx: 32, cy: 41, rx: 1.8, ry: 2.6, fill: C.sun, 'stroke-width': 1 }],
      ['ellipse', { cx: 27, cy: 47, rx: 1.8, ry: 2.6, fill: C.sun, 'stroke-width': 1 }],
      ['ellipse', { cx: 37, cy: 47, rx: 1.8, ry: 2.6, fill: C.sun, 'stroke-width': 1 }],
    ],
    magnifier: [
      ['line', { x1: 40, y1: 40, x2: 57, y2: 57, 'stroke-width': 7 }],
      ['circle', { cx: 26, cy: 26, r: 18, fill: C.teal }],
      ['path', { d: 'M16 22C18 17 22 14 27 14', fill: 'none', stroke: C.white, 'stroke-width': 3 }],
    ],
    phone: [
      ['rect', { x: 17, y: 5, width: 30, height: 54, rx: 7, fill: C.lav }],
      ['rect', { x: 22, y: 13, width: 20, height: 30, rx: 3, fill: C.white }],
      ['circle', { cx: 32, cy: 51, r: 3, fill: C.white }],
      ['path', { d: 'M32 35C26 31 25 26 28 24C30 23 32 24 32 26C32 24 34 23 36 24C39 26 38 31 32 35Z', fill: C.pink, 'stroke-width': 2 }],
    ],

    // status marks used in result breakdowns
    'mark-right': [
      ['circle', { cx: 32, cy: 32, r: 25, fill: C.lime }],
      ['path', { d: 'M20 33L29 42L45 23', fill: 'none', 'stroke-width': 5 }],
    ],
    'mark-wrong': [
      ['circle', { cx: 32, cy: 32, r: 25, fill: C.blush }],
      ['path', { d: 'M22 22L42 42M42 22L22 42', fill: 'none', 'stroke-width': 5 }],
    ],
    'mark-pending': [
      ['circle', { cx: 32, cy: 32, r: 25, fill: C.sun }],
      ['path', { d: 'M32 17V33L43 40', fill: 'none', 'stroke-width': 5 }],
    ],
    close: [
      ['path', { d: 'M16 16L48 48M48 16L16 48', fill: 'none', 'stroke-width': 7 }],
    ],
  };

  function sticker(name, className) {
    const art = ART[name] || ART.star;
    const svg = el('svg', {
      viewBox: '0 0 64 64',
      class: 'sticker-svg' + (className ? ' ' + className : ''),
      'aria-hidden': 'true',
      focusable: 'false',
    });
    for (const [tag, attrs] of art) {
      svg.append(el(tag, Object.assign({
        stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
      }, attrs)));
    }
    return svg;
  }

  window.WhimsiStickers = { sticker };
})();

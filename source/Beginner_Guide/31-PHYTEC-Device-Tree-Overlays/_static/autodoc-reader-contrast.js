// Sphinx reuses styled headings in navigation, and themes give callouts,
// tables and sidebar links different backgrounds. Use the actual surface.
(() => {
  'use strict';
  const adjusted = new WeakMap();
  const rgb = value => /^rgba?\(/.test(value) ? value.match(/[.\d]+/g).map(Number) : null;
  function luminance(color) {
    return [0.2126, 0.7152, 0.0722].reduce((total, weight, i) => {
      const v = color[i] / 255;
      return total + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    }, 0);
  }

  function readable(ink, paper) {
    const bg = luminance(paper);
    const end = bg > 0.179 ? 0 : 255;
    // Leave readable author colors alone. For corrections on dark pages,
    // aim for bright body text instead of stopping at barely legible gray.
    const target = end === 255 ? Math.min(10, 1.05 / (bg + .05)) : 4.5;
    for (let i = 0; i <= 20; i++) {
      const shade = ink.slice(0, 3).map(c => Math.round(c + (end - c) * i / 20));
      const fg = luminance(shade);
      if ((Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) >= (i ? target : 4.5)) return shade;
    }
  }

  function refresh(root) {
    const doc = root.ownerDocument || root;
    const style = node => doc.defaultView.getComputedStyle(node);
    const backgrounds = new Map();
    function background(node) {
      if (!node) return [255, 255, 255];
      if (backgrounds.has(node)) return backgrounds.get(node);
      const value = rgb(style(node).backgroundColor);
      if (!value) return null;
      const alpha = value[3] ?? 1;
      const result = alpha === 1 ? value : background(node.parentElement)
        ?.map((under, i) => value[i] * alpha + under * (1 - alpha));
      backgrounds.set(node, result);
      return result;
    }
    const nodes = root.querySelectorAll('span[class*="adfmt-"], [data-adfmt-ink], .admonition-title, .admonition p, ' +
      '.wy-menu-vertical a, .sphinxsidebar a, .sidebar-tree a, .md-nav__link, .bd-sidebar a, #word-outline a');
    // Batch style reads between writes. Never accumulate corrections on toggle.
    for (const node of nodes) {
      if (!adjusted.has(node)) continue;
      node.style.setProperty('color', ...adjusted.get(node));
      adjusted.delete(node);
    }
    const updates = [];
    for (const node of nodes) {
      const fg = rgb(style(node).color);
      const paper = background(node);
      if (!fg || !paper) continue;
      const original = node.dataset.adfmtInk || node.classList.value.match(/\badfmt-[biu]*x([\da-f]{6})\b/)?.[1];
      const ink = /^#?[\da-f]{6}$/i.test(original) && !node.closest('a,nav,.admonition-title')
        ? original.match(/[\da-f]{2}/gi).map(pair => parseInt(pair, 16)) : fg;
      const shade = readable(ink, paper);
      if (shade && shade.some((c,i) => c !== fg[i])) updates.push([node, shade]);
    }
    for (const [node, shade] of updates) {
      adjusted.set(node, [node.style.color, node.style.getPropertyPriority('color')]);
      node.style.setProperty('color', 'rgb(' + shade.join(',') + ')', 'important');
    }
  }

  window.autoDocContrast = refresh;
  function start() {
    let pending;
    function schedule() {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => refresh(document));
    }
    const observer = new MutationObserver(schedule);
    const config = {attributes:true, attributeFilter:['class','data-theme','data-mode','data-md-color-scheme']};
    observer.observe(document.documentElement, config);
    observer.observe(document.body, config);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

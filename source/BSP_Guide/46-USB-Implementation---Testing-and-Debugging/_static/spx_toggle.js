// Runs in the generated documentation, including local file:// builds.
(function (options) {
  'use strict';
  const assets = new URL('.', document.currentScript.src).href;
  function button(label, className) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = className;
    node.textContent = label;
    return node;
  }

  function sidebar() {
    const nav = document.querySelector('.wy-nav-side, .sidebar-drawer, .bd-sidebar-primary, .md-sidebar--primary, .sphinxsidebar');
    if (!nav || nav.classList.contains('hide-on-wide') || document.getElementById('spx-sidebar-toggle')) return;
    const brand = nav.querySelector('.wy-side-nav-search');
    const host = brand || document.querySelector('main, [role="main"], .body, .md-content');
    if (!host) return;
    const root = document.documentElement;
    const key = 'spx:sidebar:' + assets;
    const toggle = button('', 'spx-sidebar-toggle');
    toggle.id = 'spx-sidebar-toggle';
    toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
    if (!nav.id) nav.id = 'spx-sidebar';
    toggle.setAttribute('aria-controls', nav.id);
    nav.classList.add('spx-primary');
    const title = brand && brand.querySelector(':scope > a, :scope > div.project');
    function positionToggle() {
      if (!title || toggle.parentNode !== brand) return;
      // Both rows use the same left edge, so measuring does not change the fit.
      const gap = parseFloat(getComputedStyle(brand).columnGap) || 9;
      const room = title.getBoundingClientRect().left - toggle.getBoundingClientRect().right;
      brand.classList.toggle('spx-toggle-above', room >= gap);
    }
    // Let themes with a mobile drawer handle narrow screens themselves.
    const mobile = matchMedia(nav.matches('.sidebar-drawer') ? '(max-width: 63em)' :
      nav.matches('.bd-sidebar-primary') ? '(max-width: 991px)' :
      nav.matches('.md-sidebar--primary') ? '(max-width: 76.1875em)' : '(max-width: 768px)');
    let collapsed = false;
    try { collapsed = localStorage.getItem(key) === '1'; } catch (_) {}
    function render() {
      const hidden = collapsed && !mobile.matches;
      root.classList.toggle('spx-sidebar-collapsed', hidden);
      if (mobile.matches) {
        toggle.remove();
        if (brand) brand.classList.remove('spx-brand', 'spx-toggle-above');
        return;
      }
      if (brand) brand.classList.add('spx-brand');
      // Match keyboard order to the title, toggle and search field.
      const container = brand && hidden ? document.body : host;
      if (toggle.parentNode !== container) {
        if (container === brand) brand.insertBefore(toggle, brand.querySelector(':scope > [role="search"]'));
        else container.prepend(toggle);
      }
      toggle.title = hidden ? 'Show sidebar' : 'Hide sidebar';
      toggle.setAttribute('aria-label', toggle.title);
      toggle.setAttribute('aria-expanded', String(!hidden));
      positionToggle();
    }
    toggle.addEventListener('click', () => {
      collapsed = !collapsed;
      try { localStorage.setItem(key, collapsed ? '1' : '0'); } catch (_) {}
      render();
      toggle.focus({preventScroll: true});
    });
    mobile.addListener(render);
    render();
    if (title && window.ResizeObserver) {
      const observer = new ResizeObserver(positionToggle);
      [brand, title, toggle].forEach(node => observer.observe(node));
    } else if (title) {
      window.addEventListener('resize', positionToggle);
      window.addEventListener('load', positionToggle);
      if (document.fonts) document.fonts.ready.then(positionToggle);
    }
  }

  function readingTools() {
    const meter = document.createElement('div');
    const top = button('↑ Top', 'spx-top');
    if (options.progress) {
      meter.className = 'spx-progress';
      meter.setAttribute('aria-hidden', 'true');
      document.body.appendChild(meter);
    }
    if (options.top) {
      top.setAttribute('aria-label', 'Back to top');
      top.addEventListener('click', () => {
        window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
        const start = document.querySelector('main, [role="main"], h1');
        if (start) {
          if (!start.hasAttribute('tabindex')) start.tabIndex = -1;
          start.focus({preventScroll: true});
        }
      });
      document.body.appendChild(top);
    }
    function update() {
      const height = document.scrollingElement.scrollHeight - innerHeight;
      meter.style.transform = 'scaleX(' + (height > 0 ? Math.min(1, Math.max(0, scrollY / height)) : 0) + ')';
      top.hidden = scrollY < Math.min(280, innerHeight / 2);
    }
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    if (window.ResizeObserver) new ResizeObserver(update).observe(document.body);
    update();
  }

  function shellCommands(text, consoleBlock) {
    // Never treat an arbitrary "# explanation" as a root command.
    const prompt = /^\s*(?:[$%]|=>|U-Boot>|(?:[\w.-]+@[\w.-]+(?::[^#$]*)?|\[[^\]]+\])[$#%])[\t ]+/;
    const rows = text.split(/\r?\n/);
    const prompted = rows.some(line => prompt.test(line));
    if (!prompted && !consoleBlock) return text; // scripts and output are not transcripts
    const commands = [];
    let continued = false;
    for (const row of rows) {
      let line = row;
      if (prompt.test(row)) line = row.replace(prompt, '');
      else if (continued) line = row.replace(/^> /, '');
      else if (prompted) continue;
      if (!line.trim() || /^\s*#/.test(line)) continue;
      // Keep literal hashes in quotes, variables, escaped text and CAN frames.
      let quote = '';
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '\\' && quote !== "'") { i++; continue; }
        if (quote) { if (ch === quote) quote = ''; }
        else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
        else if (ch === '#' && /\s/.test(line[i-1])) {
          line = line.slice(0,i).trimEnd();
          break;
        }
      }
      commands.push(line);
      continued = /\\\s*$/.test(line);
    }
    return commands.join('\n');
  }

  function copyText(pre) {
    const code = pre.cloneNode(true);
    code.querySelectorAll('.linenos, .lineno').forEach(el => el.remove());
    let text = code.textContent;
    // Older projects also put prompted commands in Bash blocks. Strip only
    // the prompt and its separator, not variables, comments or indentation.
    if (pre.closest('.highlight-console, .highlight-shell-session, .highlight-shell, .highlight-bash, .highlight-sh')) {
      if (options.commands) return shellCommands(text, pre.closest('.highlight-console, .highlight-shell-session'));
      text = text.replace(/^([ \t]*)\$[ \t](?=[^\r\n]*\S)/gm, '$1');
    }
    return text;
  }

  async function copy(text) {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Local files and embedded previews may lack Clipboard API access.
      const field = document.createElement('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      const active = document.activeElement;
      document.body.appendChild(field);
      field.select();
      try { return document.execCommand('copy'); }
      catch (_) { return false; }
      finally { field.remove(); active.focus({preventScroll:true}); }
    }
  }

  function articleTools(article) {
    const headings = Array.from(article.querySelectorAll('h1,h2,h3,h4,h5,h6'))
      .filter(h => !h.closest('nav,aside,footer,.sidebar,.toc,.bd-sidebar-secondary'));
    const first = headings[0];
    if (!first) return;
    const bar = document.createElement('div');
    bar.className = 'spx-tools';
    if (options.time) {
      const minutes = Math.max(1, Math.ceil((article.textContent.match(/\S+/g) || []).length / 220));
      const label = document.createElement('span');
      label.className = 'spx-time';
      label.textContent = minutes + ' min read';
      bar.append(label);
    }
    if (options.dark) {
      const theme = button('', 'spx-mode');
      const key = 'spx:mode:' + assets;
      let dark = false;
      try { dark = localStorage.getItem(key) === 'dark'; } catch (_) {}
      function renderMode() {
        document.documentElement.classList.toggle('spx-dark', dark);
        document.documentElement.classList.toggle('spx-light', !dark);
        if (document.body.hasAttribute('data-theme')) document.body.dataset.theme = dark ? 'dark' : 'light';
        if (document.documentElement.hasAttribute('data-theme')) document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        theme.textContent = dark ? '☀ Light' : '☾ Dark';
        theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      }
      theme.onclick = () => {
        dark = !dark;
        try { localStorage.setItem(key, dark ? 'dark' : 'light'); } catch (_) {}
        renderMode();
      };
      renderMode();
      bar.append(theme);
    }
    if (bar.childElementCount) first.before(bar);
    const sections = headings.map(h => ({h, id:h.id || h.parentElement.id,
      title:h.textContent.replace(/[¶#]\s*$/, '').trim()})).filter(s => s.id);
    if (options.follow || options.expand) navigation(sections, first);
    if (options.share) for (const {h, id, title} of sections) {
      const share = button('', 'spx-share');
      share.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14l4-4m-5 1-3 3a4 4 0 0 0 6 6l3-3m0-4 3-3a4 4 0 0 0-6-6L9 7"/></svg>';
      const label = 'Copy link to ' + title;
      function describe(value) {
        share.title = value;
        share.setAttribute('aria-label', value);
      }
      describe(label);
      share.setAttribute('aria-live','polite');
      let timer;
      share.onclick = async () => {
        const link = new URL(location.href);
        link.hash = encodeURIComponent(id);
        const ok = await copy(link.href);
        describe(ok ? 'Link copied!' : 'Copy unavailable');
        share.dataset.result = ok ? '✓' : '!';
        clearTimeout(timer);
        timer = setTimeout(() => { delete share.dataset.result; describe(label); }, 1800);
      };
      h.classList.add('spx-heading');
      h.append(share);
    }
  }

  function navigation(sections, first) {
    let menu = document.querySelector('.wy-menu-vertical,.sidebar-tree,.bd-docs-nav,.sphinxsidebar,.md-nav--primary');
    const local = menu && Array.from(menu.querySelectorAll('a[href]')).some(a =>
      a.pathname === location.pathname && a.hash && sections.some(s => '#' + encodeURIComponent(s.id) === a.hash));
    // Some themes render just a project tree, without this page's sections.
    if (!local && sections.length > 1) {
      const outline = document.createElement('nav');
      outline.className = 'spx-local-outline';
      outline.setAttribute('aria-label','On this page');
      const list = document.createElement('ul');
      for (const {h, id, title} of sections) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + encodeURIComponent(id);
        link.textContent = title;
        li.style.paddingLeft = Math.max(0, Number(h.tagName[1])-1) * 9 + 'px';
        li.append(link);
        list.append(li);
      }
      outline.append(list);
      if (menu) menu.prepend(outline);
      else { first.before(outline); menu = outline; }
    }
    if (!menu || !options.expand) return;
    const trees = Array.from(menu.querySelectorAll('li > ul, .spx-local-outline > ul'));
    if (!trees.length) return;
    const controls = document.createElement('div');
    controls.className = 'spx-branches';
    function setTree(open) {
      for (const tree of trees) {
        const item = tree.parentElement;
        const checkbox = item.querySelector(':scope > input[type=checkbox]');
        if (item.matches('li') && item.closest('.wy-menu-vertical') && !item.closest('.spx-local-outline')) {
          item.classList.toggle('current', open);
          item.setAttribute('aria-expanded', String(open));
        } else if (checkbox) checkbox.checked = open;
        else tree.hidden = !open;
      }
    }
    for (const open of [true,false]) {
      const action = button(open ? 'Expand all' : 'Collapse all', 'spx-tree');
      action.onclick = () => setTree(open);
      controls.append(action);
    }
    menu.prepend(controls);
  }

  function imageViewer(article) {
    const viewer = document.createElement('dialog');
    viewer.className = 'spx-viewer';
    viewer.setAttribute('aria-label','Image viewer');
    const tools = document.createElement('div');
    const pane = document.createElement('div');
    const picture = new Image();
    pane.append(picture);
    viewer.append(tools, pane);
    document.body.append(viewer);
    let scale = 1;
    function zoom(next) {
      scale = Math.min(8, Math.max(1, next));
      const fit = Math.min(pane.clientWidth / picture.naturalWidth, pane.clientHeight / picture.naturalHeight);
      if (!Number.isFinite(fit)) return;
      const x = (pane.scrollLeft + pane.clientWidth/2) / pane.scrollWidth;
      const y = (pane.scrollTop + pane.clientHeight/2) / pane.scrollHeight;
      picture.style.width = Math.round(fit * picture.naturalWidth * scale) + 'px';
      pane.scrollLeft = x * pane.scrollWidth - pane.clientWidth/2;
      pane.scrollTop = y * pane.scrollHeight - pane.clientHeight/2;
    }
    const close = () => viewer.close();
    for (const [label, glyph, run] of [['Zoom out','−',()=>zoom(scale/1.5)], ['Fit image','Fit',()=>zoom(1)],
        ['Zoom in','+',()=>zoom(scale*1.5)], ['Close image','×',close]]) {
      const control = button(glyph,'spx-image-control');
      control.title = label;
      control.setAttribute('aria-label',label);
      control.onclick = run;
      tools.append(control);
    }
    picture.onload = () => zoom(1);
    pane.onclick = e => { if (e.target === pane) close(); };
    viewer.onkeydown = e => {
      if (['+','='].includes(e.key)) zoom(scale*1.5);
      if (e.key === '-') zoom(scale/1.5);
      if (e.key === '0') zoom(1);
    };
    window.addEventListener('resize', () => { if (viewer.open) zoom(scale); });
    if (!viewer.showModal) return;
    for (const img of article.querySelectorAll('img')) {
      const link = img.closest('a');
      if (img.closest('nav,footer,button,.logo') || (link && link.href !== img.src && link.href !== img.currentSrc)) continue;
      const target = link || img;
      if (!link) {
        img.tabIndex = 0;
        img.setAttribute('role','button');
        img.setAttribute('aria-label','Zoom: ' + (img.alt || 'image'));
        img.onkeydown = e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); }
        };
      }
      target.classList.add('spx-enlarge');
      target.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        picture.alt = img.alt;
        viewer.showModal();
        picture.src = img.currentSrc || img.src;
        if (picture.complete) zoom(1);
      });
    }
  }

  function init() {
    if (options.sidebar) sidebar();
    if (options.top || options.progress) readingTools();
    const article = document.querySelector('article[role=main], .bd-article, .md-content__inner, .rst-content [role=main], .body[role=main]') ||
      document.querySelector('article, [role=main], main, .body');
    if (article && !document.getElementById('word-live-preview')) {
      if (options.dark || options.share || options.time || options.follow || options.expand) articleTools(article);
      if (options.zoom) imageViewer(article);
    }
    if (options.copy) document.querySelectorAll('.highlight pre, pre.literal-block').forEach(pre => {
      const block = pre.closest('.highlight') || pre;
      if (pre.closest('.linenos') || block.querySelector('.copybtn,.spx-copy')) return;
      const action = button('', 'spx-copy');
      action.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        '<g><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/></g>' +
        '<path class="spx-check" d="M4 12l5 5L20 6"/><path class="spx-error" d="M6 6l12 12M6 18L18 6"/></svg>';
      action.setAttribute('aria-live', 'polite');
      function status(state, label) {
        action.dataset.state = state;
        action.title = label;
        action.setAttribute('aria-label', label);
      }
      let reset;
      status('ready', 'Copy code');
      let parent = block;
      if (block === pre) {
        parent = document.createElement('div');
        pre.before(parent);
        parent.append(pre);
      }
      parent.classList.add('spx-code');
      parent.append(action);
      action.addEventListener('click', async () => {
        const copied = await copy(copyText(pre));
        clearTimeout(reset);
        if (copied) status('copied', 'Copied!');
        else status('failed', 'Copy unavailable. Select and copy the code manually.');
        reset = setTimeout(() => status('ready', 'Copy code'), 1800);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})({"sidebar": false, "progress": false, "top": false, "copy": false, "commands": false, "dark": true, "zoom": false, "share": false, "time": false, "follow": false, "expand": false});

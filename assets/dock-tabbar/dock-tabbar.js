/* ============================================================
   手机端 Dock 栏 · 注入与状态同步
   ------------------------------------------------------------
   来源：两面妆原料货架系统 _h5/app.html（_mobTabbarInject / syncTab 抽离）
   用法：
     DockBar.init({ tabs:[...], active:'shelf', onSelect:fn })
     DockBar.setActive('recipe')
     DockBar.setBadge('tasks', 3)      // 0 / null 清除
     DockBar.setHidden(true)           // 二级页隐藏（= 原 tabbar-off）
     DockBar.setKeyboardHidden(true)   // 键盘弹出隐藏
   ============================================================ */
(function (global) {
  'use strict';

  /* ---- 内置图标（stroke 风格，24×24，沿用原项目 path） ---- */
  var ICONS = {
    package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/><path d="M12 8V4M9 4h6"/>',
    clipboardCheck: '<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3"/><path d="m9 13 2 2 4-4"/>',
    person: '<circle cx="12" cy="7.8" r="3.9"/><path d="M4.7 20.4a7.3 7.3 0 0 1 14.6 0"/>',
    home: '<path d="M4 11 12 4l8 7v9H4Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16.6 16.6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>'
  };

  function svg(name, size) {
    var d = ICONS[name] || ICONS.home;
    var s = size || 24;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" style="display:block">' + d + '</svg>';
  }

  var state = {
    el: null,
    tabs: [],
    active: '',
    onSelect: null,
    badges: {}
  };

  /* 单个 tab 的 HTML */
  function tabHtml(t) {
    return '<button type="button" class="tab" data-tab="' + esc(t.id) + '">' +
      '<span class="tab-ic">' + (t.svg || svg(t.icon, 26)) + '</span>' +
      '<span class="tab-tx">' + esc(t.label) + '</span>' +
      '</button>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 选中态同步：aria-current + 药丸位置（像素，最可靠） */
  function paint() {
    var el = state.el;
    if (!el) return;
    var btns = el.querySelectorAll('.tab');
    var activeBtn = null;
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].getAttribute('data-tab');
      if (id === state.active) {
        btns[i].setAttribute('aria-current', 'page');
        el.style.setProperty('--dock-i', String(i));
        activeBtn = btns[i];
      } else {
        btns[i].removeAttribute('aria-current');
      }
    }
    /* 药丸位移用像素算：getBoundingClientRect 差 - 内边距 - 边框。
       不用 calc(i * (100% + 4px))，那是非法混合类型，transform 会静默失效。 */
    if (activeBtn) {
      var nb = el.getBoundingClientRect();
      var tb = activeBtn.getBoundingClientRect();
      var cs = getComputedStyle(el);
      var padL = parseFloat(cs.paddingLeft) || 0;
      var borL = parseFloat(cs.borderLeftWidth) || 0;
      var x = tb.left - nb.left - borL - padL;
      el.style.setProperty('--dock-x', x.toFixed(2) + 'px');
    }
  }

  /* 角标渲染 */
  function paintBadge(id) {
    var el = state.el;
    if (!el) return;
    var btn = el.querySelector('.tab[data-tab="' + id + '"]');
    if (!btn) return;
    var n = state.badges[id] || 0;
    var old = btn.querySelector('.tab-badge');
    if (n > 0) {
      if (!old) {
        old = document.createElement('span');
        old.className = 'tab-badge';
        btn.appendChild(old);
      }
      old.textContent = n > 99 ? '99+' : String(n);
    } else if (old && old.parentNode) {
      old.parentNode.removeChild(old);
    }
  }

  var DockBar = {
    ICONS: ICONS,
    icon: svg,

    /* 注入并初始化。重复调用是安全的（不会重复插入）。 */
    init: function (opt) {
      opt = opt || {};
      state.tabs = opt.tabs || state.tabs;
      state.active = opt.active || state.active;
      state.onSelect = opt.onSelect || null;
      if (opt.badges) state.badges = opt.badges;

      var el = document.getElementById('dockTabbar');
      if (!el) {
        el = document.createElement('nav');
        el.className = 'dock-tabbar';
        el.id = 'dockTabbar';
        el.setAttribute('aria-label', '主导航');
        document.body.appendChild(el);
      }
      state.el = el;
      el.innerHTML = state.tabs.map(tabHtml).join('');
      el.style.setProperty('--dock-count', String(state.tabs.length));

      /* 事件委托：点击 → 切选中 + 回调 */
      if (!el.__dockBound) {
        el.addEventListener('click', function (e) {
          var btn = e.target.closest ? e.target.closest('.tab') : null;
          if (!btn) return;
          var id = btn.getAttribute('data-tab');
          DockBar.setActive(id);
          if (typeof state.onSelect === 'function') state.onSelect(id);
        });
        el.__dockBound = true;
      }

      /* 键盘弹出时隐藏：visualViewport 高度骤降 > 120px */
      if (!DockBar.__kbBound && global.visualViewport) {
        var vv = global.visualViewport, base = vv.height, tt = null;
        vv.addEventListener('resize', function () {
          clearTimeout(tt);
          tt = setTimeout(function () {
            if (vv.height > base) base = vv.height;
            DockBar.setKeyboardHidden((base - vv.height) > 120);
          }, 80);
        });
        DockBar.__kbBound = true;
      }

      document.body.classList.add('dock-on');
      paint();
      Object.keys(state.badges).forEach(paintBadge);
      return DockBar;
    },

    setActive: function (id) {
      state.active = id;
      paint();
      return DockBar;
    },

    getActive: function () {
      return state.active;
    },

    setBadge: function (id, n) {
      state.badges[id] = Number(n) || 0;
      paintBadge(id);
      return DockBar;
    },

    /* 整条隐藏（二级页用），同时放开内容区底部留白 */
    setHidden: function (hidden) {
      document.body.classList.toggle('dock-off', !!hidden);
      return DockBar;
    },

    setKeyboardHidden: function (hidden) {
      var el = state.el || document.getElementById('dockTabbar');
      if (el) el.classList.toggle('dock-kb-hide', !!hidden);
      return DockBar;
    },

    destroy: function () {
      var el = state.el || document.getElementById('dockTabbar');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      document.body.classList.remove('dock-on', 'dock-off');
      state.el = null;
      return DockBar;
    }
  };

  global.DockBar = DockBar;
  if (typeof module !== 'undefined' && module.exports) module.exports = DockBar;
})(window);

/* HostsEditor 主页脚本：三语、主题、可操作的应用演示、域名查询、下载直链。文案在 i18n.js */
(function () {
  'use strict';

  var doc = document.documentElement;
  var T = window.HE_I18N;
  var KEY_LANG = 'hostseditor.lang';
  var KEY_THEME = 'hostseditor.theme';
  var params = new URLSearchParams(location.search);
  var darkMQ = matchMedia('(prefers-color-scheme: dark)');

  function $(id) {
    return document.getElementById(id);
  }
  function each(sel, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), fn);
  }
  function store(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // 隐私模式下写入失败时忽略
    }
  }
  function load(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------- 语言 ---------------- */
  function normLang(v) {
    if (!v) {
      return null;
    }
    v = String(v).toLowerCase();
    if (v === 'en' || v.indexOf('en-') === 0) {
      return 'en';
    }
    if (/^zh[-_](tw|hk|mo|hant)/.test(v)) {
      return 'zh-Hant';
    }
    if (v.indexOf('zh') === 0) {
      return 'zh-Hans';
    }
    return null;
  }
  // 只看首选语言：中文按地区分简繁，其余一律英文
  function detectLang() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    var first = String(list[0] || 'en').toLowerCase();
    if (first.indexOf('zh') === 0) {
      return normLang(first);
    }
    return 'en';
  }
  var lang = normLang(params.get('lang')) || normLang(load(KEY_LANG)) || detectLang();

  // 取文案，并替换 {name} 形式的占位符
  function t(key, vars) {
    var s = T[lang][key];
    Object.keys(vars || {}).forEach(function (k) {
      s = s.replace('{' + k + '}', function () { return vars[k]; });
    });
    return s;
  }
  function setMeta(sel, v) {
    var m = document.querySelector(sel);
    if (m) {
      m.setAttribute('content', v);
    }
  }
  function applyLang() {
    doc.lang = lang === 'zh-Hans' ? 'zh-CN' : (lang === 'zh-Hant' ? 'zh-TW' : 'en');
    document.title = t('meta.title');
    setMeta('meta[name="description"]', t('meta.desc'));
    setMeta('meta[property="og:title"]', t('meta.title'));
    setMeta('meta[property="og:description"]', t('meta.desc'));
    each('[data-i18n]', function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    each('[data-i18n-html]', function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    each('[data-i18n-t]', function (el) {
      el.textContent = t(el.getAttribute('data-i18n-t'), { t: el.getAttribute('data-t') });
    });
    [['aria', 'aria-label'], ['title', 'title'], ['ph', 'placeholder']].forEach(function (x) {
      each('[data-i18n-' + x[0] + ']', function (el) {
        el.setAttribute(x[1], t(el.getAttribute('data-i18n-' + x[0])));
      });
    });
    each('#langSeg button', function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    if (release) {
      applyRelease(release);
    } else {
      each('[data-ver]', function (el) {
        el.textContent = t('dl.latest');
      });
    }
    render();
    runLookup();
  }

  /* ---------------- 主题 ---------------- */
  var themePref = doc.getAttribute('data-theme-pref') || 'system';
  function applyTheme() {
    var resolved = themePref === 'system' ? (darkMQ.matches ? 'dark' : 'light') : themePref;
    doc.setAttribute('data-theme', resolved);
    doc.setAttribute('data-theme-pref', themePref);
    setMeta('meta[name="theme-color"]', resolved === 'dark' ? '#083d2b' : '#0b6b4a');
    each('#themeSeg button', function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-btn') === themePref));
    });
  }
  if (darkMQ.addEventListener) {
    darkMQ.addEventListener('change', applyTheme);
  }

  /* ---------------- 演示数据（与应用 --demo 模式一致） ---------------- */
  // 记录行：off 为编辑中的停用状态，saved 为已保存的状态；注释行只有 c（文案键或原文）
  function rec(ip, hosts, tail, off) {
    return { ip: ip, hosts: hosts, tail: tail, off: !!off, saved: !!off };
  }
  function note(c) {
    return { c: c };
  }
  var BASE = {
    id: 'base', key: 'demo.base', lines: [
      note('##'), note('# Host Database'), note('#'),
      note('# localhost is used to configure the loopback interface'),
      note('# when the system is booting.  Do not change this entry.'), note('##'),
      rec('127.0.0.1', 'localhost'), rec('255.255.255.255', 'broadcasthost'), rec('::1', 'localhost')
    ]
  };
  var PROFILES = [
    { id: 'demo-dev', key: 'p.dev', on: true, lines: [
      note('c.gateway'), rec('127.0.0.1', 'api.example.dev'), rec('127.0.0.1', 'web.example.dev  www.example.dev'), rec('::1', 'api.example.dev'),
      note(''), note('c.admin'), rec('127.0.0.1', 'admin.example.dev', 'c.docker'), rec('127.0.0.1', 'metrics.example.dev', '', true)
    ] },
    { id: 'demo-staging', key: 'p.staging', on: false, lines: [
      note('c.staging'), rec('10.20.30.40', 'api.example.com'), rec('10.20.30.41', 'web.example.com'),
      rec('10.20.30.42:8080', 'admin.example.com'), rec('10.20.30.43', 'pay.example.com', '', true)
    ] },
    { id: 'demo-remote', key: 'p.team', on: true, remote: true, lines: [
      note('c.team'), rec('192.168.1.10', 'git.team.internal'), rec('192.168.1.11', 'ci.team.internal'), rec('192.168.1.12', 'wiki.team.internal')
    ] },
    { id: 'demo-block', key: 'p.block', on: false, lines: [
      rec('0.0.0.0', 'ads.example.net'), rec('0.0.0.0', 'tracker.example.net')
    ] }
  ];
  var RULE = '# ' + new Array(80).join('-');
  var view = 'system';

  function find(id) {
    return id === 'base' ? BASE : PROFILES.filter(function (p) { return p.id === id; })[0];
  }
  function noteText(l) {
    return l.c.indexOf('c.') === 0 ? t(l.c) : l.c;
  }
  function kind(l, off) {
    if (!l.ip) {
      return '';
    }
    if (off) {
      return 'off';
    }
    return /^\d+(\.\d+){3}:/.test(l.ip) ? 'err' : 'on';
  }
  function isDirty(d) {
    return d.lines.some(function (l) { return l.ip && l.off !== l.saved; });
  }
  function count(lines, k) {
    return lines.filter(function (l) { return kind(l, l.saved) === k; }).length;
  }
  function lineHTML(l, off) {
    if (!l.ip) {
      return '<span class="cm">' + esc(noteText(l)) + '</span>';
    }
    var ip = l.ip + new Array(Math.max(0, 11 - l.ip.length) + 3).join(' ');
    var tail = l.tail ? '   ' + t(l.tail) : '';
    if (off) {
      return '<span class="cm">' + esc('# ' + ip + l.hosts + tail) + '</span>';
    }
    if (kind(l, off) === 'err') {
      return '<span class="bad">' + esc(ip + l.hosts) + '</span>';
    }
    return '<span class="ip">' + esc(ip) + '</span>' + esc(l.hosts) + '<span class="cm">' + esc(tail) + '</span>';
  }
  // 与应用写入 /etc/hosts 的格式一致：空行 + BEGIN + 标题 + 正文 + END
  function block(p) {
    return [note(''), note('# HostsEditor:BEGIN:' + p.id), note(RULE), note('# ' + t(p.key) + ' [' + p.id + ']'), note(RULE)]
      .concat(p.lines, [note('# HostsEditor:END:' + p.id)]);
  }
  // 当前视图的行：{ l, off, from }，from 为所属方案，用于高亮新写入的块
  function rows() {
    if (view !== 'system') {
      return find(view).lines.map(function (l) { return { l: l, off: l.off, from: view }; });
    }
    var out = BASE.lines.map(function (l) { return { l: l, off: l.saved, from: 'base' }; });
    PROFILES.forEach(function (p) {
      if (p.on) {
        block(p).forEach(function (l) { out.push({ l: l, off: l.saved, from: p.id }); });
      }
    });
    return out;
  }

  /* ---------------- 演示界面 ---------------- */
  var ICON = {
    system: '<path d="m8 1.500 1.900 1.300 2.300 0 .7 2.200 1.800 1.400L14 8l.7 1.600-1.800 1.400-.7 2.200-2.300 0L8 14.500l-1.900-1.300-2.300 0-.7-2.200L1.300 9.600 2 8l-.7-1.600L3.100 5l.7-2.200 2.300 0z"/><path d="m5.700 8.200 1.700 1.700 3-3.600"/>',
    base: '<path d="M5.500 1.500h5M6.300 1.500v5L4 9.500h8L9.700 6.500v-5M8 9.500v5"/>',
    local: '<path d="M3.500 1.500h5.500l3.500 3.500v9.500h-9zM9 1.500V5h3.500M5.800 8.500h4.400M5.800 11h4.400"/>',
    remote: '<path d="M4.500 12.500h7.200a2.800 2.800 0 0 0 .4-5.600 4 4 0 0 0-7.600-.9 3.300 3.300 0 0 0 0 6.500z"/>'
  };
  function switchHTML(p) {
    return '<button type="button" class="sw" role="switch" data-toggle="' + p.id + '" aria-checked="' + p.on + '" aria-label="' + esc(t('demo.toggle', { name: t(p.key) })) + '"></button>';
  }
  function itemHTML(id, name, sub, icon, p) {
    var sel = id === view;
    return '<div class="item' + (sel ? ' is-sel' : '') + '"><button type="button" class="pick" data-view="' + id + '" aria-current="' + sel + '"><svg viewBox="0 0 16 16" aria-hidden="true">' + ICON[icon] + '</svg><span><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></span></button>' + (p ? switchHTML(p) : '') + '</div>';
  }
  function matches(p, q) {
    return !q || t(p.key).toLowerCase().indexOf(q) >= 0 || p.lines.some(function (l) {
      return l.ip && (l.ip + ' ' + l.hosts).toLowerCase().indexOf(q) >= 0;
    });
  }
  function renderSide() {
    var q = $('demoFilter').value.trim().toLowerCase();
    var total = count(BASE.lines, 'on');
    PROFILES.forEach(function (p) {
      total += p.on ? count(p.lines, 'on') : 0;
    });
    var shown = PROFILES.filter(function (p) { return matches(p, q); });
    $('demoSide').innerHTML = '<p class="side-h">' + t('demo.secSystem') + '</p>' +
      itemHTML('system', t('demo.system'), t('demo.count', { n: total }), 'system') +
      itemHTML('base', t('demo.base'), isDirty(BASE) ? t('demo.unsaved') : t('demo.count', { n: count(BASE.lines, 'on') }), 'base') +
      '<p class="side-h">' + t('demo.secProfiles') + '</p>' +
      shown.map(function (p) {
        var sub = isDirty(p) ? t('demo.unsaved') : t(p.remote ? 'demo.countRemote' : 'demo.count', { n: count(p.lines, 'on') });
        return itemHTML(p.id, t(p.key), sub, p.remote ? 'remote' : 'local', p);
      }).join('') + (shown.length ? '' : '<p class="none">' + t('demo.noMatch') + '</p>');
  }
  function render(flashFrom) {
    var d = view === 'system' ? null : find(view);
    var isProfile = d && d !== BASE;
    var editable = d && !d.remote;
    var list = rows();
    var n = { on: 0, off: 0, err: 0 };

    // 重绘会替换按钮，记下焦点所在的控件，绘制后还原
    var act = document.activeElement;
    var keep = null;
    ['data-toggle', 'data-view', 'data-line'].forEach(function (a) {
      if (act && act.hasAttribute(a)) {
        keep = (act.closest('.side') ? '.side ' : '.doc ') + '[' + a + '="' + act.getAttribute(a) + '"]';
      }
    });

    renderSide();
    $('demoTitle').textContent = d ? t(d.key) : t('demo.system');
    $('demoSub').textContent = t('demo.enabledN', { n: PROFILES.filter(function (p) { return p.on; }).length });
    $('demoKind').textContent = t(!d ? 'demo.hSystem' : (d === BASE ? 'demo.hBase' : (d.remote ? 'demo.hRemote' : 'demo.hLocal')));
    $('demoSwitch').innerHTML = isProfile ? '<span>' + t(d.on ? 'demo.on' : 'demo.off') + '</span>' + switchHTML(d) : '';
    $('demoSave').disabled = !(d && isDirty(d));
    $('demoCode').innerHTML = list.map(function (r, i) {
      var k = kind(r.l, r.off);
      if (k) {
        n[k] += 1;
      }
      var tip = k === 'err' ? t('issue.port') : (editable && k ? t(k === 'off' ? 'demo.dotOn' : 'demo.dotOff', { n: i + 1 }) : '');
      var dot = k && editable
        ? '<button type="button" class="dot ' + k + '" data-line="' + i + '" title="' + esc(tip) + '" aria-label="' + esc(t(k === 'off' ? 'demo.dotOn' : 'demo.dotOff', { n: i + 1 })) + '"></button>'
        : '<span class="dot ' + k + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '></span>';
      return '<div class="ln' + (flashFrom && flashFrom === r.from ? ' flash' : '') + '">' + dot + '<span class="no">' + (i + 1) + '</span><span>' + lineHTML(r.l, r.off) + '</span></div>';
    }).join('');
    $('demoCounts').textContent = t('demo.active', { n: n.on }) + (n.off ? ' · ' + t('demo.disabled', { n: n.off }) : '');
    $('demoIssues').textContent = n.err ? t('demo.issues', { n: n.err }) : '';
    $('demoIssues').title = n.err ? t('issue.port') : '';
    $('howSnippet').innerHTML = BASE.lines.slice(6).concat(block(PROFILES[0]).filter(function (l) { return l.c !== RULE; }))
      .map(function (l) { return lineHTML(l, l.saved); }).join('\n');

    var el = keep && document.querySelector(keep);
    if (el) {
      el.focus({ preventScroll: true });
    }
  }
  // 只滚动编辑区，页面位置不动
  function scrollToLine(i) {
    var row = $('demoCode').children[i];
    if (row) {
      $('demoCode').scrollTop = Math.max(0, row.offsetTop - $('demoCode').offsetTop - 44);
    }
  }
  function toggle(id, only) {
    var p = find(id);
    if (only) {
      // 与应用一致：按住 Option 时只启用这一个
      PROFILES.forEach(function (x) { x.on = x === p; });
    } else {
      p.on = !p.on;
    }
    var fresh = view === 'system' && p.on;
    render(fresh ? id : '');
    if (fresh) {
      scrollToLine(rows().map(function (r) { return r.from; }).indexOf(id));
    }
    runLookup();
  }
  $('demo').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) {
      return;
    }
    if (b.hasAttribute('data-toggle')) {
      toggle(b.getAttribute('data-toggle'), e.altKey);
    } else if (b.hasAttribute('data-view')) {
      view = b.getAttribute('data-view');
      render();
      $('demoCode').scrollTop = 0;
    } else if (b.hasAttribute('data-line')) {
      var l = find(view).lines[Number(b.getAttribute('data-line'))];
      l.off = !l.off;
      render();
    } else if (b.id === 'demoSave') {
      find(view).lines.forEach(function (x) { x.saved = x.off; });
      render();
      runLookup();
    }
  });
  $('demoFilter').addEventListener('input', renderSide);

  /* ---------------- 域名查询 ---------------- */
  // 与应用的 HostLookup.normalizedHost 一致：允许粘贴网址、带端口的地址
  function normHost(s) {
    var h = s.trim().toLowerCase().replace(/^.*?:\/\//, '').replace(/[\/?#].*$/, '').replace(/^.*@/, '').replace(/:.*$/, '').replace(/\.+$/, '');
    return /\s/.test(h) ? '' : h;
  }
  function runLookup() {
    var host = normHost($('lkInput').value);
    var out = $('lkOut');
    if (!host) {
      out.innerHTML = '<p>' + t('lk.empty') + '</p>';
      return;
    }
    var found = [];
    [BASE].concat(PROFILES).forEach(function (d) {
      d.lines.forEach(function (l, i) {
        if (l.ip && kind(l, l.saved) !== 'err' && l.hosts.split(/\s+/).indexOf(host) >= 0) {
          found.push({ d: d, i: i, ip: l.ip, on: !l.saved && (d === BASE || d.on) });
        }
      });
    });
    var live = found.filter(function (f) { return f.on; });
    var verdict = live.length ? 'effective' : (found.length ? 'disabled' : 'none');
    out.innerHTML = '<div class="vd ' + verdict + '"><div><b>' + esc(host) + '</b><p>' + t('lk.' + verdict) + '</p></div></div>' +
      '<h3>' + t('lk.resolves') + '</h3>' +
      (live.length ? live.map(function (f) { return '<div class="def"><code>' + esc(f.ip) + '</code></div>'; }).join('') : '<p>' + t('lk.dns') + '</p>') +
      (found.length ? '<h3>' + t('lk.defs') + '</h3>' + found.map(function (f) {
        return '<div class="def"><i class="' + (f.on ? 'on' : '') + '"></i><code>' + esc(f.ip) + '</code><span>' + esc(t('lk.source', { name: t(f.d.key), n: f.i + 1 })) + '</span><button type="button" data-reveal="' + f.d.id + '" data-at="' + f.i + '">' + t('lk.reveal') + '</button></div>';
      }).join('') : '');
  }
  $('lkForm').addEventListener('submit', function (e) {
    e.preventDefault();
    runLookup();
  });
  each('.lk-try button', function (b) {
    b.addEventListener('click', function () {
      $('lkInput').value = b.getAttribute('data-host');
      runLookup();
    });
  });
  // 「定位」：回到演示窗口并高亮对应的行
  $('lkOut').addEventListener('click', function (e) {
    var b = e.target.closest('[data-reveal]');
    if (!b) {
      return;
    }
    var at = Number(b.getAttribute('data-at'));
    view = b.getAttribute('data-reveal');
    render();
    scrollToLine(at);
    $('demoCode').children[at].classList.add('flash');
    $('demoCode').focus({ preventScroll: true });
    document.querySelector('.doc').scrollIntoView({ block: 'center' });
  });

  /* ---------------- 下载链接 ---------------- */
  var release = null;   // 切换语言时重新套用
  var latestTag = '';
  function fmtSize(b) {
    return (b / 1048576).toFixed(1) + ' MB';
  }
  // 把 Release 信息应用到下载按钮与版本号
  function applyRelease(d) {
    release = d;
    var found = {};
    (d.assets || []).forEach(function (a) {
      if (/_arm64\.dmg$/i.test(a.name)) {
        found.arm64 = a;
      } else if (/_x86_64\.dmg$/i.test(a.name)) {
        found.x86_64 = a;
      }
    });
    Object.keys(found).forEach(function (arch) {
      var a = found[arch];
      each('a[data-dl="' + arch + '"]', function (el) {
        el.href = a.browser_download_url;
      });
      each('[data-dl-meta="' + arch + '"]', function (el) {
        el.textContent = arch + (lang === 'en' ? ', ' : '，') + fmtSize(a.size);
      });
    });
    if (d.tag_name) {
      latestTag = d.tag_name;
      each('[data-ver]', function (el) {
        el.textContent = latestTag;
      });
    }
  }
  // 请求 GitHub API 换成带版本号的直链；结果缓存 30 分钟，减少匿名限流；失败时保留 releases/latest
  function loadRelease() {
    var KEY = 'hostseditor.release';
    try {
      var cached = JSON.parse(load(KEY) || 'null');
      if (cached && Date.now() - cached.at < 1800000 && cached.data) {
        applyRelease(cached.data);
        return;
      }
    } catch (e) {
      // 缓存损坏时忽略，重新请求
    }
    if (!window.fetch) {
      return;
    }
    fetch('https://api.github.com/repos/wangwanjie/HostsEditor/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) {
        if (!r.ok) {
          throw new Error('HTTP ' + r.status);
        }
        return r.json();
      })
      .then(function (d) {
        var slim = {
          tag_name: d.tag_name,
          assets: (d.assets || []).map(function (a) {
            return { name: a.name, size: a.size, browser_download_url: a.browser_download_url };
          })
        };
        store(KEY, JSON.stringify({ at: Date.now(), data: slim }));
        applyRelease(slim);
      })
      .catch(function () {
        // 失败时保留 releases/latest 回退链接
      });
  }

  /* ---------------- 启动 ---------------- */
  each('[data-copy]', function (b) {
    b.addEventListener('click', function () {
      var show = function (key) {
        b.textContent = t(key);
        setTimeout(function () {
          b.textContent = t('copy');
        }, 2000);
      };
      if (!navigator.clipboard) {
        show('copyFail');
        return;
      }
      navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
        show('copied');
      }, function () {
        show('copyFail');
      });
    });
  });
  each('#langSeg button', function (b) {
    b.addEventListener('click', function () {
      lang = b.getAttribute('data-lang');
      store(KEY_LANG, lang);
      applyLang();
    });
  });
  each('#themeSeg button', function (b) {
    b.addEventListener('click', function () {
      themePref = b.getAttribute('data-theme-btn');
      store(KEY_THEME, themePref);
      applyTheme();
    });
  });

  applyLang();
  applyTheme();
  loadRelease();
})();

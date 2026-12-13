(function () {
  if (window.__mrhSmartUrduLoaded) return;
  window.__mrhSmartUrduLoaded = true;

  var PHONETIC_MAP = {
    'a': 'ا', 'A': 'آ',
    'b': 'ب', 'B': 'ٻ',
    'c': 'چ', 'C': 'ث',
    'd': 'د', 'D': 'ڈ',
    'e': 'ے', 'E': 'ع',
    'f': 'ف', 'F': 'ف',
    'g': 'گ', 'G': 'غ',
    'h': 'ہ', 'H': 'ح',
    'i': 'ی', 'I': 'ئ',
    'j': 'ج', 'J': 'ض',
    'k': 'ک', 'K': 'خ',
    'l': 'ل', 'L': 'ل',
    'm': 'م', 'M': 'م',
    'n': 'ن', 'N': 'ں',
    'o': 'ہ', 'O': 'ۃ',
    'p': 'پ', 'P': 'ُ',
    'q': 'ق', 'Q': 'ق',
    'r': 'ر', 'R': 'ڑ',
    's': 'س', 'S': 'ص',
    't': 'ت', 'T': 'ٹ',
    'u': 'ء', 'U': 'ئ',
    'v': 'و', 'V': 'ظ',
    'w': 'و', 'W': 'ؤ',
    'x': 'ش', 'X': 'ژ',
    'y': 'ی', 'Y': 'ے',
    'z': 'ز', 'Z': 'ذ',
    ',': '،', ';': '؛', '?': '؟'
  };

  function isUrduEnabled() {
    try {
      return localStorage.getItem('hub_phonetic_urdu') === '1';
    } catch (e) {
      return false;
    }
  }

  function setUrduEnabled(val, notifyParent) {
    try {
      localStorage.setItem('hub_phonetic_urdu', val ? '1' : '0');
    } catch (e) {}
    updateBadgeUI();
    if (notifyParent !== false && window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ action: 'PHONETIC_URDU_CHANGED', enabled: Boolean(val) }, '*');
      } catch (e) {}
    }
  }

  function isEditableUrduTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName.toLowerCase();
    if (el.getAttribute('dir') === 'ltr') return false;
    if (el.classList && (el.classList.contains('font-english') || el.classList.contains('ltr-only') || el.hasAttribute('data-no-urdu'))) {
      return false;
    }
    if (tag === 'input') {
      var type = (el.getAttribute('type') || 'text').toLowerCase();
      if (['number', 'date', 'email', 'password', 'time', 'month', 'range', 'checkbox', 'radio', 'file'].indexOf(type) !== -1) {
        return false;
      }
      var idName = ((el.id || '') + ' ' + (el.name || '') + ' ' + (el.placeholder || '')).toLowerCase();
      if (/(cnic|phone|mobile|tel|email|rate|amount|price|code|no$|num)/.test(idName) && !/نام|پتہ|موضع|ولد/.test(idName)) {
        return false;
      }
      return true;
    }
    if (tag === 'textarea') return true;
    if (el.isContentEditable) {
      if (el.closest && el.closest('.en-doc-wrap, [dir="ltr"]')) return false;
      return true;
    }
    return false;
  }

  function insertTextAtTarget(el, ch) {
    var tag = el.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea') {
      var start = el.selectionStart || 0;
      var end = el.selectionEnd || 0;
      var val = el.value || '';
      el.value = val.slice(0, start) + ch + val.slice(end);
      var nextPos = start + ch.length;
      try {
        el.setSelectionRange(nextPos, nextPos);
      } catch (e) {}
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (el.isContentEditable) {
      try {
        document.execCommand('insertText', false, ch);
      } catch (e) {
        var sel = window.getSelection();
        if (sel && sel.rangeCount) {
          var range = sel.getRangeAt(0);
          range.deleteContents();
          var textNode = document.createTextNode(ch);
          range.insertNode(textNode);
          range.setStartAfter(textNode);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
      e.preventDefault();
      setUrduEnabled(!isUrduEnabled());
      return;
    }
    if (!isUrduEnabled()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!e.key || e.key.length !== 1) return;

    var mapped = PHONETIC_MAP[e.key];
    if (!mapped) return;

    var target = e.target;
    if (!isEditableUrduTarget(target)) return;

    e.preventDefault();
    insertTextAtTarget(target, mapped);
  }, true);

  // Inject clean styles for dual DD-MM-YYYY + Calendar trigger
  function injectSmartInputStyles() {
    if (!document.head || document.getElementById('mrhSmartInputStyles')) return;
    var style = document.createElement('style');
    style.id = 'mrhSmartInputStyles';
    style.textContent = [
      '.mrh-date-wrap{position:relative;display:flex;align-items:center;width:100%;}',
      '.mrh-date-wrap.is-inline{display:inline-flex;width:auto;}',
      '.mrh-date-wrap>input.mrh-date-text{width:100%;padding-right:30px !important;direction:ltr !important;text-align:left !important;}',
      '.mrh-cal-trigger{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:24px;height:24px;border:none;background:transparent;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border-radius:5px;font-size:13.5px;line-height:1;color:#0f766e;z-index:3;overflow:hidden;padding:0;}',
      '.mrh-cal-trigger:hover{background:rgba(15,118,110,0.12);}',
      '.mrh-cal-trigger input[type="date"]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0;padding:0;border:none;}',
      '.mrh-margins-toggle-btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:8px;border:1.5px solid #cbd5e1;background:#ffffff;color:#0f172a;cursor:pointer;font-size:11.5px;font-weight:700;transition:all 0.16s ease;text-align:right;}',
      '.mrh-margins-toggle-btn:hover{border-color:#0f766e;background:#f0fdfa;}',
      '.mrh-margins-toggle-btn[aria-expanded="true"]{border-color:#0f766e;background:#f0fdfa;margin-bottom:6px;}',
      '.mrh-margins-toggle-title{display:inline-flex;align-items:center;gap:4px;min-width:0;color:#0f172a;}',
      '.mrh-margins-toggle-meta{display:inline-flex;align-items:center;gap:5px;flex-shrink:0;}',
      '.mrh-margins-summary{font-family:"Segoe UI",Tahoma,sans-serif !important;font-size:10px;font-weight:700;color:#0f766e;direction:ltr;unicode-bidi:isolate;background:#ccfbf1;padding:1px 6px;border-radius:999px;white-space:nowrap;}',
      '.mrh-margins-action-pill{font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:6px;background:#0f172a;color:#fde68a;white-space:nowrap;flex-shrink:0;}',
      '.stamp-margins-box.is-collapsed .stamp-margins-grid{display:none !important;}',
      '.mrh-estamp-badge-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:5px 10px;margin:0 0 8px 0;border:1.25px solid #0f172a;background:#f8fafc;border-radius:4px;font-size:12.5px;line-height:1.45;color:#0f172a;direction:rtl;}',
      '.mrh-estamp-badge-bar .mrh-estamp-meta{display:flex;align-items:center;flex-wrap:wrap;gap:10px;}',
      '.mrh-estamp-badge-bar .en-num{font-family:"Segoe UI",Tahoma,Arial,sans-serif !important;font-weight:700;direction:ltr;unicode-bidi:isolate;}',
      '.mrh-estamp-remove-btn{border:1px solid #cbd5e1;background:#ffffff;color:#b91c1c;font-size:11px;font-weight:700;border-radius:5px;padding:1px 7px;cursor:pointer;}',
      '.mrh-p1-sign-strip{margin-top:14px;padding-top:8px;border-top:1.25px dashed #334155;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;font-size:12.5px;line-height:1.5;color:#000000;page-break-inside:avoid;break-inside:avoid;}',
      '.mrh-p1-sign-cell{border:1px solid #94a3b8;border-radius:4px;padding:5px 6px;min-height:46px;display:flex;flex-direction:column;justify-content:space-between;}',
      '.mrh-p1-sign-lbl{font-weight:700;font-size:12px;}',
      '.mrh-p1-sign-line{border-top:1px dotted #475569;margin-top:20px;padding-top:2px;font-size:10.5px;color:#334155;}',
      'body.mrh-compact-fit .doc-body,body.mrh-compact-fit #docPreview,body.mrh-compact-fit #p1-body,body.mrh-compact-fit #preview,body.mrh-compact-fit #previewBody{font-size:16px !important;line-height:1.58 !important;}',
      'body.mrh-compact-fit .doc-body p,body.mrh-compact-fit #docPreview p,body.mrh-compact-fit #p1-body p{margin-bottom:4px !important;}',
      'body.mrh-compact-fit .doc-body ol,body.mrh-compact-fit .doc-body ul,body.mrh-compact-fit #docPreview ol,body.mrh-compact-fit #p1-body ol{font-size:15.5px !important;line-height:1.58 !important;margin-top:4px !important;margin-bottom:4px !important;}',
      'body.mrh-compact-fit .doc-body li,body.mrh-compact-fit #docPreview li,body.mrh-compact-fit #p1-body li{margin-bottom:2px !important;}',
      'body.mrh-compact-fit .doc-title,body.mrh-compact-fit .doc-center-title{font-size:21px !important;margin-bottom:6px !important;}',
      'body.mrh-compact-fit .hudood-table,body.mrh-compact-fit .legal-table,body.mrh-compact-fit .estamp-table{font-size:14.5px !important;line-height:1.45 !important;margin:6px 0 !important;}',
      'body.mrh-compact-fit .sig-grid{margin-top:14px !important;gap:14px !important;font-size:15px !important;line-height:1.55 !important;}',
      'body.mrh-compact-fit .mrh-p1-sign-strip{margin-top:8px !important;padding-top:5px !important;}',
      '.mrh-tools-menu{position:absolute;bottom:38px;right:0;min-width:220px;background:#0f172a;color:#ffffff;border:1px solid #334155;border-radius:10px;padding:6px;box-shadow:0 12px 28px rgba(0,0,0,0.35);display:none;flex-direction:column;gap:4px;}',
      '.mrh-tools-menu.open{display:flex;}',
      '.mrh-tool-item{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:6px 9px;border:1px solid transparent;border-radius:7px;background:#1e293b;color:#f8fafc;font-size:11.5px;font-weight:700;cursor:pointer;text-align:right;}',
      '.mrh-tool-item:hover{border-color:#f59e0b;background:#334155;}',
      '.mrh-tool-item.is-active{background:#065f46;border-color:#34d399;color:#ffffff;}',
      '.mrh-inline-toast{position:fixed;bottom:56px;right:12px;max-width:340px;background:#0f172a;color:#fde68a;border:1px solid #f59e0b;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;z-index:9995;box-shadow:0 10px 24px rgba(0,0,0,0.32);direction:rtl;line-height:1.5;}',
      '@media print{.mrh-cal-trigger,.mrh-margins-toggle-btn,.mrh-estamp-remove-btn,.mrh-tools-menu,.mrh-inline-toast{display:none !important;}.mrh-estamp-badge-bar{background:#ffffff !important;border-color:#000000 !important;}.mrh-p1-sign-strip{border-top-color:#000000 !important;}.mrh-p1-sign-cell{border-color:#000000 !important;}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // 1. CNIC / ID Card Formatting (exact 13 digits: XXXXX-XXXXXXX-X)
  function formatCnicDigits(raw) {
    var d = String(raw || '').replace(/\D/g, '').slice(0, 13);
    if (d.length > 12) return d.slice(0, 5) + '-' + d.slice(5, 12) + '-' + d.slice(12);
    if (d.length > 5) return d.slice(0, 5) + '-' + d.slice(5);
    return d;
  }

  function isCnicInput(el) {
    if (!el || el.tagName.toLowerCase() !== 'input') return false;
    var type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type !== 'text' && type !== 'tel' && type !== '') return false;
    if (el.readOnly) return false;
    var id = (el.id || '').toLowerCase();
    var ph = (el.placeholder || '').toLowerCase();
    var meta = (id + ' ' + (el.name || '') + ' ' + ph).toLowerCase();
    if (/search|filter|query/.test(meta)) return false;
    if (/نام و/.test(ph) || /برانچ کوڈ/.test(ph)) return false;
    return meta.indexOf('cnic') !== -1 || meta.indexOf('37101-') !== -1 || meta.indexOf('37104-') !== -1 || meta.indexOf('xxxxx-xxxxxxx') !== -1 || meta.indexOf('00000-0000000') !== -1;
  }

  function isFlexibleCnicInput(el) {
    var id = (el.id || '').toLowerCase();
    var ph = (el.placeholder || '').toLowerCase();
    return id === 'en_cnic' || id === 'mg_e_cnic' || ph.indexOf('نوٹ') !== -1 || ph.indexOf('passport') !== -1;
  }

  // 2. Mobile / Phone Number Formatting (exact 11 digits: 03XX-XXXXXXX or landline 0XX-XXXXXXXX)
  function formatPhoneDigits(raw) {
    var rawStr = String(raw || '').trim();
    if (!rawStr) return '';
    var hadTrailingSep = /\d[-/\s]$/.test(rawStr);
    var d = rawStr.replace(/\D/g, '');
    if (d.indexOf('0092') === 0 && d.length >= 5) {
      d = '0' + d.slice(4);
    } else if (d.indexOf('92') === 0 && d.length >= 3) {
      d = '0' + d.slice(2);
    } else if (d.charAt(0) === '3' && d.length >= 10) {
      d = '0' + d;
    }
    d = d.slice(0, 11);
    if (d.length > 3 && d.charAt(0) === '0' && d.charAt(1) !== '3') {
      return d.slice(0, 3) + '-' + d.slice(3);
    }
    if (d.length > 4) {
      return d.slice(0, 4) + '-' + d.slice(4);
    }
    if (d.length === 4 && hadTrailingSep) {
      return d + '-';
    }
    if (d.length === 3 && d.charAt(0) === '0' && d.charAt(1) !== '3' && hadTrailingSep) {
      return d + '-';
    }
    return d;
  }

  function isPhoneInput(el) {
    if (!el || el.tagName.toLowerCase() !== 'input') return false;
    var type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type !== 'text' && type !== 'tel' && type !== '') return false;
    if (el.readOnly) return false;
    var id = (el.id || '').toLowerCase();
    var ph = (el.placeholder || '').toLowerCase();
    var meta = (id + ' ' + (el.name || '') + ' ' + ph).toLowerCase();
    if (/search|filter|query/.test(meta)) return false;
    return /(phone|mobile|contact|03xx|0300)/.test(meta);
  }

  function isFlexiblePhoneInput(el) {
    var id = (el.id || '').toLowerCase();
    var ph = (el.placeholder || '').toLowerCase();
    return id === 'rt_tenantphone' || ph.indexOf('افراد') !== -1;
  }

  // 3. Date DD-MM-YYYY Formatting (supports digits, -, /, and YYYY-MM-DD) & Native Calendar Sync
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatDdMmYyyyDigits(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (iso) {
      return pad2(parseInt(iso[3], 10)) + '-' + pad2(parseInt(iso[2], 10)) + '-' + iso[1];
    }
    if (/[-/]/.test(s)) {
      var m1 = s.match(/^(\d{1,2})[-/]$/);
      if (m1) {
        return (m1[1].length === 1 ? '0' + m1[1] : m1[1]) + '-';
      }
      var m2 = s.match(/^(\d{1,2})[-/](\d{1,2})[-/]$/);
      if (m2) {
        return (m2[1].length === 1 ? '0' + m2[1] : m2[1]) + '-' + (m2[2].length === 1 ? '0' + m2[2] : m2[2]) + '-';
      }
      var m3 = s.match(/^(\d{1,2})[-/](\d{1,2})(?:[-/](\d{0,4}))?$/);
      if (m3) {
        var dd = m3[1].length === 1 ? '0' + m3[1] : m3[1];
        var mmRaw = m3[2] || '';
        var yyRaw = m3[3];
        if (yyRaw !== undefined) {
          return dd + '-' + (mmRaw.length === 1 ? '0' + mmRaw : mmRaw) + '-' + yyRaw.slice(0, 4);
        }
        return dd + '-' + mmRaw;
      }
    }
    var d = s.replace(/\D/g, '').slice(0, 8);
    if (d.length > 4) return d.slice(0, 2) + '-' + d.slice(2, 4) + '-' + d.slice(4);
    if (d.length > 2) return d.slice(0, 2) + '-' + d.slice(2);
    return d;
  }

  function parseDateParts(str) {
    var s = String(str || '').trim();
    if (!s) return null;
    var mIso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (mIso) {
      var y = parseInt(mIso[1], 10);
      var m = parseInt(mIso[2], 10);
      var d = parseInt(mIso[3], 10);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return { y: y, m: m, d: d };
    }
    var mDmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (mDmy) {
      var d2 = parseInt(mDmy[1], 10);
      var m2 = parseInt(mDmy[2], 10);
      var y2 = parseInt(mDmy[3], 10);
      if (m2 >= 1 && m2 <= 12 && d2 >= 1 && d2 <= 31) return { y: y2, m: m2, d: d2 };
    }
    return null;
  }

  function dmyToIso(str) {
    var p = parseDateParts(str);
    if (!p) return '';
    return p.y + '-' + pad2(p.m) + '-' + pad2(p.d);
  }

  function isoToDmy(iso) {
    var p = parseDateParts(iso);
    if (!p) return '';
    return pad2(p.d) + '-' + pad2(p.m) + '-' + p.y;
  }

  function getTodayDdMmYyyy() {
    var now = new Date();
    return pad2(now.getDate()) + '-' + pad2(now.getMonth() + 1) + '-' + now.getFullYear();
  }

  function getTodayIso() {
    var now = new Date();
    return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  }

  function isDateTextInput(el) {
    if (!el || el.tagName.toLowerCase() !== 'input') return false;
    if (el.classList && (el.classList.contains('mrh-cal-native') || el.classList.contains('mrh-no-cal'))) return false;
    var type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type !== 'text' && type !== '') return false;
    if (el.readOnly) return false;
    var id = (el.id || '').toLowerCase();
    var name = (el.name || '').toLowerCase();
    var ph = (el.placeholder || '').toLowerCase();
    if (/search|filter|query/.test(id + ' ' + name + ' ' + ph)) return false;
    if (id === 'vh_date' || id === 'cl_date' || id === 'fm_nikahdate' || id === 'rv_orig_ref') return false;
    if (/بہی|مورخہ|بجے|صبح/.test(ph)) return false;
    if (el.classList && el.classList.contains('date-auto')) return true;
    if (/dd-mm-yyyy|ddmmyyyy|\d{2}-\d{2}-\d{4}/.test(ph)) return true;
    return /(date|dob|dod)$/.test(id) || /(date|dob|dod)$/.test(name) || id === 'tr_dod' || id === 'wc_death_date';
  }

  function attachCalendarToDateInput(el) {
    if (!isDateTextInput(el) || el.dataset.mrhCalWired) return;
    el.dataset.mrhCalWired = '1';

    if (/^\d{4}-\d{2}-\d{2}$/.test((el.value || '').trim())) {
      el.value = isoToDmy(el.value);
    }
    el.maxLength = 10;
    el.setAttribute('inputmode', 'numeric');
    el.setAttribute('dir', 'ltr');
    if (!el.placeholder || el.placeholder.indexOf('DD') === -1 && !/\d{2}-\d{2}-\d{4}/.test(el.placeholder)) {
      el.placeholder = 'DD-MM-YYYY';
    }

    var wrap = document.createElement('span');
    wrap.className = 'mrh-date-wrap';
    var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (cs && cs.display === 'inline-block' && !el.classList.contains('w-full') && !el.style.width) {
      wrap.classList.add('is-inline');
    }
    if (el.style && el.style.flex) {
      wrap.style.flex = el.style.flex;
      wrap.style.minWidth = el.style.minWidth || '0';
    }

    var parent = el.parentNode;
    if (!parent) return;
    parent.insertBefore(wrap, el);
    wrap.appendChild(el);
    el.classList.add('mrh-date-text');

    var btn = document.createElement('span');
    btn.className = 'mrh-cal-trigger no-print';
    btn.title = 'کیلنڈر سے تاریخ منتخب کریں یا خود DD-MM-YYYY لکھیں';
    btn.innerHTML = '📅';

    var nativePicker = document.createElement('input');
    nativePicker.type = 'date';
    nativePicker.className = 'mrh-cal-native no-print';
    nativePicker.tabIndex = -1;
    nativePicker.setAttribute('aria-label', 'کیلنڈر سے تاریخ منتخب کریں');

    function syncFromText() {
      var iso = dmyToIso(el.value);
      nativePicker.value = iso || '';
    }
    el._mrhSyncCal = syncFromText;

    nativePicker.addEventListener('pointerdown', syncFromText);
    nativePicker.addEventListener('focus', syncFromText);
    nativePicker.addEventListener('click', function () {
      syncFromText();
      if (typeof nativePicker.showPicker === 'function') {
        try { nativePicker.showPicker(); } catch (e) {}
      }
    });
    nativePicker.addEventListener('change', function () {
      if (!nativePicker.value) return;
      el.value = isoToDmy(nativePicker.value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    btn.appendChild(nativePicker);
    wrap.appendChild(btn);
    syncFromText();
  }

  function shouldSkipTodayAutoFill(el) {
    if (!el) return true;
    if (el.classList && el.classList.contains('mrh-no-today')) return true;
    var id = (el.id || '').toLowerCase();
    var name = (el.name || '').toLowerCase();
    var meta = id + ' ' + name;
    return /(dob|dod|birth|death|issuedate|nikahdate|newsdate)/.test(meta);
  }

  function fillAllDatesWithToday(root, options) {
    var opts = options || {};
    var scope = root && root.querySelectorAll ? root : document;
    enhanceAllSmartInputs(scope);
    var todayDmy = (opts.today && /^\d{2}-\d{2}-\d{4}$/.test(String(opts.today).trim()))
      ? String(opts.today).trim()
      : getTodayDdMmYyyy();
    var todayIso = dmyToIso(todayDmy) || getTodayIso();
    var inputs = scope.querySelectorAll('input');
    var updated = 0;

    inputs.forEach(function (el) {
      if (isDateTextInput(el)) {
        if (shouldSkipTodayAutoFill(el)) return;
        if (opts.onlyIfEmpty && String(el.value || '').trim() !== '') return;
        el.value = todayDmy;
        if (typeof el._mrhSyncCal === 'function') el._mrhSyncCal();
        updated++;
        if (!opts.silent) {
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      } else {
        var type = (el.getAttribute('type') || '').toLowerCase();
        if (type === 'date' && (!el.classList || !el.classList.contains('mrh-cal-native')) && !el.readOnly) {
          if (shouldSkipTodayAutoFill(el)) return;
          if (opts.onlyIfEmpty && String(el.value || '').trim() !== '') return;
          el.value = todayIso;
          updated++;
          if (!opts.silent) {
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      }
    });
    return updated;
  }

  window.mrhGetTodayDdMmYyyy = getTodayDdMmYyyy;
  window.mrhGetTodayIso = getTodayIso;
  window.mrhFillAllDatesWithToday = fillAllDatesWithToday;

  function enhanceSingleInput(el) {
    if (!el || el.tagName.toLowerCase() !== 'input') return;
    if (isCnicInput(el) && !el.dataset.mrhCnicWired) {
      el.dataset.mrhCnicWired = '1';
      if (!isFlexibleCnicInput(el)) {
        el.maxLength = 15;
        el.setAttribute('inputmode', 'numeric');
        el.setAttribute('dir', 'ltr');
      }
    }
    if (isPhoneInput(el) && !el.dataset.mrhPhoneWired) {
      el.dataset.mrhPhoneWired = '1';
      if (!isFlexiblePhoneInput(el)) {
        el.maxLength = 16;
        el.setAttribute('inputmode', 'tel');
        el.setAttribute('dir', 'ltr');
      }
    }
    if (isDateTextInput(el)) {
      attachCalendarToDateInput(el);
    }
  }

  function enhanceAllSmartInputs(root) {
    injectSmartInputStyles();
    var scope = root && root.querySelectorAll ? root : document;
    var inputs = scope.querySelectorAll('input');
    inputs.forEach(enhanceSingleInput);
  }

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.tagName.toLowerCase() !== 'input') return;

    if (isCnicInput(el)) {
      var prevC = el.value;
      if (!isFlexibleCnicInput(el) || (!/[a-zA-Z\u0600-\u06FF]/.test(prevC) && /\d/.test(prevC))) {
        var fmtC = formatCnicDigits(prevC);
        if (fmtC !== prevC) {
          el.value = fmtC;
        }
      }
    } else if (isPhoneInput(el)) {
      var prevP = el.value;
      if (!isFlexiblePhoneInput(el) || (!/[a-zA-Z\u0600-\u06FF]/.test(prevP) && /\d/.test(prevP))) {
        var fmtP = formatPhoneDigits(prevP);
        if (fmtP !== prevP) {
          el.value = fmtP;
        }
      }
    } else if (isDateTextInput(el)) {
      var prevD = el.value;
      if (!/[a-zA-Z\u0600-\u06FF]/.test(prevD)) {
        var fmtD = formatDdMmYyyyDigits(prevD);
        if (fmtD !== prevD) {
          el.value = fmtD;
        }
      }
      if (typeof el._mrhSyncCal === 'function') el._mrhSyncCal();
    }
  }, true);

  // Auto Age Helper for Birth Date inputs (supports both YYYY-MM-DD and DD-MM-YYYY)
  function calcAgeYears(dateStr) {
    var p = parseDateParts(dateStr);
    if (!p) return null;
    var now = new Date();
    var age = now.getFullYear() - p.y;
    var m = (now.getMonth() + 1) - p.m;
    if (m < 0 || (m === 0 && now.getDate() < p.d)) age--;
    return age >= 0 && age <= 130 ? age : null;
  }

  function attachAgeHelpers() {
    var dates = document.querySelectorAll('input[type="date"], input.mrh-date-text');
    dates.forEach(function (inp) {
      if (inp.classList && inp.classList.contains('mrh-cal-native')) return;
      var meta = ((inp.id || '') + ' ' + (inp.name || '') + ' ' + (inp.getAttribute('aria-label') || '')).toLowerCase();
      if (!/(dob|birth|paida)/.test(meta)) return;
      if (inp.dataset.mrhAgeWired) return;
      inp.dataset.mrhAgeWired = '1';

      var badge = document.createElement('span');
      badge.className = 'no-print';
      badge.style.cssText = 'display:none;font-size:11px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:1px 7px;border-radius:6px;margin-top:3px;width:fit-content;';
      var host = inp.closest && inp.closest('.mrh-date-wrap') ? inp.closest('.mrh-date-wrap').parentNode : inp.parentNode;
      if (host) host.appendChild(badge);

      function update() {
        var age = calcAgeYears(inp.value);
        if (age !== null) {
          badge.textContent = 'عمر: ' + age + ' سال';
          badge.style.display = 'inline-block';
        } else {
          badge.style.display = 'none';
        }
      }
      inp.addEventListener('change', update);
      inp.addEventListener('input', update);
      update();
    });
  }

  // Sync Company Logo cleanly on non-affidavit footers only
  function syncCompanyLogoInFooters() {
    try {
      var logo = localStorage.getItem('hub_company_logo') || '';
      var showLogo = localStorage.getItem('hub_show_logo') !== '0';

      // Explicit logo slots (e.g. file cover, receipts)
      document.querySelectorAll('.mrh-company-logo-slot').forEach(function (slot) {
        if (!logo || !showLogo) {
          slot.style.display = 'none';
          slot.innerHTML = '';
          return;
        }
        slot.style.display = 'inline-flex';
        slot.innerHTML = '<img src="' + logo + '" alt="Logo" style="max-height:42px;max-width:96px;object-fit:contain;border-radius:4px;" />';
      });

      // Footers (skip affidavit footers completely)
      document.querySelectorAll('.company-footer').forEach(function (ft) {
        if (
          ft.classList.contains('cf-hidden') ||
          document.body.classList.contains('no-print-footer') ||
          (ft.closest && ft.closest('.affidavit-page, .no-print-footer'))
        ) {
          var existing = ft.querySelector('.mrh-footer-logo');
          if (existing) existing.remove();
          return;
        }
        var existingImg = ft.querySelector('.mrh-footer-logo');
        if (!logo || !showLogo) {
          if (existingImg) existingImg.remove();
          return;
        }
        if (!existingImg) {
          existingImg = document.createElement('img');
          existingImg.className = 'mrh-footer-logo';
          existingImg.alt = 'Logo';
          existingImg.style.cssText = 'height:20px;width:auto;max-width:54px;object-fit:contain;margin-inline-end:6px;border-radius:3px;vertical-align:middle;';
          ft.insertBefore(existingImg, ft.firstChild);
        }
        existingImg.src = logo;
      });
    } catch (e) {}
  }

  // Pakistani Urdu Number-to-Words Legal Converter
  var URDU_0_TO_99 = [
    'صفر', 'ایک', 'دو', 'تین', 'چار', 'پانچ', 'چھ', 'سات', 'آٹھ', 'نو',
    'دس', 'گیارہ', 'بارہ', 'تیرہ', 'چودہ', 'پندرہ', 'سولہ', 'سترہ', 'اٹھارہ', 'انیس',
    'بیس', 'اکیس', 'بائیس', 'تیئیس', 'چوبیس', 'پچیس', 'چھبیس', 'ستائیس', 'اٹھائیس', 'انتیس',
    'تیس', 'اکتیس', 'بتیس', 'تینتیس', 'چونتیس', 'پینتیس', 'چھتیس', 'سینتیس', 'اڑتیس', 'انتالیس',
    'چالیس', 'اکتالیس', 'بیالیس', 'تینتالیس', 'چوالیس', 'پینتالیس', 'چھیالیس', 'سینتالیس', 'اڑتالیس', 'انچاس',
    'پچاس', 'اکاون', 'باون', 'ترپن', 'چون', 'پچپن', 'چھپن', 'ستاون', 'اٹھاون', 'انسٹھ',
    'ساٹھ', 'اکسٹھ', 'باسٹھ', 'تریسٹھ', 'چونسٹھ', 'پینسٹھ', 'چھیاسٹھ', 'سڑسٹھ', 'اڑسٹھ', 'انہتر',
    'ستر', 'اکہتر', 'بہتر', 'تہتر', 'چوہتر', 'پچتر', 'چھہتر', 'ستتر', 'اٹھتر', 'اناسی',
    'اسی', 'اکیاسی', 'بیاسی', 'تراسی', 'چوراسی', 'پچاسی', 'چھیاسی', 'ستاسی', 'اٹھاسی', 'نواسی',
    'نوے', 'اکانوے', 'بانوے', 'ترانوے', 'چورانوے', 'پچانوے', 'چھیانوے', 'ستانوے', 'اٹھانوے', 'ننانوے'
  ];

  function normalizeDigitsStr(raw) {
    return String(raw || '')
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  }

  function parseAmountNumber(raw) {
    if (typeof raw === 'number') {
      return isFinite(raw) && raw >= 0 ? Math.floor(raw) : null;
    }
    var str = normalizeDigitsStr(String(raw || '')).trim();
    if (!str) return null;
    if (/^\d{5}-\d{7}-\d$/.test(str) || /^\d{1,2}-\d{1,2}-\d{4}$/.test(str)) return null;
    var match = str.match(/(\d[\d,]*)(?:\.\d+)?/);
    if (!match) return null;
    var n = Number(match[1].replace(/,/g, ''));
    if (!isFinite(n) || n < 0 || n > 9999999999999) return null;
    return Math.floor(n);
  }

  function numberToUrduWords(input) {
    var n = Math.floor(Number(input));
    if (!isFinite(n) || n < 0) return '';
    if (n === 0) return URDU_0_TO_99[0];

    function convertBelowArab(val) {
      var parts = [];
      var crore = Math.floor(val / 10000000);
      var rem = val % 10000000;
      var lakh = Math.floor(rem / 100000);
      rem = rem % 100000;
      var thousand = Math.floor(rem / 1000);
      rem = rem % 1000;
      var hundred = Math.floor(rem / 100);
      var tail = rem % 100;
      if (crore > 0) parts.push(URDU_0_TO_99[crore] + ' کروڑ');
      if (lakh > 0) parts.push(URDU_0_TO_99[lakh] + ' لاکھ');
      if (thousand > 0) parts.push(URDU_0_TO_99[thousand] + ' ہزار');
      if (hundred > 0) parts.push(URDU_0_TO_99[hundred] + ' سو');
      if (tail > 0) parts.push(URDU_0_TO_99[tail]);
      return parts.join(' ');
    }

    var parts = [];
    var kharab = Math.floor(n / 100000000000);
    var rem = n % 100000000000;
    var arab = Math.floor(rem / 1000000000);
    rem = rem % 1000000000;
    if (kharab > 0) parts.push(numberToUrduWords(kharab) + ' کھرب');
    if (arab > 0) parts.push(URDU_0_TO_99[arab] + ' ارب');
    if (rem > 0) parts.push(convertBelowArab(rem));
    return parts.join(' ');
  }

  function formatRupeesUrduWords(raw) {
    var num = parseAmountNumber(raw);
    if (num === null || num <= 0) return '';
    return numberToUrduWords(num) + ' روپے';
  }

  function formatLegalHalfPrice(raw) {
    var cleaned = normalizeDigitsStr(String(raw || '')).replace(/[^\d.]/g, '');
    var num = parseFloat(cleaned);
    if (!cleaned || !isFinite(num) || num <= 0) return null;
    var rounded = Math.round(num * 100) / 100;
    var half = Math.round((rounded / 2) * 100) / 100;

    function fmtNum(v) {
      return Math.abs(v - Math.round(v)) < 0.001
        ? Math.round(v).toLocaleString('en-US')
        : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    function wordsWithPaisa(v) {
      var whole = Math.floor(v + 0.0001);
      var paisa = Math.round((v - whole) * 100);
      var base = numberToUrduWords(whole) + ' روپے';
      if (paisa === 50) return base + ' پچاس پیسے';
      if (paisa > 0 && paisa < 100) return base + ' ' + numberToUrduWords(paisa) + ' پیسے';
      return base;
    }

    var fmtFull = fmtNum(rounded);
    var fmtHalf = fmtNum(half);
    var wordsFull = wordsWithPaisa(rounded);
    var wordsHalf = wordsWithPaisa(half);
    return {
      amount: rounded,
      half: half,
      formattedAmount: fmtFull,
      formattedHalf: fmtHalf,
      urduAmount: wordsFull,
      urduHalf: wordsHalf,
      fullSentence: 'مبلغ ' + fmtFull + '/- روپے (' + wordsFull + ') نصف جن کے مبلغ ' + fmtHalf + '/- روپے (' + wordsHalf + ') فقط',
      compactSentence: 'مبلغ ' + fmtFull + '/- روپے نصف جن کے ' + fmtHalf + '/- روپے فقط'
    };
  }

  window.mrhParseAmountNumber = parseAmountNumber;
  window.mrhNumberToUrduWords = numberToUrduWords;
  window.mrhFormatRupeesUrduWords = formatRupeesUrduWords;
  window.mrhFormatLegalHalfPrice = formatLegalHalfPrice;

  // Compact toast notification helper inside smart-urdu.js
  var inlineToastTimer = null;
  function showInlineNotice(msg) {
    if (!document.body) return;
    var el = document.getElementById('mrhInlineNoticeToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mrhInlineNoticeToast';
      el.className = 'mrh-inline-toast no-print';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(inlineToastTimer);
    inlineToastTimer = setTimeout(function () {
      if (el) el.style.display = 'none';
    }, 3200);
  }

  // Fit-to-1-Page Compact Mode & Optional Page-1 Execution Signature Strip
  function getModuleStorageSuffix() {
    return (window.location.pathname || 'default').split('/').pop() || 'default';
  }

  function isCompactFitEnabled() {
    try { return localStorage.getItem('mrh_compact_fit:' + getModuleStorageSuffix()) === '1'; } catch (e) { return false; }
  }

  function setCompactFitEnabled(val, persist) {
    var on = Boolean(val);
    if (document.body) {
      document.body.classList.toggle('mrh-compact-fit', on);
    }
    if (persist !== false) {
      try { localStorage.setItem('mrh_compact_fit:' + getModuleStorageSuffix(), on ? '1' : '0'); } catch (e) {}
    }
    syncFloatingToolButtons();
    return on;
  }

  function isPage1SigStripEnabled() {
    try { return localStorage.getItem('mrh_p1_sig_strip:' + getModuleStorageSuffix()) === '1'; } catch (e) { return false; }
  }

  function syncPage1SigStripDom() {
    if (!document.body) return;
    var enabled = isPage1SigStripEnabled();
    var existing = document.getElementById('mrhPage1SigStrip');
    if (!enabled) {
      if (existing) existing.remove();
      return;
    }
    var hostTarget =
      document.querySelector('#preview-page-1 table.print-frame-table > tbody > tr > td') ||
      document.querySelector('#paperSheet table.print-frame-table > tbody > tr > td') ||
      document.querySelector('#preview-page-1 .doc-body') ||
      document.querySelector('#docPreview') ||
      document.querySelector('#previewBody') ||
      document.querySelector('#preview');

    if (!hostTarget) return;
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'mrhPage1SigStrip';
      existing.className = 'mrh-p1-sign-strip';
      existing.innerHTML = [
        '<div class="mrh-p1-sign-cell"><span class="mrh-p1-sign-lbl">فریقِ اول (صفحہ ۱)</span><span class="mrh-p1-sign-line">دستخط و نشانِ انگوٹھا</span></div>',
        '<div class="mrh-p1-sign-cell"><span class="mrh-p1-sign-lbl">فریقِ دوم (صفحہ ۱)</span><span class="mrh-p1-sign-line">دستخط و نشانِ انگوٹھا</span></div>',
        '<div class="mrh-p1-sign-cell"><span class="mrh-p1-sign-lbl">گواہ شد (۱)</span><span class="mrh-p1-sign-line">دستخط</span></div>',
        '<div class="mrh-p1-sign-cell"><span class="mrh-p1-sign-lbl">گواہ شد (۲)</span><span class="mrh-p1-sign-line">دستخط</span></div>'
      ].join('');
    }
    var guideAfter = hostTarget.querySelector('.stamp-sign-guide-zone');
    if (guideAfter && guideAfter.parentNode === hostTarget) {
      if (existing.nextSibling !== guideAfter) hostTarget.insertBefore(existing, guideAfter);
    } else if (existing.parentNode !== hostTarget) {
      hostTarget.appendChild(existing);
    }
  }

  function setPage1SigStripEnabled(val, persist) {
    var on = Boolean(val);
    if (persist !== false) {
      try { localStorage.setItem('mrh_p1_sig_strip:' + getModuleStorageSuffix(), on ? '1' : '0'); } catch (e) {}
    }
    syncPage1SigStripDom();
    syncFloatingToolButtons();
    return on;
  }

  window.mrhIsCompactFit = isCompactFitEnabled;
  window.mrhSetCompactFit = setCompactFitEnabled;
  window.mrhIsPage1SigStrip = isPage1SigStripEnabled;
  window.mrhSetPage1SigStrip = setPage1SigStripEnabled;

  // E-Stamp / Stamp Vendor Serial Badge injection
  function escapeBadgeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getSavedEstampBadge() {
    try {
      var raw = localStorage.getItem('mrh_estamp_badge:' + getModuleStorageSuffix());
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSavedEstampBadge(stamp) {
    try {
      var key = 'mrh_estamp_badge:' + getModuleStorageSuffix();
      if (!stamp) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(stamp));
    } catch (e) {}
  }

  function renderEstampBadgeInDom(stamp) {
    var existing = document.getElementById('mrhEstampBadgeBar');
    if (!stamp) {
      if (existing) existing.remove();
      return;
    }
    var tdHost =
      document.querySelector('#preview-page-1 table.print-frame-table > tbody > tr > td') ||
      document.querySelector('#paperSheet table.print-frame-table > tbody > tr > td') ||
      document.querySelector('#preview-page-1') ||
      document.querySelector('.paper-sheet') ||
      document.querySelector('.paper-preview');

    var bodyTarget =
      (tdHost && tdHost.querySelector('.doc-body, #docPreview, #p1-body, #previewBody')) ||
      document.querySelector('.doc-body, #docPreview, #p1-body, #previewBody, #preview');
    if (!bodyTarget || !bodyTarget.parentNode) return;

    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'mrhEstampBadgeBar';
      existing.className = 'mrh-estamp-badge-bar';
    }
    var serial = (stamp.stampSerialNo || '').trim();
    existing.setAttribute('data-serial', serial);
    var kindLabel = stamp.stampKind === 'estamp' ? 'ای-اسٹامپ پیپر' : 'کاغذی اسٹامپ پیپر';
    var buyerFull = [stamp.buyerName || '', stamp.buyerFatherName ? ('ولد/زوجہ ' + stamp.buyerFatherName) : ''].filter(Boolean).join(' ');
    var denomStr = stamp.denomination ? ('Rs. ' + Number(stamp.denomination).toLocaleString()) : '';

    existing.innerHTML =
      '<div class="mrh-estamp-meta">' +
      '<span><strong>نوعیت:</strong> ' + escapeBadgeHtml(kindLabel) + '</span>' +
      (serial ? '<span><strong>سیریل / چالان نمبر:</strong> <bdi class="en-num">' + escapeBadgeHtml(serial) + '</bdi></span>' : '') +
      (denomStr ? '<span><strong>مالیت:</strong> <bdi class="en-num">' + escapeBadgeHtml(denomStr) + '</bdi></span>' : '') +
      (stamp.issueDate ? '<span><strong>تاریخِ اجراء:</strong> <bdi class="en-num">' + escapeBadgeHtml(stamp.issueDate) + '</bdi></span>' : '') +
      (buyerFull ? '<span><strong>خریدار:</strong> ' + escapeBadgeHtml(buyerFull) + '</span>' : '') +
      '</div>' +
      '<button type="button" class="mrh-estamp-remove-btn no-print" title="اسٹامپ تفصیل ہٹائیں">✕</button>';

    var remBtn = existing.querySelector('.mrh-estamp-remove-btn');
    if (remBtn) {
      remBtn.addEventListener('click', function () {
        setSavedEstampBadge(null);
        renderEstampBadgeInDom(null);
      });
    }

    if (bodyTarget.parentNode) {
      if (existing.nextSibling !== bodyTarget) {
        bodyTarget.parentNode.insertBefore(existing, bodyTarget);
      }
    }
  }

  window.mrhInsertEstampInfo = function (stamp) {
    setSavedEstampBadge(stamp || null);
    renderEstampBadgeInDom(stamp || null);
    if (typeof window.__mrhOnInsertEstamp === 'function') {
      try { window.__mrhOnInsertEstamp(stamp); } catch (e) {}
    }
  };

  // Pre-Print Validator & Smart PDF Title + WhatsApp Summary
  function isPrintableNodeVisible(el) {
    if (!el) return false;
    if (el.closest && el.closest('.no-print, .excluded, .excluded-page, .page-excluded, .hidden-zone, .stamp-sign-guide-zone, .stamp-guide-zone, .cf-hidden, script, style')) {
      return false;
    }
    if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden')) return false;
    return true;
  }

  function validateBeforePrint() {
    var missingCount = 0;
    var incompleteCnics = [];
    var roots = document.querySelectorAll('#docPreview, #p1-body, #p2-body, #preview, #previewBody, .doc-body');
    roots.forEach(function (root) {
      if (!isPrintableNodeVisible(root)) return;
      root.querySelectorAll('.missing-text').forEach(function (sp) {
        if (isPrintableNodeVisible(sp) && (sp.textContent || '').trim()) missingCount++;
      });
    });
    document.querySelectorAll('input').forEach(function (inp) {
      if (!isCnicInput(inp)) return;
      var val = (inp.value || '').trim();
      if (!val) return;
      var digits = val.replace(/\D/g, '');
      if (digits.length > 0 && digits.length !== 13) {
        incompleteCnics.push(val);
      }
    });
    return { missingCount: missingCount, incompleteCnics: incompleteCnics };
  }

  window.mrhValidateBeforePrint = validateBeforePrint;

  function sanitizeFilenameToken(s, maxLen) {
    return String(s || '')
      .replace(/[\\/:*?"<>|\r\n]+/g, ' ')
      .replace(/\s+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, maxLen || 36);
  }

  function pickFirstInputVal(selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el && (el.value || '').trim()) return el.value.trim();
    }
    return '';
  }

  function buildSmartPdfTitle() {
    var headingEl = document.querySelector('.doc-title, .doc-center-title, .doc-heading, h2.doc-head, #p1-label');
    var docType = (headingEl ? headingEl.textContent : '')
      .replace(/[﴿﴾]/g, '')
      .replace(/^صفحہ\s*[۱1]\s*[:：]\s*/, '')
      .trim()
      .split('(')[0] || document.title || 'Document';
    var party1 = pickFirstInputVal([
      '#sl_seller', '#gf_donor', '#ex_p1', '#poa_principal', '#ct_p1', '#rl_relinquisher', '#rv_executant', '#mg_mortgagor', '#es_p1',
      '#ag_p1Name', '#by_seller', '#ins_p1', '#rt_owner', '#vh_seller', '#af_name', '#pt_name', '#cn_p1', '#fm_husband', '#en_deponent',
      '#gv_name', '#cv_client', '#baya', '#baya2', '#wahib', '#wahib4', '#fariq1', '#m1', '#applicant', '#app_name', '#applicantName'
    ]);
    var dateStr = pickFirstInputVal([
      '#sl_date', '#gf_date', '#ex_date', '#poa_date', '#ct_date', '#rl_date', '#rv_date', '#mg_date',
      '#ag_date', 'input.date-auto', 'input.mrh-date-text'
    ]) || getTodayDdMmYyyy();
    var parts = [
      sanitizeFilenameToken(docType, 32),
      sanitizeFilenameToken(party1, 28),
      sanitizeFilenameToken(dateStr, 14)
    ].filter(Boolean);
    return parts.join('_') || 'Mujahid_Revenue_Hub_Doc';
  }

  function buildWhatsAppSummary() {
    var headingEl = document.querySelector('.doc-title, .doc-center-title, .doc-heading, h2.doc-head, #p1-label');
    var docType = (headingEl ? headingEl.textContent : '').replace(/[﴿﴾]/g, '').replace(/^صفحہ\s*[۱1]\s*[:：]\s*/, '').trim() || document.title;
    var party1 = pickFirstInputVal([
      '#sl_seller', '#gf_donor', '#ex_p1', '#poa_principal', '#ct_p1', '#rl_relinquisher', '#rv_executant', '#mg_mortgagor', '#es_p1',
      '#ag_p1Name', '#by_seller', '#ins_p1', '#rt_owner', '#vh_seller', '#af_name', '#pt_name', '#cn_p1', '#fm_husband', '#en_deponent',
      '#gv_name', '#cv_client', '#baya', '#baya2', '#wahib', '#wahib4', '#fariq1', '#m1', '#applicant', '#app_name', '#applicantName'
    ]);
    var party2 = pickFirstInputVal([
      '#sl_buyer', '#gf_donee', '#ex_p2', '#poa_agent', '#ct_p2', '#rl_beneficiary', '#rv_other', '#mg_mortgagee', '#es_p2',
      '#ag_p2Name', '#by_buyer', '#ins_p2', '#rt_tenant', '#vh_buyer', '#cn_p2', '#fm_wife', '#mushtari', '#mushtari2', '#m2'
    ]);
    var amount = pickFirstInputVal(['#sl_price', '#gf_val', '#ct_bond', '#mg_amount', '#es_val', '#by_total', '#ins_total', '#rt_monthly']);
    var area = pickFirstInputVal(['#sl_area', '#gf_area', '#rl_area', '#by_area']);
    var dateStr = pickFirstInputVal(['#sl_date', '#ag_date', 'input.date-auto', 'input.mrh-date-text']) || getTodayDdMmYyyy();
    var estampEl = document.getElementById('mrhEstampBadgeBar');
    var serial = estampEl ? (estampEl.getAttribute('data-serial') || '') : '';
    var brand = '';
    try { brand = localStorage.getItem('hub_company_name') || localStorage.getItem('hub_subtitle') || 'Mujahid Revenue Hub'; } catch (e) {}

    return [
      '*' + docType + '*',
      'تاریخ: ' + dateStr,
      party1 ? ('فریقِ اول: ' + party1) : '',
      party2 ? ('فریقِ دوم: ' + party2) : '',
      area ? ('رقبہ: ' + area) : '',
      amount ? ('مالیت / رقم: ' + amount) : '',
      serial ? ('ای-اسٹامپ / سیریل نمبر: ' + serial) : '',
      '',
      'براہِ کرم پرنٹ سے قبل اپنے نام، ولدیت اور شناختی کارڈ نمبر کی تصدیق فرما لیں۔',
      brand ? ('— ' + brand) : ''
    ].filter(function (line, idx, arr) {
      return line !== '' || (idx > 0 && arr[idx - 1] !== '');
    }).join('\n');
  }

  window.mrhGetSmartPdfTitle = buildSmartPdfTitle;
  window.mrhBuildWhatsAppSummary = buildWhatsAppSummary;

  var savedDocTitleBeforePrint = null;
  var savedParentDocTitleBeforePrint = null;
  window.addEventListener('beforeprint', function () {
    try {
      mrhSyncScreenMargins();
      savedDocTitleBeforePrint = document.title;
      var smartTitle = buildSmartPdfTitle();
      if (smartTitle) document.title = smartTitle;
      if (window.parent && window.parent !== window && window.parent.document) {
        savedParentDocTitleBeforePrint = window.parent.document.title;
        if (smartTitle) window.parent.document.title = smartTitle;
      }
    } catch (e) {}
  });
  window.addEventListener('afterprint', function () {
    try {
      if (savedDocTitleBeforePrint !== null) document.title = savedDocTitleBeforePrint;
      if (savedParentDocTitleBeforePrint !== null && window.parent && window.parent !== window && window.parent.document) {
        window.parent.document.title = savedParentDocTitleBeforePrint;
      }
    } catch (e) {}
    savedDocTitleBeforePrint = null;
    savedParentDocTitleBeforePrint = null;
  });

  // Subtle floating Urdu Keyboard + Voice Typing + Compact Print Tools (screen-only, never printed)
  var badgeBtn = null;
  var micBtn = null;
  var toolsBtn = null;
  var toolsMenu = null;
  var compactToolBtn = null;
  var sigStripToolBtn = null;
  var activeRecognition = null;
  var lastFocusedEl = null;

  document.addEventListener('focusin', function (e) {
    if (isEditableUrduTarget(e.target)) {
      lastFocusedEl = e.target;
    }
  }, true);

  function updateBadgeUI() {
    if (!badgeBtn) return;
    var on = isUrduEnabled();
    badgeBtn.style.background = on ? '#059669' : '#0f172a';
    badgeBtn.style.borderColor = on ? '#34d399' : '#475569';
    badgeBtn.style.color = '#ffffff';
    badgeBtn.innerHTML = (on ? '⌨️ اردو کی بورڈ: آن' : '⌨️ اردو: بند') + ' <span style="opacity:0.75;font-size:10px;">(Ctrl+Space)</span>';
  }

  function syncFloatingToolButtons() {
    var compactOn = isCompactFitEnabled();
    var sigOn = isPage1SigStripEnabled();
    if (compactToolBtn) {
      compactToolBtn.classList.toggle('is-active', compactOn);
      compactToolBtn.innerHTML = '<span>📄 ایک صفحے پر فٹ موڈ</span><span>' + (compactOn ? 'آن ✓' : 'آف') + '</span>';
    }
    if (sigStripToolBtn) {
      sigStripToolBtn.classList.toggle('is-active', sigOn);
      sigStripToolBtn.innerHTML = '<span>✍️ صفحہ ۱ دستخط پٹی</span><span>' + (sigOn ? 'آن ✓' : 'آف') + '</span>';
    }
  }

  function injectFloatingTools() {
    if (!document.body || document.getElementById('mrhSmartUrduBar')) return;
    var bar = document.createElement('div');
    bar.id = 'mrhSmartUrduBar';
    bar.className = 'no-print';
    bar.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:9990;display:flex;align-items:center;gap:6px;direction:rtl;font-family:sans-serif;';

    badgeBtn = document.createElement('button');
    badgeBtn.type = 'button';
    badgeBtn.style.cssText = 'padding:5px 10px;border-radius:9px;border:1px solid #475569;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.28);transition:all .15s;';
    badgeBtn.title = 'فونٹک اردو کی بورڈ آن یا بند کریں (Ctrl + Space)';
    badgeBtn.addEventListener('click', function () {
      setUrduEnabled(!isUrduEnabled());
    });
    bar.appendChild(badgeBtn);

    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      micBtn = document.createElement('button');
      micBtn.type = 'button';
      micBtn.style.cssText = 'padding:5px 9px;border-radius:9px;border:1px solid #0284c7;background:#0369a1;color:#fff;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.28);';
      micBtn.textContent = '🎤 بول کر لکھیں';
      micBtn.title = 'اردو وائس ٹائپنگ (آخری منتخب باکس میں)';
      micBtn.addEventListener('click', function () {
        if (activeRecognition) {
          try { activeRecognition.stop(); } catch (e) {}
          activeRecognition = null;
          micBtn.textContent = '🎤 بول کر لکھیں';
          micBtn.style.background = '#0369a1';
          return;
        }
        try {
          var rec = new SpeechRec();
          rec.lang = 'ur-PK';
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          activeRecognition = rec;
          micBtn.textContent = '🔴 سن رہا ہے...';
          micBtn.style.background = '#dc2626';
          rec.onresult = function (evt) {
            var transcript = evt.results && evt.results[0] && evt.results[0][0] ? evt.results[0][0].transcript : '';
            if (transcript && lastFocusedEl) {
              lastFocusedEl.focus();
              insertTextAtTarget(lastFocusedEl, transcript + ' ');
            }
          };
          rec.onend = function () {
            activeRecognition = null;
            micBtn.textContent = '🎤 بول کر لکھیں';
            micBtn.style.background = '#0369a1';
          };
          rec.onerror = function () {
            activeRecognition = null;
            micBtn.textContent = '🎤 بول کر لکھیں';
            micBtn.style.background = '#0369a1';
          };
          rec.start();
        } catch (err) {}
      });
      bar.appendChild(micBtn);
    }

    // Compact Print & Drafting Tools Popover
    var toolsWrap = document.createElement('div');
    toolsWrap.style.cssText = 'position:relative;display:inline-flex;';

    toolsBtn = document.createElement('button');
    toolsBtn.type = 'button';
    toolsBtn.style.cssText = 'padding:5px 9px;border-radius:9px;border:1px solid #b45309;background:#78350f;color:#fef3c7;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.28);';
    toolsBtn.textContent = '⚙️ پرنٹ ٹولز';
    toolsBtn.title = 'فٹ ٹو پیج، صفحہ ۱ دستخط پٹی، خالی خانے چیک اور WhatsApp خلاصہ';
    toolsBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (toolsMenu) toolsMenu.classList.toggle('open');
    });

    toolsMenu = document.createElement('div');
    toolsMenu.className = 'mrh-tools-menu';

    compactToolBtn = document.createElement('button');
    compactToolBtn.type = 'button';
    compactToolBtn.className = 'mrh-tool-item';
    compactToolBtn.addEventListener('click', function () {
      var next = setCompactFitEnabled(!isCompactFitEnabled(), true);
      showInlineNotice(next ? '📄 ایک صفحے پر فٹ (Compact Mode) آن ہو گیا' : '📄 عام فونٹ و سطر کا فاصلہ بحال ہو گیا');
    });

    sigStripToolBtn = document.createElement('button');
    sigStripToolBtn.type = 'button';
    sigStripToolBtn.className = 'mrh-tool-item';
    sigStripToolBtn.addEventListener('click', function () {
      var next = setPage1SigStripEnabled(!isPage1SigStripEnabled(), true);
      showInlineNotice(next ? '✍️ صفحہ ۱ کی نچلی دستخط و انگوٹھا پٹی شامل ہو گئی' : '✍️ صفحہ ۱ کی اضافی دستخط پٹی ہٹا دی گئی');
    });

    var checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'mrh-tool-item';
    checkBtn.innerHTML = '<span>🔍 خالی خانے چیک کریں</span><span>Inspect</span>';
    checkBtn.addEventListener('click', function () {
      var res = validateBeforePrint();
      if (res.missingCount === 0 && res.incompleteCnics.length === 0) {
        showInlineNotice('✔ تمام بنیادی خانے اور شناختی کارڈ مکمل ہیں!');
      } else {
        var parts = [];
        if (res.missingCount > 0) parts.push(res.missingCount + ' خالی کوائف باقی ہیں');
        if (res.incompleteCnics.length > 0) parts.push('نامکمل CNIC: ' + res.incompleteCnics.join(', '));
        showInlineNotice('⚠️ ' + parts.join(' | '));
      }
      if (toolsMenu) toolsMenu.classList.remove('open');
    });

    var waBtn = document.createElement('button');
    waBtn.type = 'button';
    waBtn.className = 'mrh-tool-item';
    waBtn.innerHTML = '<span>💬 WhatsApp خلاصہ کاپی</span><span>Copy</span>';
    waBtn.addEventListener('click', function () {
      var msg = buildWhatsAppSummary();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () {
          showInlineNotice('✔ سائل کی تصدیق کے لیے WhatsApp خلاصہ کاپی ہو گیا!');
        }).catch(function () {});
      }
      if (toolsMenu) toolsMenu.classList.remove('open');
    });

    toolsMenu.appendChild(compactToolBtn);
    toolsMenu.appendChild(sigStripToolBtn);
    toolsMenu.appendChild(checkBtn);
    toolsMenu.appendChild(waBtn);
    toolsWrap.appendChild(toolsBtn);
    toolsWrap.appendChild(toolsMenu);
    bar.appendChild(toolsWrap);

    document.addEventListener('click', function (ev) {
      if (toolsMenu && !toolsWrap.contains(ev.target)) {
        toolsMenu.classList.remove('open');
      }
    });

    document.body.appendChild(bar);
    updateBadgeUI();
    syncFloatingToolButtons();
  }

  function triggerIframeRenderHooks() {
    ['renderDoc', 'generate', 'onInputUpdate', 'updatePreview', 'calcAll'].forEach(function (fnName) {
      if (typeof window[fnName] === 'function') {
        try { window[fnName](); } catch (e) {}
      }
    });
  }

  function setFirstInputValue(ids, val) {
    if (!val) return false;
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && 'value' in el) {
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  function applyFallbackRoleClientFill(client, role) {
    if (!client || !role) return;
    if (role === 'party1' && window.__mrhHandledRoleFill) return;
    if (role !== 'party1' && window.__mrhHandledRoleFill) return;

    if (role === 'party1') {
      var p1Ok = setFirstInputValue(
        ['sl_seller', 'gf_donor', 'ex_p1', 'poa_principal', 'ct_p1', 'rl_relinquisher', 'rv_executant', 'mg_mortgagor', 'es_p1', 'ag_p1Name', 'by_seller', 'ins_p1', 'rt_owner', 'vh_seller', 'af_name', 'pt_name', 'cn_p1', 'fm_husband', 'en_deponent', 'gv_name', 'cv_client', 'baya', 'baya2', 'wahib', 'wahib4', 'fariq1', 'm1', 'applicant', 'app_name', 'applicantName', 'fullName', 'by_party1', 'ins_party1'],
        client.fullName
      );
      setFirstInputValue(['sl_seller_cnic', 'gf_donor_cnic', 'ex_p1_cnic', 'poa_p_cnic', 'ct_p1_cnic', 'rl_r_cnic', 'rv_e_cnic', 'mg_m_cnic', 'es_p1_cnic', 'ag_p1Cnic', 'by_sellerCnic', 'ins_p1Cnic', 'rt_ownerCnic', 'vh_sellerCnic', 'af_cnic', 'pt_cnic', 'cnic', 'applicantCnic', 'by_p1_cnic', 'ins_p1_cnic'], client.cnic);
      setFirstInputValue(['sl_seller_addr', 'gf_donor_addr', 'poa_p_addr', 'rl_r_addr', 'ag_p1Addr', 'by_sellerAddr', 'ins_p1Addr', 'rt_ownerAddr', 'af_addr', 'pt_addr', 'address', 'app_address', 'by_p1_addr'], client.address);
      setFirstInputValue(['ag_p1Phone', 'applicantPhone', 'app_phone', 'contactNo', 'lg_phone'], client.phone);
      if (p1Ok) showInlineNotice('✔ "' + (client.fullName || '') + '" کو فریقِ اول میں درج کر دیا گیا');
    } else if (role === 'party2') {
      var nOk = setFirstInputValue(
        ['sl_buyer', 'gf_donee', 'ex_p2', 'poa_agent', 'ct_p2', 'rl_beneficiary', 'rv_other', 'mg_mortgagee', 'es_p2', 'ag_p2Name', 'by_buyer', 'ins_p2', 'rt_tenant', 'vh_buyer', 'cn_p2', 'fm_wife', 'mushtari', 'mushtari2', 'm2'],
        client.fullName
      );
      setFirstInputValue(['sl_buyer_cnic', 'gf_donee_cnic', 'ex_p2_cnic', 'poa_a_cnic', 'ct_p2_cnic', 'rl_b_cnic', 'rv_o_cnic', 'mg_e_cnic', 'es_p2_cnic', 'ag_p2Cnic', 'by_buyerCnic', 'ins_p2Cnic', 'rt_tenantCnic', 'vh_buyerCnic', 'cn_p2Cnic', 'fm_wCnic'], client.cnic);
      setFirstInputValue(['sl_buyer_addr', 'poa_a_addr', 'ag_p2Addr', 'by_buyerAddr', 'ins_p2Addr', 'rt_tenantAddr', 'fm_wAddr'], client.address);
      setFirstInputValue(['ag_p2Phone'], client.phone);
      if (nOk) showInlineNotice('✔ "' + (client.fullName || '') + '" کو فریقِ دوم میں درج کر دیا گیا');
    } else if (role === 'witness1' || role === 'witness2') {
      var idx = role === 'witness1' ? '1' : '2';
      var combined = [
        client.fullName || '',
        client.cnic ? ('CNIC: ' + client.cnic) : '',
        client.address ? ('سکنہ ' + client.address) : ''
      ].filter(Boolean).join(' — ');
      var wIds = role === 'witness1'
        ? ['sl_w1', 'gf_w1', 'ex_w1', 'poa_w1', 'rl_w1', 'rv_w1', 'mg_w1', 'ag_w1', 'by_w1', 'ins_w1', 'rt_w1', 'vh_w1', 'cn_w1', 'fm_w1', 'witness1', 'w1']
        : ['sl_w2', 'gf_w2', 'ex_w2', 'poa_w2', 'rl_w2', 'rv_w2', 'mg_w2', 'ag_w2', 'by_w2', 'ins_w2', 'rt_w2', 'vh_w2', 'cn_w2', 'fm_w2', 'witness2', 'w2'];
      if (setFirstInputValue(wIds, combined)) {
        showInlineNotice('✔ "' + (client.fullName || '') + '" کو گواہ ' + idx + ' میں درج کر دیا گیا');
      }
    }
    triggerIframeRenderHooks();
  }

  function applyPropertyFill(prop) {
    if (!prop) return;
    var filledCount = 0;
    var locFull = [
      prop.mauza ? ('موضع ' + prop.mauza) : '',
      prop.tehsil ? ('تحصیل ' + prop.tehsil) : '',
      prop.district ? ('ضلع ' + prop.district) : ''
    ].filter(Boolean).join('، ');
    var mauzaOnly = prop.mauza || '';
    var khewatKhasra = [
      prop.khewat ? ('کھیوٹ ' + prop.khewat) : '',
      prop.khatooni ? ('کھتونی ' + prop.khatooni) : '',
      prop.khasra ? ('خسرہ ' + prop.khasra) : ''
    ].filter(Boolean).join('، ');
    var fullSummary = [
      prop.propertyType || '',
      locFull,
      khewatKhasra,
      prop.area ? ('رقبہ: ' + prop.area) : ''
    ].filter(Boolean).join(' — ');

    if (setFirstInputValue(['sl_moza', 'gf_moza', 'rl_moza', 'es_moza', 'cv_moza', 'mauza', 'mauza4', 'mauza1', 'pf_mouza', 'tq_mouza', 'iz_mouza', 'by_mauza', 'pt_mauza', 'moza', 'pt_moza'], locFull || mauzaOnly)) filledCount++;
    if (setFirstInputValue(['pf_tehsil', 'tq_tehsil', 'iz_tehsil'], prop.tehsil)) filledCount++;
    if (setFirstInputValue(['pf_address', 'iz_address'], locFull)) filledCount++;
    if (setFirstInputValue(['sl_khewat', 'by_khewat', 'khewat', 'khewat2', 'khewatHiba', 'khewatHiba4'], khewatKhasra || prop.khewat)) filledCount++;
    if (setFirstInputValue(['pf_khewat', 'tq_khewat', 'iz_khewat'], prop.khewat)) filledCount++;
    if (setFirstInputValue(['pf_khatauni', 'tq_khatauni', 'iz_khatauni'], prop.khatooni)) filledCount++;
    if (setFirstInputValue(['pf_khasra', 'tq_khasra', 'iz_khasra', 'khasraHiba', 'khasraHiba4'], prop.khasra)) filledCount++;
    if (setFirstInputValue(['sl_area', 'gf_area', 'rl_area', 'by_area', 'pf_area', 'tq_totalArea', 'iz_area'], prop.area)) filledCount++;
    if (setFirstInputValue(['sl_east', 'gf_east', 'by_east'], prop.east)) filledCount++;
    if (setFirstInputValue(['sl_west', 'gf_west', 'by_west'], prop.west)) filledCount++;
    if (setFirstInputValue(['sl_north', 'gf_north', 'by_north'], prop.north)) filledCount++;
    if (setFirstInputValue(['sl_south', 'gf_south', 'by_south'], prop.south)) filledCount++;

    // Composite textarea fields for POA / Exchange / Release / Mortgage
    var hudoodText = [
      prop.east ? ('مشرق: ' + prop.east) : '',
      prop.west ? ('مغرب: ' + prop.west) : '',
      prop.north ? ('شمال: ' + prop.north) : '',
      prop.south ? ('جنوب: ' + prop.south) : ''
    ].filter(Boolean).join(' | ');
    setFirstInputValue(['ex_prop1', 'poa_prop', 'mg_prop'], [fullSummary, hudoodText].filter(Boolean).join('\n'));
    setFirstInputValue(['rl_prop_details'], hudoodText || fullSummary);

    triggerIframeRenderHooks();
    if (filledCount > 0) {
      showInlineNotice('✔ پراپرٹی "' + (prop.label || prop.mauza || 'ریکارڈ') + '" فعال فارم میں درج ہو گئی');
    } else {
      showInlineNotice('ℹ️ اس فارم میں پراپرٹی کے براہِ راست خانے نہیں ملے — تفصیل کلپ بورڈ سے پیسٹ کریں');
    }
  }

  function insertLegalSnippetIntoPreview(payload) {
    var html = (payload && payload.html) || '';
    var text = (payload && payload.text) || '';
    var title = (payload && payload.title) || 'تصدیقی بلاک';
    if (!html && !text) return;

    // Look for primary editable document preview root
    var candidates = document.querySelectorAll('#docPreview, #p1-body, #preview, #previewBody, .doc-body, .paper-preview');
    var targetRoot = null;
    for (var i = 0; i < candidates.length; i++) {
      if (isPrintableNodeVisible(candidates[i])) {
        targetRoot = candidates[i];
        break;
      }
    }

    if (!targetRoot) {
      if (lastFocusedEl && isEditableUrduTarget(lastFocusedEl)) {
        lastFocusedEl.focus();
        insertTextAtTarget(lastFocusedEl, '\n' + (text || html.replace(/<[^>]+>/g, ' ')) + '\n');
        triggerIframeRenderHooks();
        showInlineNotice('✔ "' + title + '" منتخب خانے میں شامل ہو گیا');
        return;
      }
      showInlineNotice('⚠️ اس صفحے پر پیش نظارہ باکس نہیں ملا');
      return;
    }

    var block = document.createElement('div');
    block.className = 'mrh-inserted-block';
    block.style.cssText = 'margin:10px 0;padding:8px 10px;border:1px solid #334155;border-radius:4px;background:#ffffff;direction:rtl;text-align:right;font-size:inherit;line-height:1.7;page-break-inside:avoid;break-inside:avoid;';
    block.innerHTML = html || ('<div>' + String(text).replace(/\n/g, '<br>') + '</div>');

    var anchor = targetRoot.querySelector('.mrh-p1-sign-strip, .sig-grid, .signatures, .doc-footer');
    if (anchor && anchor.parentNode === targetRoot) {
      targetRoot.insertBefore(block, anchor);
    } else if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(block, anchor);
    } else {
      targetRoot.appendChild(block);
    }

    targetRoot.setAttribute('data-edited', '1');
    targetRoot.dispatchEvent(new Event('input', { bubbles: true }));
    ['saveEditedText', 'saveCurrentDoc', 'autoSaveText'].forEach(function (fn) {
      if (typeof window[fn] === 'function') {
        try { window[fn](); } catch (e) {}
      }
    });
    showInlineNotice('✔ "' + title + '" دستاویز میں شامل ہو گیا');
  }

  function replaceAllLiteral(source, findStr, replaceStr) {
    if (!findStr || !source || source.indexOf(findStr) === -1) {
      return { value: source, count: 0 };
    }
    var parts = source.split(findStr);
    return {
      value: parts.join(replaceStr),
      count: parts.length - 1
    };
  }

  function applyFindAndReplace(findText, replaceText, options) {
    var findStr = String(findText || '');
    var repStr = String(replaceText == null ? '' : replaceText);
    var opts = options || {};
    var includeInputs = opts.includeInputs !== false;
    var includePreview = opts.includePreview !== false;

    if (!findStr) {
      return { totalReplaced: 0, inputReplacements: 0, textReplacements: 0 };
    }

    var inputReplacements = 0;
    var textReplacements = 0;

    if (includeInputs) {
      var controls = document.querySelectorAll('input, textarea');
      controls.forEach(function (el) {
        if (!el || el.classList.contains('mrh-cal-native')) return;
        var tag = (el.tagName || '').toLowerCase();
        if (tag === 'input') {
          var t = (el.getAttribute('type') || 'text').toLowerCase();
          if (['hidden', 'checkbox', 'radio', 'file', 'button', 'submit', 'reset', 'date', 'range', 'color'].indexOf(t) !== -1) {
            return;
          }
        }
        var cur = String(el.value || '');
        var res = replaceAllLiteral(cur, findStr, repStr);
        if (res.count > 0) {
          el.value = res.value;
          inputReplacements += res.count;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });

      if (inputReplacements > 0) {
        triggerIframeRenderHooks();
      }
    }

    if (includePreview) {
      var previewRoots = document.querySelectorAll(
        '#docPreview, #p1-body, #p2-body, #p3-body, #p4-body, #p5-body, #p6-body, #preview, #previewBody, .doc-body, .paper-preview, #wirasat-print-sheet'
      );
      var visitedRoots = [];
      previewRoots.forEach(function (root) {
        if (!root || visitedRoots.indexOf(root) !== -1) return;
        // Skip nested preview roots so text nodes aren't walked twice
        var alreadyCovered = visitedRoots.some(function (parent) {
          return parent.contains(root);
        });
        if (alreadyCovered) return;
        visitedRoots.push(root);

        var rootChanged = false;
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var textNodes = [];
        var node;
        while ((node = walker.nextNode())) {
          var pEl = node.parentElement;
          if (!pEl) continue;
          var pTag = pEl.tagName;
          if (pTag === 'SCRIPT' || pTag === 'STYLE' || pTag === 'TEXTAREA' || pTag === 'INPUT') continue;
          if (pEl.closest && pEl.closest('.no-print')) continue;
          if (node.nodeValue && node.nodeValue.indexOf(findStr) !== -1) {
            textNodes.push(node);
          }
        }

        textNodes.forEach(function (tn) {
          var res = replaceAllLiteral(tn.nodeValue || '', findStr, repStr);
          if (res.count > 0) {
            tn.nodeValue = res.value;
            textReplacements += res.count;
            rootChanged = true;
          }
        });

        if (rootChanged) {
          root.setAttribute('data-edited', '1');
          root.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
    }

    var totalReplaced = inputReplacements + textReplacements;
    if (totalReplaced > 0) {
      ['saveEditedText', 'saveCurrentDoc', 'autoSaveText', 'saveUnifiedFormData'].forEach(function (fn) {
        if (typeof window[fn] === 'function') {
          try { window[fn](false); } catch (e) {}
        }
      });
      showInlineNotice('✔ تلاش و تبدیلی مکمل: ' + totalReplaced + ' مقامات پر تبدیلی ہو گئی');
    } else {
      showInlineNotice('ℹ️ "' + findStr + '" اس صفحے پر نہیں ملا');
    }

    return {
      totalReplaced: totalReplaced,
      inputReplacements: inputReplacements,
      textReplacements: textReplacements
    };
  }

  window.mrhApplyFindReplace = applyFindAndReplace;

  window.addEventListener('message', function (ev) {
    if (!ev || !ev.data) return;
    if (ev.data.action === 'TOGGLE_PHONETIC_URDU') {
      setUrduEnabled(Boolean(ev.data.enabled), false);
    }
    if (ev.data.action === 'SYNC_COMPANY_CONTACT' || ev.data.action === 'SYNC_LOGO') {
      setTimeout(syncCompanyLogoInFooters, 80);
    }
    if (ev.data.action === 'SET_COMPACT_FIT') {
      setCompactFitEnabled(Boolean(ev.data.enabled), true);
    }
    if (ev.data.action === 'SET_P1_SIG_STRIP') {
      setPage1SigStripEnabled(Boolean(ev.data.enabled), true);
    }
    if (ev.data.action === 'INSERT_ESTAMP_INFO' && ev.data.stamp) {
      window.mrhInsertEstampInfo(ev.data.stamp);
      showInlineNotice('📜 اسٹامپ سیریل نمبر دستاویز میں شامل ہو گیا');
    }
    if (ev.data.action === 'REMOVE_ESTAMP_INFO') {
      window.mrhInsertEstampInfo(null);
    }
    if (ev.data.action === 'FILL_CLIENT_PROFILE_ROLE' && ev.data.client && ev.data.role) {
      setTimeout(function () {
        applyFallbackRoleClientFill(ev.data.client, ev.data.role);
      }, 25);
    }
    if (ev.data.action === 'FILL_PROPERTY_PROFILE' && ev.data.property) {
      setTimeout(function () {
        applyPropertyFill(ev.data.property);
      }, 25);
    }
    if (ev.data.action === 'INSERT_LEGAL_SNIPPET') {
      setTimeout(function () {
        insertLegalSnippetIntoPreview(ev.data);
      }, 25);
    }
    if (ev.data.action === 'FIND_AND_REPLACE') {
      var frResult = applyFindAndReplace(ev.data.findText, ev.data.replaceText, ev.data.options);
      try {
        var replyTarget = ev.source || window.parent;
        if (replyTarget && replyTarget !== window) {
          replyTarget.postMessage({
            action: 'FIND_REPLACE_RESULT',
            requestId: ev.data.requestId || null,
            totalReplaced: frResult.totalReplaced,
            inputReplacements: frResult.inputReplacements,
            textReplacements: frResult.textReplacements
          }, '*');
        }
      } catch (e) {}
    }
    if (ev.data.action === 'INSERT_HALF_PRICE_TEXT') {
      setTimeout(function () {
        var hpText = ev.data.text || '';
        if (!hpText && ev.data.rawAmount) {
          var computed = formatLegalHalfPrice(ev.data.rawAmount);
          if (computed) hpText = computed.fullSentence;
        }
        if (!hpText) return;
        if (lastFocusedEl && isEditableUrduTarget(lastFocusedEl)) {
          lastFocusedEl.focus();
          insertTextAtTarget(lastFocusedEl, hpText);
          triggerIframeRenderHooks();
          showInlineNotice('✔ قانونی نصف قیمت جملہ منتخب خانے میں درج ہو گیا');
        } else {
          insertLegalSnippetIntoPreview({
            title: 'قانونی مالیت و نصف قیمت',
            text: hpText,
            html: '<div style="font-weight:bold;text-align:right;">' + escapeBadgeHtml(hpText) + '</div>'
          });
        }
      }, 20);
    }
    if (ev.data.action === 'START_NEW_CASE') {
      var todayArg = ev.data.today || getTodayDdMmYyyy();
      setSavedEstampBadge(null);
      renderEstampBadgeInDom(null);
      if (typeof window.__mrhOnNewCase === 'function') {
        try {
          window.__mrhOnNewCase(todayArg);
        } catch (err) {
          fillAllDatesWithToday(document, { today: todayArg });
        }
      } else {
        fillAllDatesWithToday(document, { today: todayArg });
      }
    }
    if (ev.data.action === 'SELECT_MODULE_SUBTYPE') {
      applyModuleSubType(ev.data);
    }
  });

  function detectCurrentModuleSubType() {
    var page = ((window.location.pathname || '').split('/').pop() || '').toLowerCase();
    if (!page || page === 'srcdoc' || !page.endsWith('.html')) return null;

    if (page === 'deed.html') {
      var activeBox = document.querySelector('.box-form[style*="display: block"]') || document.querySelector('.box-form[style*="display:block"]');
      var formId = activeBox ? activeBox.id : '';
      if (!formId) {
        var activeMenu = document.querySelector('.menu-item.bg-amber-500');
        formId = activeMenu ? (activeMenu.getAttribute('data-target') || '') : 'form-1';
      }
      return formId ? { page: page, switcher: 'deed', subKey: formId } : null;
    }

    if (page === 'waseeqa.html') {
      var wActive = document.querySelector('.cat-btn.active');
      var wOnclick = wActive ? (wActive.getAttribute('onclick') || '') : '';
      var wm = wOnclick.match(/switchCategory\(['"]([^'"]+)['"]/);
      var wKey = wm ? wm[1] : 'sale';
      var wSubMap = { poa: 'poa_type', court: 'ct_kind', relinquish: 'rl_mode', revoke: 'rv_kind', mortgage: 'mg_kind' };
      var wSubId = wSubMap[wKey] || '';
      var wSel = wSubId ? document.getElementById(wSubId) : null;
      return {
        page: page,
        switcher: 'waseeqa',
        subKey: wKey,
        subSelectId: wSubId || undefined,
        subSelectVal: wSel ? wSel.value : undefined,
      };
    }

    if (page === 'stamps.html') {
      var sActive = document.querySelector('.cat-btn.active');
      var sOnclick = sActive ? (sActive.getAttribute('onclick') || '') : '';
      var sm = sOnclick.match(/switchCategory\(['"]([^'"]+)['"]/);
      var sKey = sm ? sm[1] : 'bayana';
      var sSubMap = {
        affidavits: 'af_type',
        patwar: 'pt_type',
        legal: 'lg_type',
        contracts: 'cn_type',
        family: 'fm_type',
        english: 'en_type',
        gov: 'gv_type',
        checklist: 'cl_type',
      };
      var sSubId = sSubMap[sKey] || '';
      var sSel = sSubId ? document.getElementById(sSubId) : null;
      return {
        page: page,
        switcher: 'stamps',
        subKey: sKey,
        subSelectId: sSubId || undefined,
        subSelectVal: sSel ? sSel.value : undefined,
      };
    }

    if (page === 'pakistan_affidavits.html') {
      var chip = document.querySelector('.aff-chip.active');
      var onclickAttr = chip ? (chip.getAttribute('onclick') || '') : '';
      var pm = onclickAttr.match(/selectAffidavit\(['"]([^'"]+)['"]/);
      return pm ? { page: page, switcher: 'pakistan_affidavits', subKey: pm[1] } : null;
    }

    if (page === 'late_entry.html') {
      var leSel = document.getElementById('entryMode');
      var leMode = leSel ? leSel.value : '';
      if (!leMode) {
        var leTab = document.querySelector('.mode-tab.active');
        leMode = leTab ? (leTab.getAttribute('data-mode') || '') : 'birth';
      }
      return leMode ? { page: page, switcher: 'late_entry', subKey: leMode } : null;
    }

    if (page === 'calculator.html') {
      var cBtns = document.querySelectorAll('.tab-btn');
      for (var i = 0; i < cBtns.length; i++) {
        var cBtn = cBtns[i];
        if (cBtn.className.indexOf('bg-amber') !== -1 || cBtn.classList.contains('active')) {
          var cOnclick = cBtn.getAttribute('onclick') || '';
          var cm = cOnclick.match(/switchTab\(['"]([^'"]+)['"]/);
          if (cm) return { page: page, switcher: 'calculator', subKey: cm[1] };
        }
      }
      return { page: page, switcher: 'calculator', subKey: 'tab-tax' };
    }

    var activeModeBtn = document.querySelector('.mode-tab.active[data-mode]');
    if (activeModeBtn) {
      return { page: page, switcher: 'mode', subKey: activeModeBtn.getAttribute('data-mode') || '' };
    }
    return null;
  }

  var lastSubModeSyncJson = '';
  function postSubModeSync(force) {
    try {
      if (!window.parent || window.parent === window) return;
      if (window.__mrhTemplateInjected) return;
      var info = detectCurrentModuleSubType();
      if (!info || !info.subKey) return;
      var payload = {
        action: 'IFRAME_SUBMODE_SYNC',
        page: info.page,
        switcher: info.switcher,
        subKey: info.subKey,
        subSelectId: info.subSelectId || '',
        subSelectVal: info.subSelectVal || '',
      };
      var json = JSON.stringify(payload);
      if (!force && json === lastSubModeSyncJson) return;
      lastSubModeSyncJson = json;
      window.parent.postMessage(payload, '*');
    } catch (e) {}
  }

  function applyModuleSubType(data) {
    if (!data) return false;
    var switcher = String(data.switcher || '').trim();
    var subKey = String(data.subKey || '').trim();
    var subSelectId = data.subSelectId ? String(data.subSelectId).trim() : '';
    var subSelectVal = data.subSelectVal ? String(data.subSelectVal).trim() : '';
    var ok = false;

    try {
      window.__mrhTemplateInjected = false;

      if (switcher === 'deed' && subKey) {
        var menuEl = document.querySelector('.menu-item[data-target="' + subKey + '"]');
        if (typeof window.showForm === 'function' && menuEl) {
          window.showForm(subKey, menuEl);
          ok = true;
        }
      } else if (switcher === 'waseeqa' && subKey) {
        var wBtn = document.querySelector('.cat-btn[onclick*="switchCategory(\'' + subKey + '\'"]');
        if (typeof window.switchCategory === 'function' && wBtn) {
          window.switchCategory(subKey, wBtn);
          ok = true;
        }
      } else if (switcher === 'stamps' && subKey) {
        var sBtn = document.querySelector('.cat-btn[onclick*="switchCategory(\'' + subKey + '\'"]');
        if (typeof window.switchCategory === 'function' && sBtn) {
          window.switchCategory(subKey, sBtn);
          ok = true;
        }
      } else if (switcher === 'pakistan_affidavits' && subKey) {
        var affSearch = document.getElementById('affSearchInput');
        if (affSearch && affSearch.value) {
          affSearch.value = '';
        }
        if (typeof window.selectAffidavit === 'function') {
          window.selectAffidavit(subKey, false);
          var activeChip = document.querySelector('.aff-chip.active');
          if (activeChip && activeChip.scrollIntoView) {
            activeChip.scrollIntoView({ block: 'nearest' });
          }
          ok = true;
        }
      } else if (switcher === 'late_entry' && subKey) {
        if (typeof window.setEntryMode === 'function') {
          window.setEntryMode(subKey);
          ok = true;
        }
        if (typeof window.syncModeTabs === 'function') {
          window.syncModeTabs(subKey);
        }
      } else if (switcher === 'calculator' && subKey) {
        var tBtn = document.querySelector('.tab-btn[onclick*="switchTab(\'' + subKey + '\'"]');
        if (typeof window.switchTab === 'function' && tBtn) {
          window.switchTab(subKey, tBtn);
          ok = true;
        }
      } else if (switcher === 'mode' && subKey) {
        if (typeof window.setMode === 'function') {
          window.setMode(subKey);
          ok = true;
        } else {
          var mBtn = document.querySelector('.mode-tab[data-mode="' + subKey + '"]');
          if (mBtn) {
            mBtn.click();
            ok = true;
          }
        }
      }

      if (subSelectId && subSelectVal) {
        var selEl = document.getElementById(subSelectId);
        if (selEl) {
          selEl.value = subSelectVal;
          selEl.dispatchEvent(new Event('change', { bubbles: true }));
          if (typeof window.toggleAffidavitExtras === 'function') window.toggleAffidavitExtras();
          if (typeof window.toggleSalePayMode === 'function') window.toggleSalePayMode();
          if (typeof window.renderCompanyFooter === 'function') window.renderCompanyFooter();
          if (typeof window.renderDocument === 'function') window.renderDocument(true);
          if (typeof window.renderDoc === 'function') window.renderDoc(true);
          ok = true;
        }
      }

      if (ok) {
        enhanceAllSmartInputs(document);
        syncPage1SigStripDom();
        postSubModeSync(true);
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ action: 'FORM_RESET' }, '*');
        }
      }
    } catch (err) {
      console.warn('SELECT_MODULE_SUBTYPE notice:', err);
    }
    return ok;
  }
  window.mrhSelectModuleSubType = applyModuleSubType;

  function attachSubModeSyncListeners() {
    document.addEventListener(
      'click',
      function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('.cat-btn, .mode-tab, .tab-btn, .menu-item, .aff-chip')) {
          setTimeout(function () {
            postSubModeSync(false);
          }, 40);
        }
      },
      true
    );
    document.addEventListener(
      'change',
      function (ev) {
        var t = ev.target;
        if (!t || !t.id) return;
        if (
          /^(entryMode|af_type|pt_type|lg_type|cn_type|fm_type|en_type|gv_type|cl_type|poa_type|ct_kind|rl_mode|rv_kind|mg_kind)$/.test(
            t.id
          )
        ) {
          setTimeout(function () {
            postSubModeSync(false);
          }, 40);
        }
      },
      true
    );
    window.addEventListener('load', function () {
      setTimeout(function () {
        postSubModeSync(true);
      }, 60);
    });
  }
  attachSubModeSyncListeners();

  function enhanceStampMarginsBoxes() {
    var boxes = document.querySelectorAll('.stamp-margins-box');
    if (!boxes || !boxes.length) return;
    var pageKey = 'mrh_stamp_margins_visible:' + (window.location.pathname || 'default');

    boxes.forEach(function (box) {
      if (box.dataset.mrhMarginsToggle === '1') {
        if (typeof box._mrhSyncMarginSummary === 'function') box._mrhSyncMarginSummary();
        return;
      }
      box.dataset.mrhMarginsToggle = '1';

      var titleEl = box.querySelector('.stamp-margins-title');
      var gridEl = box.querySelector('.stamp-margins-grid');
      if (!gridEl) return;

      var rawLabel = '';
      if (titleEl) {
        var firstSpan = titleEl.querySelector('span');
        rawLabel = (firstSpan ? firstSpan.textContent : titleEl.textContent) || '';
        titleEl.style.display = 'none';
      }
      var cleanLabel = rawLabel.replace(/[:：]\s*$/, '').trim() || 'پیج و اسٹامپ مارجنز (انچ)';

      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'mrh-margins-toggle-btn no-print';

      var leftTitle = document.createElement('span');
      leftTitle.className = 'mrh-margins-toggle-title';
      leftTitle.textContent = '📐 ' + cleanLabel;

      var metaWrap = document.createElement('span');
      metaWrap.className = 'mrh-margins-toggle-meta';

      var summaryPill = document.createElement('span');
      summaryPill.className = 'mrh-margins-summary';

      var actionPill = document.createElement('span');
      actionPill.className = 'mrh-margins-action-pill';

      metaWrap.appendChild(summaryPill);
      metaWrap.appendChild(actionPill);
      toggleBtn.appendChild(leftTitle);
      toggleBtn.appendChild(metaWrap);

      box.insertBefore(toggleBtn, box.firstChild);

      function syncSummary() {
        var inputs = gridEl.querySelectorAll('input[type="number"]');
        var vals = [];
        inputs.forEach(function (inp) {
          var v = (inp.value || '0').trim();
          vals.push(v);
        });
        summaryPill.textContent = vals.length ? vals.join(' | ') + ' in' : '';
      }
      box._mrhSyncMarginSummary = syncSummary;

      function setExpanded(expanded, persist) {
        box.classList.toggle('is-collapsed', !expanded);
        toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        actionPill.textContent = expanded ? 'چھپائیں ▴' : 'دکھائیں ▾';
        toggleBtn.title = expanded ? 'مارجن سیٹ اپ چھپائیں' : 'اوپر، نیچے، دائیں، بائیں مارجن سیٹ کرنے کے لیے کھولیں';
        if (persist) {
          try { localStorage.setItem(pageKey, expanded ? '1' : '0'); } catch (e) {}
        }
      }

      var savedOpen = true;
      try { savedOpen = localStorage.getItem(pageKey) !== '0'; } catch (e) {}
      setExpanded(savedOpen, false);
      syncSummary();

      toggleBtn.addEventListener('click', function () {
        var next = box.classList.contains('is-collapsed');
        setExpanded(next, true);
        syncSummary();
      });

      gridEl.querySelectorAll('input[type="number"]').forEach(function (inp) {
        inp.addEventListener('input', syncSummary);
        inp.addEventListener('change', syncSummary);
      });
    });
  }

  function parsePageDimensions(sizeStr) {
    var s = (sizeStr || '').replace(/!important/gi, '').toLowerCase();
    var w = 210;
    var h = 297;
    if (s.indexOf('legal') !== -1) {
      w = 216; h = 356;
    } else if (s.indexOf('letter') !== -1) {
      w = 215.9; h = 279.4;
    } else if (s.indexOf('216mm') !== -1 && s.indexOf('330mm') !== -1) {
      w = 216; h = 330;
    } else if (s.indexOf('folio') !== -1) {
      w = 216; h = 330;
    }
    var isLandscape = s.indexOf('landscape') !== -1;
    if (isLandscape && w < h) {
      var tmp = w; w = h; h = tmp;
    }
    return { w: w, h: h, isLandscape: isLandscape };
  }

  function expandMarginTokens(raw) {
    var parts = (raw || '').replace(/!important/gi, '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return null;
    if (parts.length === 1) return [parts[0], parts[0], parts[0], parts[0]];
    if (parts.length === 2) return [parts[0], parts[1], parts[0], parts[1]];
    if (parts.length === 3) return [parts[0], parts[1], parts[2], parts[1]];
    return [parts[0], parts[1], parts[2], parts[3]];
  }

  function parseCssLengthToMm(token) {
    var v = (token || '').trim().toLowerCase();
    var n = parseFloat(v);
    if (isNaN(n)) return 0;
    if (v.slice(-2) === 'in') return n * 25.4;
    if (v.slice(-2) === 'cm') return n * 10;
    if (v.slice(-2) === 'px') return n * (25.4 / 96);
    if (v.slice(-2) === 'pt') return n * (25.4 / 72);
    return n;
  }

  function mrhSyncScreenMargins() {
    try {
      if (!document.head) return;

      var dyn = document.getElementById('dynamic-print-style');
      var txt = dyn && dyn.textContent ? dyn.textContent : '';
      var isDomicile = !!document.querySelector('.domicile-page');

      var baseTxt = txt.replace(/@page\s*:[^{]+\{[^}]*\}/gi, '');
      var sizeMatch = baseTxt.match(/size\s*:\s*([^;}{]+)/i) || txt.match(/size\s*:\s*([^;}{]+)/i);
      var marginMatch = baseTxt.match(/margin\s*:\s*([^;}{]+)/i) || txt.match(/margin\s*:\s*([^;}{]+)/i);

      var dims = parsePageDimensions(sizeMatch ? sizeMatch[1] : 'A4');
      var margins = expandMarginTokens(marginMatch ? marginMatch[1] : (isDomicile ? '0mm' : '8mm 10mm')) || ['8mm', '10mm', '8mm', '10mm'];

      var topTok = margins[0];
      var rightTok = margins[1];
      var bottomTok = margins[2];
      var leftTok = margins[3];

      var firstTopTok = topTok;
      var firstMatch = txt.match(/@page\s*:first\s*\{([^}]*)\}/i);
      if (firstMatch && firstMatch[1]) {
        var fTopDecl = firstMatch[1].match(/margin-top\s*:\s*([^;}{]+)/i);
        if (fTopDecl) {
          firstTopTok = fTopDecl[1].replace(/!important/gi, '').trim();
        } else {
          var fMarginDecl = firstMatch[1].match(/margin\s*:\s*([^;}{]+)/i);
          var fExpanded = fMarginDecl ? expandMarginTokens(fMarginDecl[1]) : null;
          if (fExpanded) firstTopTok = fExpanded[0];
        }
      }

      // Sync paper metadata onto <html> so Print Studio & print styles always read exact dimensions
      var sizeLower = (sizeMatch ? sizeMatch[1] : 'a4').toLowerCase();
      var paperKey = sizeLower.indexOf('legal') !== -1 ? 'legal' : (sizeLower.indexOf('letter') !== -1 ? 'letter' : 'a4');
      document.documentElement.setAttribute('data-paper-size', paperKey);
      document.documentElement.setAttribute('data-paper-orientation', dims.isLandscape ? 'landscape' : 'portrait');
      document.documentElement.style.setProperty('--mrh-page-top', topTok);
      document.documentElement.style.setProperty('--mrh-page-right', rightTok);
      document.documentElement.style.setProperty('--mrh-page-bottom', bottomTok);
      document.documentElement.style.setProperty('--mrh-page-left', leftTok);
      document.documentElement.style.setProperty('--mrh-page-first-top', firstTopTok);
      document.documentElement.style.setProperty('--mrh-paper-width', dims.w + 'mm');
      document.documentElement.style.setProperty('--mrh-paper-height', dims.h + 'mm');

      var topMm = parseCssLengthToMm(topTok);
      var rightMm = parseCssLengthToMm(rightTok);
      var bottomMm = parseCssLengthToMm(bottomTok);
      var leftMm = parseCssLengthToMm(leftTok);

      var screenMinH = Math.max(140, Math.round(dims.h - 14));
      var screenTopPad = Math.max(4, topMm);
      var screenRightPad = Math.max(4, rightMm);
      var screenBottomPad = Math.max(4, bottomMm);
      var screenLeftPad = Math.max(4, leftMm);

      var pageFile = ((window.location.pathname || '').split('/').pop() || '').toLowerCase();
      var isDeed = pageFile === 'deed.html';
      var isWaseeqa = pageFile === 'waseeqa.html';
      var isWirasat = !!document.querySelector('.wirasat-page');
      var isLateOrSuccession = !!document.querySelector('.late-page, .succession-page');
      var isRevenueAppeals = pageFile === 'revenue_appeals.html';
      var isPatwarTaqseemIntiqal =
        pageFile === 'patwar_files.html' ||
        pageFile === 'taqseem.html' ||
        pageFile === 'intiqal_ztbl.html';

      var styleEl = document.getElementById('mrh-module-screen-margins');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'mrh-module-screen-margins';
      }

      var userSetupEl = document.getElementById('mrh-user-page-setup');
      if (userSetupEl && userSetupEl.parentNode === document.head) {
        if (styleEl.nextSibling !== userSetupEl) {
          document.head.insertBefore(styleEl, userSetupEl);
        }
      } else if (styleEl.parentNode !== document.head) {
        document.head.appendChild(styleEl);
      }

      var hasPage2Stamp = !!document.querySelector('#preview-page-2.stamp-paper-active, #preview-page-2 .affidavit-top-space, #preview-page-2.affidavit-page');
      var hasStampZone1 = !!document.querySelector('#preview-page-1 #stampZone1');
      var hasStampZone2 = !!document.querySelector('#preview-page-2 #stampZone2');
      var hasPrintFrameTable = !!document.querySelector('table.print-frame-table > tfoot');

      var rules = [];

      // 1. Universal print zoom reset & clean paper size defaults (applies to ALL modules including domicile/landscape)
      rules.push('@media print {');
      rules.push('  html, body { zoom: 100% !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }');
      rules.push('}');

      if (isDomicile) {
        var domH = Math.max(296, Math.round(dims.h - 1));
        rules.push('@media screen {');
        rules.push('  .domicile-page { width: ' + dims.w + 'mm !important; min-height: ' + domH + 'mm !important; height: auto !important; max-height: none !important; }');
        rules.push('}');
        rules.push('@media print {');
        rules.push('  .domicile-page { width: ' + dims.w + 'mm !important; min-height: 0 !important; height: auto !important; max-height: none !important; overflow: visible !important; }');
        rules.push('}');
        rules.push('body.mrh-print-capture .domicile-page { width: ' + dims.w + 'mm !important; min-height: ' + domH + 'mm !important; height: auto !important; max-height: none !important; margin: 0 !important; box-shadow: none !important; background: #ffffff !important; }');
        rules.push('body.mrh-print-capture .page-quick-actions, body.mrh-print-capture .no-print { display: none !important; }');
        styleEl.textContent = rules.join('\n');
        return;
      }

      if (!txt) {
        // Modules without #dynamic-print-style (deed.html, shajra.html, wirasat_calculator.html)
        rules.push('body.mrh-print-capture { background: #ffffff !important; zoom: 100% !important; }');
        rules.push('body.mrh-print-capture .paper-sheet, body.mrh-print-capture #preview { box-shadow: none !important; outline: none !important; border-radius: 0 !important; background: #ffffff !important; }');
        styleEl.textContent = rules.join('\n');
        return;
      }

      // 2. SCREEN PREVIEW WIDTH & CLEAN MARGINS (Never corrupt stamp-paper or bordered modules)
      rules.push('@media screen {');

      if (isWirasat) {
        rules.push('  .wirasat-page { max-width: ' + dims.w + 'mm !important; width: 100% !important; min-height: ' + screenMinH + 'mm !important; box-sizing: border-box !important; }');
        rules.push('  .wirasat-page:not(.affidavit-page):not(.performa-page) { padding: 14mm 16mm 12mm 16mm !important; }');
        rules.push('  .wirasat-page.performa-page { padding: 10mm 13mm 10mm 13mm !important; }');
        rules.push('  .wirasat-page.affidavit-page { padding: 14mm var(--p2-stamp-right, 0.5in) var(--p2-stamp-bottom, 0.5in) var(--p2-stamp-left, 0.5in) !important; }');
      } else if (isLateOrSuccession) {
        rules.push('  .late-page, .succession-page { max-width: ' + dims.w + 'mm !important; box-sizing: border-box !important; }');
        rules.push('  .late-page:not(.affidavit-page), .succession-page:not(.affidavit-page) { padding: 13mm 15mm 10mm 15mm !important; }');
        rules.push('  .late-page.affidavit-page, .succession-page.affidavit-page { padding: 14mm var(--p2-stamp-right, 0.5in) var(--p2-stamp-bottom, 0.5in) var(--p2-stamp-left, 0.5in) !important; }');
      } else if (isPatwarTaqseemIntiqal || isRevenueAppeals) {
        rules.push('  .patwar-page, .taqseem-page, .doc-page { max-width: ' + dims.w + 'mm !important; min-height: ' + screenMinH + 'mm !important; box-sizing: border-box !important; }');
      } else {
        var docPageNotStampSel = hasPage2Stamp
          ? '  .doc-page:not(.stamp-paper-active):not(#preview-page-2),'
          : '  .doc-page:not(.stamp-paper-active),';
        rules.push('  .paper-sheet:not(.stamp-paper-active):not(.landscape),');
        rules.push(docPageNotStampSel);
        rules.push('  .paper-preview {');
        rules.push('    max-width: ' + dims.w + 'mm !important;');
        rules.push('    min-height: ' + screenMinH + 'mm !important;');
        rules.push('    padding: ' + screenTopPad + 'mm ' + screenRightPad + 'mm ' + screenBottomPad + 'mm ' + screenLeftPad + 'mm !important;');
        rules.push('    box-sizing: border-box !important;');
        rules.push('  }');
        rules.push('  .paper-sheet.stamp-paper-active,');
        rules.push(hasPage2Stamp ? '  .doc-page.stamp-paper-active,\n  #preview-page-2 {' : '  .doc-page.stamp-paper-active {');
        rules.push('    max-width: ' + dims.w + 'mm !important;');
        rules.push('    min-height: ' + screenMinH + 'mm !important;');
        rules.push('    padding-right: var(--stamp-right, var(--p2-stamp-right, ' + screenRightPad + 'mm)) !important;');
        rules.push('    padding-bottom: ' + screenBottomPad + 'mm !important;');
        rules.push('    padding-left: var(--stamp-left, var(--p2-stamp-left, ' + screenLeftPad + 'mm)) !important;');
        rules.push('    box-sizing: border-box !important;');
        rules.push('  }');
      }
      if (isDeed) {
        rules.push('  #preview { padding: ' + screenTopPad + 'mm ' + screenRightPad + 'mm ' + screenBottomPad + 'mm ' + screenLeftPad + 'mm !important; box-sizing: border-box !important; }');
      }
      rules.push('}');

      // 3. NATIVE @media print CALIBRATION (Accurate stamp offsets, border-safe padding, ZERO forced-height blank pages)
      rules.push('@media print {');

      if (isWirasat) {
        rules.push('  .wirasat-page { width: 100% !important; max-width: 100% !important; height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important; box-sizing: border-box !important; background: #ffffff !important; outline: none !important; box-shadow: none !important; border-radius: 0 !important; }');
        rules.push('  .wirasat-page:not(.affidavit-page):not(.performa-page) { padding: 10mm 12mm 8mm 12mm !important; }');
        rules.push('  .wirasat-page.performa-page { padding: 6mm 10mm 6mm 10mm !important; border: none !important; height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important; }');
        rules.push('  .wirasat-page.affidavit-page { border: none !important; min-height: 0 !important; height: auto !important; padding: max(0px, calc(var(--p2-stamp-top, 4.5in) - ' + topTok + ')) max(0px, calc(var(--p2-stamp-right, 0.5in) - ' + rightTok + ')) max(0px, calc(var(--p2-stamp-bottom, 0.5in) - ' + bottomTok + ')) max(0px, calc(var(--p2-stamp-left, 0.5in) - ' + leftTok + ')) !important; }');
      } else if (isLateOrSuccession) {
        rules.push('  .late-page, .succession-page { width: 100% !important; max-width: 100% !important; min-height: 0 !important; height: auto !important; max-height: none !important; box-sizing: border-box !important; background: #ffffff !important; outline: none !important; box-shadow: none !important; border-radius: 0 !important; }');
        rules.push('  .late-page:not(.affidavit-page), .succession-page:not(.affidavit-page) { padding: 10mm 12mm 8mm 12mm !important; }');
        rules.push('  .late-page.affidavit-page, .succession-page.affidavit-page { border: none !important; padding: max(0px, calc(var(--p2-stamp-top, 4.5in) - ' + topTok + ')) max(0px, calc(var(--p2-stamp-right, 0.5in) - ' + rightTok + ')) max(0px, calc(var(--p2-stamp-bottom, 0.5in) - ' + bottomTok + ')) max(0px, calc(var(--p2-stamp-left, 0.5in) - ' + leftTok + ')) !important; }');
      } else if (isRevenueAppeals) {
        rules.push('  .doc-page { width: 100% !important; max-width: 100% !important; min-height: 0 !important; height: auto !important; box-sizing: border-box !important; background: #ffffff !important; outline: none !important; box-shadow: none !important; }');
        rules.push('  .doc-page:not(#preview-page-2):not(.affidavit-page) { padding: 6mm 8mm !important; }');
        rules.push('  #preview-page-2, .doc-page.affidavit-page { border: none !important; padding: max(0px, calc(var(--p2-stamp-top, 4.5in) - ' + topTok + ')) max(0px, calc(var(--p2-stamp-right, 0.5in) - ' + rightTok + ')) max(0px, calc(var(--p2-stamp-bottom, 0.5in) - ' + bottomTok + ')) max(0px, calc(var(--p2-stamp-left, 0.5in) - ' + leftTok + ')) !important; }');
        rules.push('  #preview-page-2 .affidavit-top-space { padding-top: 0 !important; }');
      } else if (isPatwarTaqseemIntiqal) {
        rules.push('  .patwar-page, .taqseem-page, .doc-page { width: 100% !important; max-width: 100% !important; min-height: 0 !important; height: auto !important; box-sizing: border-box !important; padding: 6mm 8mm !important; background: #ffffff !important; outline: none !important; box-shadow: none !important; }');
        rules.push('  .affidavit-top-space { padding-top: max(0px, calc(var(--p2-stamp-top, 4.5in) - ' + topTok + ')) !important; }');
      } else {
        // Print-frame-table & stamp-zone modules (waseeqa, stamps, pakistan_affidavits, agreements, family_property_files, bail_civic, civic_nadra_uc, commission_overseas, english_sothat_certificates, utilities_bijli_gas, house_sale_pt1)
        if (!hasPrintFrameTable) {
          rules.push('  .paper-sheet:not(.stamp-paper-active), .doc-page:not(.stamp-paper-active):not(#preview-page-2), .paper-preview { width: 100% !important; max-width: 100% !important; min-height: 0 !important; padding: 4mm 6mm !important; box-sizing: border-box !important; }');
        } else {
          rules.push('  .paper-sheet, .doc-page, .paper-preview { width: 100% !important; max-width: 100% !important; min-height: 0 !important; box-sizing: border-box !important; }');
        }

        if (isWaseeqa) {
          // waseeqa.html uses .stamp-guide-zone as flow spacer — NEVER also add padding-top or it doubles!
          rules.push('  .paper-sheet.stamp-paper-active { padding-top: 0 !important; padding-right: max(0px, calc(var(--stamp-right, 0.7in) - ' + rightTok + ')) !important; padding-bottom: 0 !important; padding-left: max(0px, calc(var(--stamp-left, 0.7in) - ' + leftTok + ')) !important; }');
          rules.push('  .paper-sheet.stamp-paper-active .stamp-guide-zone { height: max(0px, calc(var(--stamp-top, 4.0in) - ' + firstTopTok + ')) !important; }');
        } else {
          // stamps.html & pakistan_affidavits.html hide .stamp-guide-zone and use padding-top on .paper-sheet.stamp-paper-active
          rules.push('  .paper-sheet.stamp-paper-active { padding-top: max(0px, calc(var(--stamp-top, 4.3in) - ' + firstTopTok + ')) !important; padding-right: max(0px, calc(var(--stamp-right, 0.5in) - ' + rightTok + ')) !important; padding-bottom: 0 !important; padding-left: max(0px, calc(var(--stamp-left, 0.5in) - ' + leftTok + ')) !important; }');
        }

        if (hasStampZone1) {
          rules.push('  .doc-page.stamp-paper-active { padding-top: 0 !important; padding-right: max(0px, calc(var(--stamp-right, 0.5in) - ' + rightTok + ')) !important; padding-bottom: 0 !important; padding-left: max(0px, calc(var(--stamp-left, 0.5in) - ' + leftTok + ')) !important; }');
          rules.push('  #preview-page-1.stamp-paper-active #stampZone1 { height: max(0px, calc(var(--stamp-top, 4.3in) - ' + firstTopTok + ')) !important; }');
        } else {
          rules.push('  .doc-page.stamp-paper-active { padding-top: max(0px, calc(var(--stamp-top, 4.3in) - ' + firstTopTok + ')) !important; padding-right: max(0px, calc(var(--stamp-right, 0.5in) - ' + rightTok + ')) !important; padding-bottom: 0 !important; padding-left: max(0px, calc(var(--stamp-left, 0.5in) - ' + leftTok + ')) !important; }');
        }

        if (hasPage2Stamp) {
          if (hasStampZone2) {
            rules.push('  #preview-page-2 { padding-top: 0 !important; padding-right: max(0px, calc(var(--p2-stamp-right, var(--stamp-right, 0.5in)) - ' + rightTok + ')) !important; padding-bottom: 0 !important; padding-left: max(0px, calc(var(--p2-stamp-left, var(--stamp-left, 0.5in)) - ' + leftTok + ')) !important; }');
            rules.push('  #preview-page-2 .affidavit-top-space { padding-top: 0 !important; }');
            rules.push('  #preview-page-2 #stampZone2 { height: max(0px, calc(var(--p2-stamp-top, var(--stamp-top, 4.5in)) - ' + topTok + ')) !important; }');
          } else {
            rules.push('  #preview-page-2 { padding-top: max(0px, calc(var(--p2-stamp-top, var(--stamp-top, 4.5in)) - ' + topTok + ')) !important; padding-right: max(0px, calc(var(--p2-stamp-right, var(--stamp-right, 0.5in)) - ' + rightTok + ')) !important; padding-bottom: 0 !important; padding-left: max(0px, calc(var(--p2-stamp-left, var(--stamp-left, 0.5in)) - ' + leftTok + ')) !important; }');
            rules.push('  #preview-page-2 .affidavit-top-space { padding-top: 0 !important; }');
          }
        }
      }
      rules.push('}');

      // 4. PRINT STUDIO CAPTURE MODE (body.mrh-print-capture): exact physical millimeter page sheet for html2canvas PDF & Print Relay
      rules.push('body.mrh-print-capture { background: #ffffff !important; margin: 0 !important; padding: 0 !important; zoom: 100% !important; }');
      rules.push('body.mrh-print-capture .no-print, body.mrh-print-capture .page-quick-actions, body.mrh-print-capture .page-toolbar, body.mrh-print-capture .edit-banner, body.mrh-print-capture .stamp-sign-guide-zone, body.mrh-print-capture .stamp-guide-zone.no-print { display: none !important; }');
      rules.push('body.mrh-print-capture .wirasat-page, body.mrh-print-capture .late-page, body.mrh-print-capture .succession-page, body.mrh-print-capture .patwar-page, body.mrh-print-capture .taqseem-page, body.mrh-print-capture .doc-page, body.mrh-print-capture .paper-sheet, body.mrh-print-capture .paper-preview { width: ' + dims.w + 'mm !important; max-width: ' + dims.w + 'mm !important; min-height: 0 !important; max-height: none !important; height: auto !important; margin: 0 !important; background: #ffffff !important; outline: none !important; box-shadow: none !important; border-radius: 0 !important; box-sizing: border-box !important; overflow: visible !important; }');

      if (isWirasat) {
        rules.push('body.mrh-print-capture .wirasat-page:not(.affidavit-page):not(.performa-page) { border: 2px solid #000000 !important; padding: calc(' + topTok + ' + 8mm) calc(' + rightTok + ' + 10mm) calc(' + bottomTok + ' + 8mm) calc(' + leftTok + ' + 10mm) !important; }');
        rules.push('body.mrh-print-capture .wirasat-page.performa-page { border: none !important; padding: calc(' + topTok + ' + 4mm) calc(' + rightTok + ' + 8mm) calc(' + bottomTok + ' + 4mm) calc(' + leftTok + ' + 8mm) !important; }');
        rules.push('body.mrh-print-capture .wirasat-page.affidavit-page { border: none !important; padding: var(--p2-stamp-top, 4.5in) var(--p2-stamp-right, 0.5in) var(--p2-stamp-bottom, 0.5in) var(--p2-stamp-left, 0.5in) !important; }');
        rules.push('body.mrh-print-capture .company-footer, body.mrh-print-capture .company-footer.cf-screen-hidden { display: flex !important; visibility: visible !important; color: #000000 !important; }');
      } else if (isLateOrSuccession) {
        rules.push('body.mrh-print-capture .late-page:not(.affidavit-page), body.mrh-print-capture .succession-page:not(.affidavit-page) { padding: calc(' + topTok + ' + 8mm) calc(' + rightTok + ' + 10mm) calc(' + bottomTok + ' + 8mm) calc(' + leftTok + ' + 10mm) !important; }');
        rules.push('body.mrh-print-capture .late-page.affidavit-page, body.mrh-print-capture .succession-page.affidavit-page { border: none !important; padding: var(--p2-stamp-top, 4.5in) var(--p2-stamp-right, 0.5in) var(--p2-stamp-bottom, 0.5in) var(--p2-stamp-left, 0.5in) !important; }');
      } else if (isRevenueAppeals) {
        rules.push('body.mrh-print-capture .doc-page:not(#preview-page-2):not(.affidavit-page) { border: none !important; padding: calc(' + topTok + ' + 5mm) calc(' + rightTok + ' + 6mm) calc(' + bottomTok + ' + 5mm) calc(' + leftTok + ' + 6mm) !important; }');
        rules.push('body.mrh-print-capture #preview-page-2, body.mrh-print-capture .doc-page.affidavit-page { border: none !important; padding: var(--p2-stamp-top, 4.5in) var(--p2-stamp-right, 0.5in) var(--p2-stamp-bottom, 0.5in) var(--p2-stamp-left, 0.5in) !important; }');
        rules.push('body.mrh-print-capture #preview-page-2 .affidavit-top-space { padding-top: 0 !important; }');
      } else if (isPatwarTaqseemIntiqal) {
        rules.push('body.mrh-print-capture .patwar-page, body.mrh-print-capture .taqseem-page, body.mrh-print-capture .doc-page { border: none !important; padding: calc(' + topTok + ' + 5mm) calc(' + rightTok + ' + 6mm) calc(' + bottomTok + ' + 5mm) calc(' + leftTok + ' + 6mm) !important; }');
        rules.push('body.mrh-print-capture .affidavit-top-space { padding-top: max(0px, calc(var(--p2-stamp-top, 4.5in) - ' + topTok + ' - 5mm)) !important; }');
      } else {
        // Non-stamp & stamp pages with stamp-guide-zone / #stampZone1 / #stampZone2
        rules.push('body.mrh-print-capture .doc-page:not(.stamp-paper-active):not(#preview-page-2), body.mrh-print-capture .paper-sheet:not(.stamp-paper-active) { border: none !important; padding: ' + topTok + ' ' + rightTok + ' ' + bottomTok + ' ' + leftTok + ' !important; }');
        if (isWaseeqa) {
          rules.push('body.mrh-print-capture .paper-sheet.stamp-paper-active { border: none !important; padding: 0 var(--stamp-right, 0.7in) var(--stamp-bottom, 1.5in) var(--stamp-left, 0.7in) !important; }');
          rules.push('body.mrh-print-capture .paper-sheet.stamp-paper-active .stamp-guide-zone { display: block !important; height: var(--stamp-top, 4.0in) !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: none !important; background: transparent !important; color: transparent !important; font-size: 0 !important; }');
        } else {
          rules.push('body.mrh-print-capture .paper-sheet.stamp-paper-active { border: none !important; padding: var(--stamp-top, 4.3in) var(--stamp-right, 0.5in) var(--stamp-bottom, 1.5in) var(--stamp-left, 0.5in) !important; }');
          rules.push('body.mrh-print-capture .paper-sheet.stamp-paper-active .stamp-guide-zone { display: none !important; }');
        }
        if (hasStampZone1) {
          rules.push('body.mrh-print-capture .doc-page.stamp-paper-active { border: none !important; padding: 0 var(--stamp-right, 0.5in) var(--stamp-bottom, 1.5in) var(--stamp-left, 0.5in) !important; }');
          rules.push('body.mrh-print-capture #preview-page-1.stamp-paper-active #stampZone1 { display: block !important; height: var(--stamp-top, 4.3in) !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: none !important; background: transparent !important; color: transparent !important; font-size: 0 !important; }');
        }
        if (hasPage2Stamp) {
          if (hasStampZone2) {
            rules.push('body.mrh-print-capture #preview-page-2 { border: none !important; padding: 0 var(--p2-stamp-right, var(--stamp-right, 0.5in)) var(--p2-stamp-bottom, var(--stamp-bottom, 1.5in)) var(--p2-stamp-left, var(--stamp-left, 0.5in)) !important; }');
            rules.push('body.mrh-print-capture #preview-page-2 #stampZone2 { display: block !important; height: var(--p2-stamp-top, var(--stamp-top, 4.5in)) !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: none !important; background: transparent !important; color: transparent !important; font-size: 0 !important; }');
            rules.push('body.mrh-print-capture #preview-page-2 .affidavit-top-space { padding-top: 0 !important; }');
          } else {
            rules.push('body.mrh-print-capture #preview-page-2 { border: none !important; padding: var(--p2-stamp-top, var(--stamp-top, 4.5in)) var(--p2-stamp-right, var(--stamp-right, 0.5in)) var(--p2-stamp-bottom, var(--stamp-bottom, 1.5in)) var(--p2-stamp-left, var(--stamp-left, 0.5in)) !important; }');
            rules.push('body.mrh-print-capture #preview-page-2 .affidavit-top-space { padding-top: 0 !important; }');
          }
        }
      }

      styleEl.textContent = rules.join('\n');
    } catch (e) {}
  }

  window.mrhSyncScreenMargins = mrhSyncScreenMargins;

  var dynamicStyleObserved = false;
  function attachDynamicMarginSync() {
    mrhSyncScreenMargins();
    var dyn = document.getElementById('dynamic-print-style');
    if (dyn && !dynamicStyleObserved && typeof MutationObserver !== 'undefined') {
      dynamicStyleObserved = true;
      var styleObs = new MutationObserver(function () {
        setTimeout(mrhSyncScreenMargins, 10);
      });
      styleObs.observe(dyn, { childList: true, characterData: true, subtree: true });
    }
  }

  function notifyParentModulePageChanged(ev) {
    try {
      if (!ev || !ev.isTrusted) return;
      var target = ev.target;
      if (!target || !target.matches) return;
      var isMarginControl =
        target.matches('#paperSizeSelect, #ug_paperSize, #headerMarginSelect') ||
        !!target.closest('.stamp-margins-box');
      if (!isMarginControl) return;

      setTimeout(mrhSyncScreenMargins, 20);
      if (window.parent && window.parent !== window) {
        var pageName = ((window.location.pathname || '').split('/').pop() || '').trim();
        window.parent.postMessage({ action: 'MODULE_PAGE_SETUP_CHANGED', page: pageName }, '*');
      }
    } catch (e) {}
  }

  var mutationTimer = null;
  function observeDynamicInputs() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    var obs = new MutationObserver(function () {
      clearTimeout(mutationTimer);
      mutationTimer = setTimeout(function () {
        enhanceAllSmartInputs(document);
        attachAgeHelpers();
        enhanceStampMarginsBoxes();
        attachDynamicMarginSync();
      }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    injectFloatingTools();
    enhanceAllSmartInputs(document);
    attachAgeHelpers();
    enhanceStampMarginsBoxes();
    syncCompanyLogoInFooters();
    attachDynamicMarginSync();
    setCompactFitEnabled(isCompactFitEnabled(), false);
    syncPage1SigStripDom();
    var savedEstamp = getSavedEstampBadge();
    if (savedEstamp) renderEstampBadgeInDom(savedEstamp);
    document.addEventListener('change', notifyParentModulePageChanged, true);
    document.addEventListener('input', notifyParentModulePageChanged, true);
    observeDynamicInputs();
    window.addEventListener('load', function () {
      setTimeout(function () {
        enhanceStampMarginsBoxes();
        attachDynamicMarginSync();
        syncPage1SigStripDom();
        var sEstamp = getSavedEstampBadge();
        if (sEstamp) renderEstampBadgeInDom(sEstamp);
      }, 60);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

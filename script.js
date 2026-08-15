/* ===== 台灣中藥權益促進會 活動網頁 互動腳本 ===== */
(function () {
  'use strict';

  /* ---------- 導覽列 ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open);
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
  }));

  /* ---------- 倒數計時 ---------- */
  const EVENT_TIME = new Date('2026-09-19T08:30:00+08:00').getTime();
  const REG_DEADLINE = new Date('2026-09-05T23:59:59+08:00').getTime();

  const pad = n => String(n).padStart(2, '0');

  function tickCountdown() {
    const now = Date.now();

    // 活動倒數
    let diff = EVENT_TIME - now;
    const ended = diff <= 0;
    if (ended) diff = 0;
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff % 86400000 / 3600000);
    const m = Math.floor(diff % 3600000 / 60000);
    const s = Math.floor(diff % 60000 / 1000);
    document.getElementById('cdDays').textContent = pad(d);
    document.getElementById('cdHours').textContent = pad(h);
    document.getElementById('cdMins').textContent = pad(m);
    document.getElementById('cdSecs').textContent = pad(s);
    if (ended) {
      const cap = document.querySelector('.cd-caption');
      if (cap) cap.innerHTML = '🎉 活動已經展開,感謝參與!';
    }

    // 報名截止倒數
    const regEl = document.getElementById('regDeadline');
    let rd = REG_DEADLINE - now;
    if (rd <= 0) {
      if (regEl) regEl.innerHTML = '<span class="rd-icon">📢</span><div class="rd-text">報名已截止,如有疑問請來電洽詢秘書處</div>';
    } else {
      const rdd = Math.floor(rd / 86400000);
      const rdh = Math.floor(rd % 86400000 / 3600000);
      const rdm = Math.floor(rd % 3600000 / 60000);
      const rdDays = document.getElementById('regDays');
      const rdHours = document.getElementById('regHours');
      const rdMins = document.getElementById('regMins');
      if (rdDays) rdDays.textContent = rdd;
      if (rdHours) rdHours.textContent = pad(rdh);
      if (rdMins) rdMins.textContent = pad(rdm);
    }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- 流程篩選 ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const tlItems = document.querySelectorAll('.tl-item');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    tlItems.forEach(item => {
      const show = f === 'all' || item.dataset.cat === f;
      item.classList.toggle('hide', !show);
      if (show) {
        item.classList.add('in');
        item.style.animation = 'none';
        requestAnimationFrame(() => {
          item.style.opacity = 0;
          item.style.transform = 'translateY(14px)';
          item.style.transition = 'opacity .4s, transform .4s';
          requestAnimationFrame(() => {
            item.style.opacity = 1;
            item.style.transform = 'none';
          });
        });
      }
    });
  }));

  /* ---------- 費用試算 ---------- */
  const FEES = {
    member: { shuttle: 600, self: 500 },
    'nonmember-edu': 1000,
    'nonmember-dinner': 1000,
    annual: 1800
  };
  let identity = 'member';
  let transport = 'shuttle';

  const idBtns = document.querySelectorAll('#identityGroup .opt-btn');
  const tpBtns = document.querySelectorAll('#transportGroup .opt-btn');
  const tpWrap = document.getElementById('transportGroupWrap');
  const annualBox = document.getElementById('annualFee');
  const feeAmount = document.getElementById('feeAmount');
  const feeDetail = document.getElementById('feeDetail');

  function calcFee() {
    const isMember = identity === 'member';
    tpWrap.style.display = isMember ? '' : 'none';

    const lines = [];
    let total = 0;
    if (isMember) {
      total += FEES.member[transport];
      lines.push(transport === 'shuttle'
        ? '會員・搭乘接駁車 $600'
        : '會員・自行前往 $500');
    } else if (identity === 'nonmember-edu') {
      total += FEES['nonmember-edu'];
      lines.push('非會員・參加教育訓練 $1,000');
    } else {
      total += FEES['nonmember-dinner'];
      lines.push('非會員・參加晚宴餐敘 $1,000');
    }
    if (annualBox.checked) {
      total += FEES.annual;
      lines.push('常年會費(報到時繳交)$1,800');
    }

    // 數字滾動效果
    animateNumber(feeAmount, total);
    feeDetail.innerHTML = lines.map(l => '<li>' + l + '</li>').join('');
  }

  function animateNumber(el, target) {
    const start = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
    const steps = 18;
    let i = 0;
    const timer = setInterval(() => {
      i++;
      const v = Math.round(start + (target - start) * i / steps);
      el.textContent = v.toLocaleString();
      if (i >= steps) clearInterval(timer);
    }, 20);
  }

  idBtns.forEach(btn => btn.addEventListener('click', () => {
    idBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    identity = btn.dataset.identity;
    calcFee();
  }));
  tpBtns.forEach(btn => btn.addEventListener('click', () => {
    tpBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    transport = btn.dataset.transport;
    calcFee();
  }));
  annualBox.addEventListener('change', calcFee);
  calcFee();

  /* ---------- 高鐵時刻表摺疊 ---------- */
  const hsrToggle = document.getElementById('hsrToggle');
  const hsrContent = document.getElementById('hsrContent');
  hsrToggle.addEventListener('click', () => {
    const open = hsrContent.style.maxHeight && hsrContent.style.maxHeight !== '0px';
    hsrContent.style.maxHeight = open ? '0px' : hsrContent.scrollHeight + 'px';
    hsrToggle.classList.toggle('open', !open);
  });

  /* ---------- QR 燈箱 ---------- */
  const lightbox = document.getElementById('lightbox');
  const qrZoom = document.getElementById('qrZoom');
  const lightboxClose = document.getElementById('lightboxClose');
  qrZoom.addEventListener('click', () => lightbox.classList.add('show'));
  lightboxClose.addEventListener('click', () => lightbox.classList.remove('show'));
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) lightbox.classList.remove('show');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') lightbox.classList.remove('show');
  });

  /* ---------- 滾動出現動畫 ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  document.querySelectorAll('.tl-item').forEach(el => io.observe(el));

  /* ---------- 導覽 active 狀態 ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navAs = document.querySelectorAll('.nav-links a');
  const secIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navAs.forEach(a => {
          a.classList.toggle('active-nav', a.getAttribute('href') === '#' + en.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => secIO.observe(s));

})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile navigation toggle
  const menuBtn = document.getElementById('menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // 2. Contact form validation
  const agencyForm = document.getElementById('agency-form');
  const formMsg = document.getElementById('form-msg');
  if (agencyForm && formMsg) {
    agencyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('f-name').value.trim();
      const email = document.getElementById('f-email').value.trim();
      const notes = document.getElementById('f-notes').value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailOk || notes.length < 8) {
        formMsg.textContent = 'Please enter your name, a valid work email, and a short note on your 90-day goal.';
        formMsg.hidden = false;
        return;
      }

      formMsg.textContent = `Thanks, ${name.split(' ')[0]}. Your inquiry has been logged—we will reply to ${email} within one business day.`;
      formMsg.hidden = false;
      agencyForm.reset();
    });
  }

  // 3. Filterable grids (Resources & Blog)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterGrid = document.getElementById('filter-grid');
  if (filterBtns.length && filterGrid) {
    const cards = filterGrid.querySelectorAll('[data-category]');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  // 4. Interactive Break-even ROAS & CPA Calculator (Resources)
  const aovInput = document.getElementById('calc-aov');
  const marginInput = document.getElementById('calc-margin');
  const spendInput = document.getElementById('calc-spend');
  if (aovInput && marginInput && spendInput) {
    const outRoas = document.getElementById('out-roas');
    const outCpa = document.getElementById('out-cpa');
    const outRev = document.getElementById('out-rev');
    const outTarget = document.getElementById('out-target');

    const recalc = () => {
      const aov = Math.max(1, Number(aovInput.value) || 0);
      const marginPct = Math.min(100, Math.max(1, Number(marginInput.value) || 1));
      const spend = Math.max(0, Number(spendInput.value) || 0);

      const margin = marginPct / 100;
      const breakEvenRoas = 1 / margin;
      const maxCpa = aov * margin;
      const breakEvenRev = spend * breakEvenRoas;
      const targetRev = spend * 2.5;

      outRoas.textContent = `${breakEvenRoas.toFixed(2)}x`;
      outCpa.textContent = `$${maxCpa.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      outRev.textContent = `$${Math.round(breakEvenRev).toLocaleString('en-US')}`;
      outTarget.textContent = `$${Math.round(targetRev).toLocaleString('en-US')}`;
    };

    [aovInput, marginInput, spendInput].forEach((el) => el.addEventListener('input', recalc));
    recalc();
  }

  // 5. Playbook & Essay Reader Modal
  const docs = {
    'cro-teardown': {
      tag: 'PLAYBOOK • CRO',
      title: 'The 14-Point Landing Page Tear-Down',
      body: `
        <p>Before scaling paid traffic, every landing page should pass these core checks:</p>
        <ul>
          <li><strong>5-Second Clarity:</strong> Can a cold visitor state what you do, who it is for, and the concrete outcome without scrolling?</li>
          <li><strong>Ad-to-Page Message Match:</strong> Does the headline mirror the exact promise and vocabulary of the ad that brought them there?</li>
          <li><strong>Specificity Over Adjectives:</strong> Replace vague claims ("world-class", "seamless") with verifiable numbers, timelines, and mechanisms.</li>
          <li><strong>Objection Handling Near the CTA:</strong> Place pricing clarity, security, or turnaround expectations directly beside the primary button.</li>
          <li><strong>Zero Navigation Leaks:</strong> Remove unnecessary header links on dedicated paid campaign pages.</li>
        </ul>
        <p>Run this audit monthly on your top three spend-receiving URLs before touching ad bids.</p>
      `,
    },
    'creative-matrix': {
      tag: 'MATRIX • PAID MEDIA',
      title: '3x3 Creative Testing Architecture',
      body: `
        <p>Random ad variations create noisy data. We isolate variables across a clean 3x3 grid:</p>
        <ul>
          <li><strong>3 Distinct Angles:</strong> Pain/cost of inaction, mechanism/how it works, and social proof/outcome.</li>
          <li><strong>3 Opening Hooks per Angle:</strong> Visual pattern interrupt, contrarian statement, and direct call-out to the buyer.</li>
          <li><strong>Strict Graduation Rules:</strong> Promote winners only when thumbstop rate, hold rate, and downstream CPA beat the control over at least 3x target CPA in spend.</li>
        </ul>
      `,
    },
    'positioning-brief': {
      tag: 'WORKSHEET • POSITIONING',
      title: 'Category Narrative & Wedge Brief',
      body: `
        <p>Strong positioning is a series of deliberate exclusions. Answer these four prompts in one sentence each:</p>
        <ul>
          <li><strong>The Old Way:</strong> What broken workflow or status quo is your buyer currently tolerating?</li>
          <li><strong>The Cost of Waiting:</strong> What does doing nothing cost them in time, margin, or pipeline?</li>
          <li><strong>The Wedge:</strong> What is the single sharpest entry point where you beat every alternative by 10x?</li>
          <li><strong>The Proof:</strong> What observable shift happens in the first 30 days?</li>
        </ul>
      `,
    },
    'attribution-check': {
      tag: 'AUDIT • ATTRIBUTION',
      title: 'Post-iOS Measurement Sanity Check',
      body: `
        <p>Platform ROAS is directional, not financial truth. Anchor weekly decisions on three layers:</p>
        <ul>
          <li><strong>Marketing Efficiency Ratio (MER):</strong> Total revenue divided by total ad spend across all channels.</li>
          <li><strong>Contribution Margin:</strong> Gross profit minus ad spend—never optimize for top-line ROAS if margin varies by SKU or tier.</li>
          <li><strong>Self-Reported Attribution:</strong> Add a single "How did you hear about us?" field to capture dark-social and word-of-mouth lift.</li>
        </ul>
      `,
    },
    'essay-paid-social': {
      tag: 'ESSAY • STRATEGY',
      title: 'Why most paid social fails before the first click',
      body: `
        <p>When acquisition slows down, the default reaction is to blame the ad platform: rising CPMs, attribution loss, or creative fatigue. Yet when we audit struggling accounts, the creative is rarely ugly—it is simply vague.</p>
        <p>Paid social is an interruption channel. If your first three seconds sound like every other vendor in the category, the auction charges you a tax for low relevance. Worse, even when a curious buyer clicks, they often land on a broad homepage built for investors, job seekers, and existing customers all at once.</p>
        <p>Fixing paid performance starts upstream: sharpen the buyer tension, build creative that speaks to one concrete problem, and route that click to a dedicated page that finishes the exact conversation the ad started.</p>
      `,
    },
    'essay-first-three-seconds': {
      tag: 'ESSAY • CREATIVE',
      title: 'The anatomy of a high-converting first three seconds',
      body: `
        <p>High thumbstop rate means nothing if the wrong audience stops scrolling. Cheap curiosity hooks inflate click-through rate while tanking downstream conversion.</p>
        <p>The best hooks combine visual contrast with immediate buyer qualification: name the specific role, show the exact artifact or friction, and imply the payoff—all before the three-second mark.</p>
      `,
    },
    'essay-landing-pages': {
      tag: 'ESSAY • WEB & CRO',
      title: 'Stop sending paid traffic to your homepage',
      body: `
        <p>Your homepage has five jobs. A paid campaign landing page has one: convert a buyer who clicked on a specific promise.</p>
        <p>When we replace homepage traffic with dedicated angle-matched landing pages, conversion rates routinely jump 40% to 110% without changing a single ad bid.</p>
      `,
    },
    'essay-mer-roas': {
      tag: 'ESSAY • STRATEGY',
      title: 'MER vs. platform ROAS: what to actually trust',
      body: `
        <p>Every ad platform grades its own homework. If you sum up the conversions claimed by Meta, Google, and TikTok, you will often find more revenue than hit your bank account.</p>
        <p>Run your weekly budget decisions on Marketing Efficiency Ratio (Total Revenue / Total Ad Spend) paired with contribution margin, and use platform metrics strictly to compare relative ad-set performance.</p>
      `,
    },
  };

  const modal = document.getElementById('reader-modal');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  if (modal && modalTag && modalTitle && modalBody && modalClose) {
    document.querySelectorAll('.open-reader').forEach((btn) => {
      btn.addEventListener('click', () => {
        const doc = docs[btn.dataset.doc];
        if (!doc) return;
        modalTag.textContent = doc.tag;
        modalTitle.textContent = doc.title;
        modalBody.innerHTML = doc.body;
        modal.hidden = false;
      });
    });

    const closeModal = () => {
      modal.hidden = true;
    };

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  // 6. Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile navigation toggle + Escape key close
  const menuBtn = document.getElementById('menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    const closeMobileNav = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNav.hidden) closeMobileNav();
    });
  }

  // 2. Interactive Before / After Tear-Down (Home Hero)
  const tdBtns = document.querySelectorAll('.teardown-btn');
  const tdBadge = document.getElementById('td-badge');
  const tdHeadline = document.getElementById('td-headline');
  const tdBody = document.getElementById('td-body');
  const tdNote = document.getElementById('td-note');

  const tdStates = {
    before: {
      badge: 'TYPICAL HOMEPAGE',
      isAfter: false,
      headline: '"The next-generation platform to empower your business growth."',
      body: 'We leverage seamless workflows and holistic solutions to unlock your team\'s full potential across every touchpoint.',
      note: 'Diagnosis: Could be any software company on earth. Visitors bounce in 4 seconds.',
    },
    after: {
      badge: 'SOCIALMAGENT REWRITE',
      isAfter: true,
      headline: '"Cut weekly invoice reconciliation from 6 hours to 15 minutes."',
      body: 'Built for multi-location finance teams tired of chasing PDFs across five spreadsheets. Connect your bank feed in two minutes.',
      note: 'Fix: Specific buyer, concrete problem, measurable time saved—before the first scroll.',
    },
  };

  if (tdBtns.length && tdBadge && tdHeadline && tdBody && tdNote) {
    tdBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.teardown;
        const state = tdStates[key];
        if (!state) return;

        tdBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        tdBadge.textContent = state.badge;
        tdBadge.classList.toggle('is-after', state.isAfter);
        tdHeadline.textContent = state.headline;
        tdBody.textContent = state.body;
        tdNote.textContent = state.note;
      });
    });
  }

  // 3. Spotlight hover effect on cards
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 4. Scroll reveal choreography
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 5. Contact form: honest mailto draft + clipboard copy
  const agencyForm = document.getElementById('agency-form');
  const formMsg = document.getElementById('form-msg');
  const copyBriefBtn = document.getElementById('copy-brief-btn');

  const getFormPayload = () => {
    const name = document.getElementById('f-name').value.trim();
    const email = document.getElementById('f-email').value.trim();
    const company = document.getElementById('f-company').value.trim();
    const scope = document.getElementById('f-scope').value;
    const notes = document.getElementById('f-notes').value.trim();
    return { name, email, company, scope, notes };
  };

  const validatePayload = ({ name, email, notes }) => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || !emailOk || notes.length < 8) {
      formMsg.textContent = 'Please add your name, a valid email, and a quick note about what you are working on.';
      formMsg.hidden = false;
      return false;
    }
    return true;
  };

  if (agencyForm && formMsg) {
    agencyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = getFormPayload();
      if (!validatePayload(data)) return;

      const subject = encodeURIComponent(`Project inquiry from ${data.name}${data.company ? ` (${data.company})` : ''}`);
      const body = encodeURIComponent(
        `Name: ${data.name}\nEmail: ${data.email}\nWebsite: ${data.company || 'N/A'}\nFocus: ${data.scope}\n\nNotes:\n${data.notes}`
      );

      formMsg.textContent = 'Opening your email client with the brief pre-filled (or use Copy brief below).';
      formMsg.hidden = false;
      window.location.href = `mailto:hello@socialmagent.online?subject=${subject}&body=${body}`;
    });
  }

  if (copyBriefBtn && formMsg) {
    copyBriefBtn.addEventListener('click', async () => {
      const data = getFormPayload();
      if (!validatePayload(data)) return;

      const text = `To: hello@socialmagent.online\nName: ${data.name}\nEmail: ${data.email}\nWebsite: ${data.company || 'N/A'}\nFocus: ${data.scope}\n\n${data.notes}`;
      try {
        await navigator.clipboard.writeText(text);
        formMsg.textContent = 'Brief copied to clipboard. Send it anytime to hello@socialmagent.online.';
      } catch {
        formMsg.textContent = 'Please email your note directly to hello@socialmagent.online.';
      }
      formMsg.hidden = false;
    });
  }

  // 6. Filterable grids (Resources & Blog)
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

  // 7. Interactive Break-even ROAS & CPA Calculator (Resources)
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

  // 8. Playbook & Essay Reader Modal + Deep-link hash support
  const docs = {
    'cro-teardown': {
      tag: 'CHECKLIST • LANDING PAGES',
      title: 'The 14-Point Landing Page Check',
      body: `
        <p>Before you spend another dollar on ads, check your landing page against these basics:</p>
        <ul>
          <li><strong>The 5-second test:</strong> Can a stranger tell what you sell and who it's for without scrolling?</li>
          <li><strong>Same promise as the ad:</strong> Does the headline match the exact angle that made them click?</li>
          <li><strong>Real specifics:</strong> Swap vague words like "best-in-class" for real numbers, timelines, and screenshots.</li>
          <li><strong>Answer the obvious objection:</strong> Put pricing, turnaround time, or guarantee right next to the button.</li>
          <li><strong>Fewer exits:</strong> On a paid ad landing page, you don't need 12 nav links pulling people away.</li>
        </ul>
      `,
    },
    'creative-matrix': {
      tag: 'TEMPLATE • PAID ADS',
      title: 'How we structure a 3x3 ad test',
      body: `
        <p>Testing random ads wastes money because you never learn why something worked. Keep it simple:</p>
        <ul>
          <li><strong>Pick 3 angles:</strong> One about the problem, one showing how it works, and one customer story.</li>
          <li><strong>Write 3 hooks per angle:</strong> Different first 3 seconds—a blunt question, a visual demo, or a quick myth-bust.</li>
          <li><strong>Give winners room:</strong> Don't kill an ad after $10. Let it spend enough to see if people actually buy, not just click.</li>
        </ul>
      `,
    },
    'positioning-brief': {
      tag: 'WORKSHEET • POSITIONING',
      title: 'One-page positioning brief',
      body: `
        <p>If your team can't agree on what you're saying, write one honest sentence for each of these:</p>
        <ul>
          <li><strong>Who this is for:</strong> Be specific enough that the wrong people feel excluded.</li>
          <li><strong>What they hate right now:</strong> The annoying workaround or spreadsheet they're stuck using today.</li>
          <li><strong>Why switch to you:</strong> The one thing you do noticeably better or faster than the default option.</li>
          <li><strong>Proof it works:</strong> One real customer result you can back up.</li>
        </ul>
      `,
    },
    'attribution-check': {
      tag: 'GUIDE • MEASUREMENT',
      title: 'Sanity-checking your ad attribution',
      body: `
        <p>Ad dashboards are helpful for comparing one ad against another, not for telling you if the business is making money.</p>
        <ul>
          <li><strong>Watch total revenue vs. total ad spend:</strong> Keep a simple weekly sheet with real store/CRM revenue.</li>
          <li><strong>Know your margin:</strong> A 3x ROAS on a low-margin product can still lose money.</li>
          <li><strong>Ask customers directly:</strong> A single "Where did you hear about us?" field catches podcasts, word of mouth, and dark social.</li>
        </ul>
      `,
    },
    'essay-paid-social': {
      tag: 'ESSAY • STRATEGY',
      title: 'Why most paid social fails before the first click',
      body: `
        <p>When paid ads stop working, the first instinct is to blame the platform—CPMs went up, tracking broke, the algorithm changed. Sometimes that's true. Most of the time, the ad just looks and sounds like every other company in your space.</p>
        <p>People scrolling Instagram or LinkedIn aren't looking to buy software or book a consult. If your first three seconds sound like a corporate brochure, they keep scrolling—and the platform charges you more for the privilege.</p>
        <p>Before tweaking bids or audiences, fix two things: say something specific enough that your ideal buyer stops, and send them to a page that finishes that exact thought.</p>
      `,
    },
    'essay-first-three-seconds': {
      tag: 'ESSAY • CREATIVE',
      title: 'What actually happens in the first three seconds of an ad',
      body: `
        <p>Wild visual stunts get cheap views from people who will never buy from you. That makes your CTR look great and your actual customer cost look terrible.</p>
        <p>Good hooks don't trick people into watching. They call out a real situation your buyer was dealing with earlier that morning, then show how you solve it.</p>
      `,
    },
    'essay-landing-pages': {
      tag: 'ESSAY • WEB',
      title: 'Stop sending paid traffic to your homepage',
      body: `
        <p>Your homepage has to explain your whole company to investors, job applicants, partners, and customers. A buyer who clicked a specific ad doesn't care about any of that.</p>
        <p>Send them to a clean, focused page built for that single ad angle. Focus the headline, proof, and call-to-action on finishing the exact conversation the ad started.</p>
      `,
    },
    'essay-mer-roas': {
      tag: 'ESSAY • STRATEGY',
      title: 'Why ad-platform ROAS lies to you (and what to check instead)',
      body: `
        <p>Every ad platform grades its own homework. If you add up the conversions reported by Meta, Google, and TikTok, you'll often see more sales than actually hit your bank account.</p>
        <p>Use platform numbers to compare ad A against ad B, but make budget decisions off total revenue, total spend, and actual gross margin.</p>
      `,
    },
  };

  const modal = document.getElementById('reader-modal');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  if (modal && modalTag && modalTitle && modalBody && modalClose) {
    const openDoc = (docId) => {
      const doc = docs[docId];
      if (!doc) return;
      modalTag.textContent = doc.tag;
      modalTitle.textContent = doc.title;
      modalBody.innerHTML = doc.body;
      modal.hidden = false;
    };

    document.querySelectorAll('.open-reader').forEach((btn) => {
      btn.addEventListener('click', () => openDoc(btn.dataset.doc));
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

    const hashId = window.location.hash.replace('#', '');
    if (hashId && docs[hashId]) {
      openDoc(hashId);
    }
  }

  // 9. Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

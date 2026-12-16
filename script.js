document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('is-loaded');

  // 1. WebGL Interactive Magnetic Field Shader (60fps GPU backdrop)
  const glCanvas = document.getElementById('gl-canvas');
  if (glCanvas && !prefersReduced) {
    const gl = glCanvas.getContext('webgl', { alpha: true, antialias: false });
    if (gl) {
      const vsSource = `
        attribute vec2 a_pos;
        void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
      `;
      const fsSource = `
        precision mediump float;
        uniform vec2 u_res;
        uniform vec2 u_mouse;
        uniform float u_time;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          vec2 uv = gl_FragCoord.xy / u_res;
          vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
          vec2 p = (uv - 0.5) * aspect;
          vec2 m = (u_mouse - 0.5) * aspect;

          float dist = length(p - m);
          float n = noise(p * 3.2 + vec2(u_time * 0.14, -u_time * 0.11));
          float n2 = noise(p * 6.4 - vec2(u_time * 0.09, u_time * 0.12));
          float wave = sin(dist * 10.0 - u_time * 1.4 + n * 3.2) * 0.5 + 0.5;

          float glow = exp(-dist * 3.2) * (0.45 + 0.35 * wave);
          float ambient = smoothstep(0.35, 0.85, n * 0.65 + n2 * 0.35) * 0.16;

          vec3 base = vec3(0.027, 0.027, 0.035);
          vec3 orange = vec3(1.0, 0.42, 0.094);
          vec3 bone = vec3(0.95, 0.94, 0.92);

          vec3 col = base + orange * (glow * 0.34 + ambient * 0.22) + bone * (ambient * 0.06);
          gl_FragColor = vec4(col, 1.0);
        }
      `;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };

      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(prog, 'u_res');
      const uMouse = gl.getUniformLocation(prog, 'u_mouse');
      const uTime = gl.getUniformLocation(prog, 'u_time');

      let mx = 0.65;
      let my = 0.35;
      let tmx = 0.65;
      let tmy = 0.35;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        glCanvas.width = Math.floor(window.innerWidth * dpr);
        glCanvas.height = Math.floor(window.innerHeight * dpr);
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      };
      resize();
      window.addEventListener('resize', resize);

      window.addEventListener('pointermove', (e) => {
        tmx = e.clientX / Math.max(window.innerWidth, 1);
        tmy = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      });

      const start = performance.now();
      const render = (now) => {
        mx += (tmx - mx) * 0.06;
        my += (tmy - my) * 0.06;
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.uniform2f(uMouse, mx, my);
        gl.uniform1f(uTime, (now - start) * 0.001);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        requestAnimationFrame(render);
      };
      requestAnimationFrame(render);
    }
  }

  // 2. Custom Spring Cursor & Magnetic Buttons (Desktop fine pointer)
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (cursorDot && cursorRing && isFinePointer && !prefersReduced) {
    let cx = -100;
    let cy = -100;
    let rx = -100;
    let ry = -100;

    window.addEventListener('pointermove', (e) => {
      document.body.classList.add('has-cursor');
      cx = e.clientX;
      cy = e.clientY;
      cursorDot.style.left = `${cx}px`;
      cursorDot.style.top = `${cy}px`;
    });

    const tickCursor = () => {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);

    document.querySelectorAll('a, button, input, select, textarea').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 3. Scroll Progress & Scrubbed Kinetic Typography Track
  const scrollProgress = document.getElementById('scroll-progress');
  const kineticTrack = document.getElementById('kinetic-track');
  const onScroll = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${Math.min(1, scrollTop / maxScroll)})`;
    }
    if (kineticTrack && !prefersReduced) {
      const offset = -(scrollTop * 0.22) % 600;
      kineticTrack.style.transform = `translate3d(${offset}px, 0, 0)`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 4. Mobile navigation toggle + Escape key close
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

  // 5. Interactive Before / After Tear-Down (Home Hero)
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

  // 6. Interactive 4-Stage System Blueprint (Home)
  const stageTabs = document.querySelectorAll('.stage-tab');
  const bpTag = document.getElementById('bp-tag');
  const bpTitle = document.getElementById('bp-title');
  const bpDesc = document.getElementById('bp-desc');
  const bpDiagram = document.getElementById('bp-diagram');
  const bpDeliverables = document.getElementById('bp-deliverables');

  const stageData = {
    positioning: {
      tag: 'STAGE 01 / POSITIONING',
      title: 'Rewrite the pitch around real buyer language',
      desc: 'We interview customers, audit sales calls, and strip out internal jargon so a cold visitor understands your value in five seconds.',
      nodes: [
        ['1. Buyer Tension', '5-SEC CLARITY', true],
        ['2. Concrete Mechanism', 'HOW IT WORKS', false],
        ['3. Verifiable Proof', 'TRUST LAYER', false],
      ],
      pills: ['HOMEPAGE COPY', 'MESSAGE HIERARCHY', 'SALES DECK'],
    },
    creative: {
      tag: 'STAGE 02 / PAID CREATIVE',
      title: 'Structured 3x3 angle and hook testing',
      desc: 'Instead of boosting random posts, we isolate buyer angles and opening hooks across Meta, Search, and LinkedIn tied directly to margin.',
      nodes: [
        ['1. Buyer Angle Isolation', '3 CORE ANGLES', false],
        ['2. First-3-Second Hooks', 'PATTERN + CONTEXT', true],
        ['3. Margin Guardrails', 'MER & MAX CPA', false],
      ],
      pills: ['AD CONCEPTS', 'VIDEO HOOKS', 'WEEKLY CREATIVE'],
    },
    landing: {
      tag: 'STAGE 03 / LANDING SYSTEMS',
      title: 'Dedicated pages that finish the ad conversation',
      desc: 'Sending ad traffic to a broad homepage leaks intent. We ship focused campaign pages that mirror the exact promise of each ad group.',
      nodes: [
        ['1. Ad-to-Page Match', 'ZERO FRICTION', false],
        ['2. Objection Handling', 'NEAR THE CTA', false],
        ['3. Clean Conversion Flow', 'CUSTOM LANDER', true],
      ],
      pills: ['LANDING PAGES', 'A/B EXPERIMENTS', 'FORM CLEANUP'],
    },
    lifecycle: {
      tag: 'STAGE 04 / LIFECYCLE',
      title: 'Keep interested buyers from slipping away',
      desc: 'Getting the click is half the job. We tighten booking flows, email/WhatsApp follow-ups, and retention sequences so pipeline converts.',
      nodes: [
        ['1. Instant Triage', 'FAST RESPONSE', false],
        ['2. Automated Follow-Up', 'EMAIL & WHATSAPP', true],
        ['3. Retention Loop', 'REPEAT REVENUE', false],
      ],
      pills: ['BOOKING FLOWS', 'EMAIL SEQUENCES', 'CRM HANDOFF'],
    },
  };

  if (stageTabs.length && bpTag && bpTitle && bpDesc && bpDiagram && bpDeliverables) {
    stageTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const data = stageData[tab.dataset.stage];
        if (!data) return;

        stageTabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        bpTag.textContent = data.tag;
        bpTitle.textContent = data.title;
        bpDesc.textContent = data.desc;
        bpDiagram.innerHTML = data.nodes
          .map(
            ([label, tag, hl]) =>
              `<div class="bp-node${hl ? ' highlight' : ''}"><span>${label}</span><span class="mono">${tag}</span></div>`
          )
          .join('');
        bpDeliverables.innerHTML = data.pills.map((p) => `<span class="bp-pill">${p}</span>`).join('');
      });
    });
  }

  // 7. Spotlight hover effect on cards
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 8. Scroll reveal choreography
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
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 9. Contact form: honest mailto draft + clipboard copy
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

  // 10. Filterable grids (Resources & Blog)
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

  // 11. Interactive Break-even ROAS & CPA Calculator (Resources)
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

  // 12. Playbook & Essay Reader Modal + Deep-link hash support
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

  // 13. Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

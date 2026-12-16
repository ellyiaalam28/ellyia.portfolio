/* ==========================================================================
   Ellyia Alam Portfolio — Interactive Scripts & Animations
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Preloader Dismissal
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const dismissPreloader = () => {
    if (!preloader) return;
    preloader.classList.add('is-done');
  };

  window.addEventListener('load', () => {
    setTimeout(dismissPreloader, prefersReducedMotion ? 0 : 750);
  });
  // Safety fallback in case external fonts take longer
  setTimeout(dismissPreloader, 1800);

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Scroll Progress, Header State & Active Nav Highlighting
     ------------------------------------------------------------------------ */
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${pct.toFixed(2)}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 28);
    }

    let currentId = '';
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 160 && rect.bottom >= 160) {
        currentId = `#${sec.id}`;
        break;
      }
    }

    for (const link of navLinks) {
      link.classList.toggle('active', link.getAttribute('href') === currentId);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (navToggle && mobileDrawer) {
    const toggleDrawer = (forceClose = false) => {
      const isOpen = forceClose ? false : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    };

    navToggle.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(true));
    });
  }

  /* ------------------------------------------------------------------------
     Subtle Cursor Glow (Desktop)
     ------------------------------------------------------------------------ */
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && !prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        cursorGlow.style.opacity = '1';
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  /* ------------------------------------------------------------------------
     Hero Role Ticker (Typewriter)
     ------------------------------------------------------------------------ */
  const tickerEl = document.getElementById('roleTicker');
  const roles = [
    'Modern C++ Systems Architect',
    'BS AI Undergraduate @ NUST',
    'Low-Latency Inference Engineer',
    'Algorithms & Memory Specialist',
  ];

  if (tickerEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    const stepTicker = () => {
      const current = roles[roleIdx];

      if (deleting) {
        charIdx -= 1;
        tickerEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(stepTicker, 320);
          return;
        }
        setTimeout(stepTicker, 32);
      } else {
        charIdx += 1;
        tickerEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(stepTicker, 2200);
          return;
        }
        setTimeout(stepTicker, 52);
      }
    };

    setTimeout(stepTicker, 2200);
  }

  /* ------------------------------------------------------------------------
     Hero Code Workbench Tabs
     ------------------------------------------------------------------------ */
  const wbTabs = Array.from(document.querySelectorAll('.wb-tab'));
  const wbPanels = Array.from(document.querySelectorAll('.code-panel'));

  wbTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      wbTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      wbPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === `panel-${target}`);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Scroll Reveal & Animated Skill Bars
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const animateSkillBar = (el) => {
    if (!el.classList.contains('skill-card')) return;
    const bar = el.querySelector('.skill-bar span');
    const level = el.dataset.level || '85';
    if (bar) {
      requestAnimationFrame(() => {
        bar.style.width = `${level}%`;
      });
    }
  };

  if (prefersReducedMotion) {
    revealElements.forEach((el) => {
      el.classList.add('is-visible');
      animateSkillBar(el);
    });
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
            animateSkillBar(entry.target);
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Filterable Expertise & Projects
     ------------------------------------------------------------------------ */
  const setupFilterGroup = (btnSelector, cardSelector, dataAttr, onReveal) => {
    const buttons = Array.from(document.querySelectorAll(btnSelector));
    const cards = Array.from(document.querySelectorAll(cardSelector));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset[dataAttr];
        buttons.forEach((b) => b.classList.toggle('active', b === btn));

        cards.forEach((card) => {
          const cats = (card.dataset[dataAttr === 'skillFilter' ? 'skillCat' : 'projectCat'] || '').split(' ');
          const match = filter === 'all' || cats.includes(filter);
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('is-visible');
            if (onReveal) onReveal(card);
          }
        });
      });
    });
  };

  setupFilterGroup('[data-skill-filter]', '.skill-card', 'skillFilter', animateSkillBar);
  setupFilterGroup('[data-project-filter]', '.project-card', 'projectFilter');

  /* ------------------------------------------------------------------------
     3D Tilt & Spotlight Effect on Project Cards
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -6;
        const ry = ((x / rect.width) - 0.5) * 6;

        card.style.setProperty('--mx', `${((x / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${((y / rect.height) * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     Project Architecture Modal
     ------------------------------------------------------------------------ */
  const projectDetails = {
    'karez-26': {
      tag: 'C++ · NUST Balochistan Campus (NBC) · GitHub Repo',
      title: 'KAREZ-26 · Water for the Quetta Valley',
      summary:
        'A 1,400+ line C++ simulation and command-line control room engine authored by Ellyia Alam (CMS ID 593254) for Introduction to Computer Programming at NUST Balochistan Campus, Quetta.',
      highlights: [
        'Zero external string dependencies: custom myLen, myCmp, myCopy, myUpper, splitWords, and myToNum parsers.',
        'Deterministic LCG PRNG paired with modulo 1,000,000,007 rolling verification signatures across Parts 0–6.',
        'Three water-sharing policies (priority order, proportional largest-remainder shareProp, and hospital-first Policy C) plus emergency tanker routing.',
        '2D valley terrain map analysis, reservoir pipe network traversal, and a 15-command interactive CLI (ID, SHARE, TANKER, MAP, PIPES, REPORT, FIND, ALL).',
      ],
      tags: ['C++', 'Custom C-Strings', 'Algorithms', '2D Grid & Pipe Graph', '15-Command CLI'],
      metric: 'Repository: github.com/ellyiaalam28/KAREEZ · 7 integrated simulation modules.',
      code: `// KAREZ-26 Command Dispatcher (github.com/ellyiaalam28/KAREEZ)\nswitch (cmd) {\n  case 3: part2(id, sg, 1); break; // Water sharing policies A, B & C\n  case 5: part4(id, sg, 1); break; // Quetta valley 2D terrain map\n  case 6: part5(id, sg, 1); break; // Reservoir pipe network planner\n  case 11: runAll(id, 1); break;   // Execute Parts 0..6 + FINAL signature\n}`,
      repoUrl: 'https://github.com/ellyiaalam28/KAREEZ',
    },
    'aegis-tensor': {
      tag: 'C++20 · Numerical Computing & Autograd',
      title: 'AegisTensor Engine',
      summary:
        'A clean, dependency-free C++20 tensor and automatic differentiation engine built to explore how deep learning frameworks achieve cache locality and zero-copy stride arithmetic.',
      highlights: [
        '64-byte aligned arena memory pool preventing per-op heap allocations during training loops.',
        'Cache-blocked matrix multiplication (GEMM) tuned with AVX2 intrinsics and loop unrolling.',
        'Dynamic reverse-mode computational graph with topological backward pass.',
        'Verified numerical gradients against finite-difference checks using GoogleTest.',
      ],
      tags: ['C++20', 'Concepts & Spans', 'AVX2 SIMD', 'Autograd', 'CMake'],
      metric: 'Benchmark: 4.8x throughput gain over naive triple-loop matmul on dense layers.',
      code: `auto loss = mse_loss(model.forward(batch_x), batch_y);\nloss.backward(); // Reverse-mode DAG traversal\noptimizer.step(model.parameters(), 1e-3f);`,
    },
    'vision-edge': {
      tag: 'ONNX Runtime · OpenCV C++',
      title: 'VisionEdge Runtime',
      summary:
        'A low-latency computer vision inference pipeline translating trained PyTorch models into an asynchronous C++ runtime for live frame streams.',
      highlights: [
        'Decoupled capture, preprocessing, inference, and overlay stages using lock-free ring buffers.',
        'Fused BGR-to-RGB normalization directly into preallocated input tensor buffers.',
        'Configurable FP32 / INT8 ONNX Runtime execution provider abstraction.',
        'Deterministic frame pacing built to sustain smooth real-time throughput.',
      ],
      tags: ['C++17', 'ONNX Runtime', 'OpenCV', 'PyTorch Export', 'Multithreading'],
      metric: 'Throughput: < 6ms end-to-end frame inference latency on CPU pipeline.',
      code: `RingBuffer<FramePacket, 16> frames;\nInferenceSession session("detector_fp16.onnx", SessionOpts::LowLatency);\nsession.dispatch_async(frames.pop_latest());`,
    },
    'chronos-pool': {
      tag: 'C++20 Concurrency · Systems Architecture',
      title: 'Chronos Work-Stealing Scheduler',
      summary:
        'A high-throughput task scheduler designed for parallel AI preprocessing, graph traversal, and simulation workloads with minimal thread contention.',
      highlights: [
        'Per-worker Chase-Lev style lock-free work-stealing deque using acquire/release atomics.',
        'Cache-line padding (alignas(64)) across atomic indices to eliminate false sharing.',
        'Thread-local monotonic scratch allocators reset automatically at task boundaries.',
        'Validated under Clang ThreadSanitizer and AddressSanitizer with zero warnings.',
      ],
      tags: ['C++20', 'std::jthread', 'Atomics', 'Lock-Free', 'TSan / ASan'],
      metric: 'Reliability: 100% ThreadSanitizer clean across stress-test task graphs.',
      code: `chronos::ThreadPool pool(std::thread::hardware_concurrency());\nauto handle = pool.parallel_for(0, batch_size, [&](std::size_t i) {\n  process_embedding(samples[i]);\n});\nhandle.wait();`,
    },
    'nust-ai-suite': {
      tag: 'NUST BS AI · Algorithms & Hybrid C++',
      title: 'Neural & Heuristic Search Suite',
      summary:
        'An academic and applied research toolkit pairing Python neural experimentation with C++ heuristic search engines bound via pybind11.',
      highlights: [
        'Monte Carlo Tree Search (MCTS) and A* state-space solvers implemented in Modern C++.',
        'Zero-copy NumPy buffer protocol integration through pybind11 for rapid policy evaluation.',
        'Attention-head entropy visualization and ablation scripts for Transformer studies.',
        'Structured experiment logging for reproducible coursework and research benchmarks.',
      ],
      tags: ['PyTorch', 'pybind11', 'C++20', 'MCTS / A*', 'NumPy'],
      metric: 'Speedup: 35x faster state rollouts compared to pure-Python search loops.',
      code: `// Exposed seamlessly to Python via pybind11\nPYBIND11_MODULE(search_core, m) {\n  py::class_<MCTSPlanner>(m, "MCTSPlanner")\n      .def("search", &MCTSPlanner::search_best_action);\n}`,
    },
  };

  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalTag = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTags = document.getElementById('modalTags');
  const modalMetric = document.getElementById('modalMetric');
  const modalCode = document.getElementById('modalCode');
  const modalActions = document.getElementById('modalActions');

  const openModal = (id) => {
    const item = projectDetails[id];
    if (!item || !modal) return;

    modalTag.textContent = item.tag;
    modalTitle.textContent = item.title;
    modalSummary.textContent = item.summary;
    modalHighlights.innerHTML = item.highlights.map((h) => `<li>${h}</li>`).join('');
    modalTags.innerHTML = item.tags.map((t) => `<span>${t}</span>`).join('');
    modalMetric.textContent = item.metric;
    modalCode.textContent = item.code;

    if (modalActions) {
      modalActions.innerHTML = item.repoUrl
        ? `<a href="${item.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">Open GitHub Repository ↗</a>`
        : '';
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.openModal));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ------------------------------------------------------------------------
     Toast Notification & Copy Email
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer;

  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  const copyBtn = document.getElementById('copyEmailBtn');
  const emailValue = document.getElementById('emailValue');

  if (copyBtn && emailValue) {
    copyBtn.addEventListener('click', async () => {
      const email = emailValue.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & Feedback
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const topic = document.getElementById('senderTopic').value;
      const message = document.getElementById('senderMessage').value.trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || message.length < 10) {
        formFeedback.classList.add('error');
        formFeedback.textContent =
          'Please enter your name, a valid email address, and a message of at least 10 characters.';
        return;
      }

      formFeedback.classList.remove('error');
      formFeedback.textContent = `Thank you, ${name}. Your "${topic}" inquiry is ready — connect your preferred form endpoint or email directly.`;
      showToast('Message prepared successfully');
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Neural Constellation Canvas (Blue · Brown · Gold)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('neuralCanvas');
  if (canvas && canvas.getContext && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const pointer = { x: -9999, y: -9999 };

    const palette = [
      'rgba(223, 183, 85, 0.78)', // Gold
      'rgba(111, 163, 214, 0.65)', // Sapphire Blue
      'rgba(157, 111, 78, 0.65)', // Warm Bronze-Brown
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(68, Math.max(28, Math.floor((width * height) / 23000)));
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 2 + 1.2,
        color: palette[i % palette.length],
      }));
    };

    window.addEventListener('resize', resize);
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        }
      },
      { passive: true }
    );

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Gentle cursor attraction
        const dxp = pointer.x - p.x;
        const dyp = pointer.y - p.y;
        const distPointer = Math.hypot(dxp, dyp);
        if (distPointer < 170 && distPointer > 1) {
          p.x += (dxp / distPointer) * 0.35;
          p.y += (dyp / distPointer) * 0.35;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * 0.22;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(223, 183, 85, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    };

    resize();
    draw();
  }
})();

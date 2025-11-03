document.addEventListener("DOMContentLoaded", () => {
  // --- STATE & SELECTORS ---
  let currentSectionId = 'hero';
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a, .brand, .hero-cta a');
  const pages = document.querySelectorAll('.page');
  const themeSwitcherBtn = document.getElementById('themeSwitcherBtn');
  const themeMenu = document.getElementById('themeMenu');
  const themeOptions = document.querySelectorAll('.theme-option');

  // --- THEME MANAGEMENT ---
  const THEMES = [
    'theme-catppuccin-latte', 
    'theme-catppuccin-mocha', 
    'theme-dracula', 
    'theme-gruvbox-dark',
    'theme-rose-pine',
    'theme-solarized-light', 
    'theme-tokyo-night',
    'theme-nord'
  ];

  function applyTheme(themeName) {
    // Remove any existing theme classes
    THEMES.forEach(t => document.documentElement.classList.remove(t));
    
    // Add the new theme class
    const themeClass = `theme-${themeName}`;
    if (THEMES.includes(themeClass)) {
        document.documentElement.classList.add(themeClass);
    } else {
        // Fallback to default if theme name is invalid
        document.documentElement.classList.add('theme-catppuccin-latte');
    }
    
    // Save the preference
    localStorage.setItem("site-theme", themeName);
  }

  // --- NAVIGATION ---
  function updateActiveLink(targetId) {
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.classList.toggle('active', link.hash === `#${targetId}`);
    });
  }

  function showPage(targetId) {
    const targetPage = document.getElementById(targetId);
    if (!targetPage) return;

    targetPage.classList.remove('hidden', 'is-exiting');
    targetPage.classList.add('is-entering');

    targetPage.querySelectorAll('.reveal').forEach((el, index) => {
        setTimeout(() => el.classList.add('visible'), 50 + index * 50);
    });

    currentSectionId = targetId;
    updateActiveLink(targetId);
    
    targetPage.addEventListener('animationend', () => {
      targetPage.classList.remove('is-entering');
    }, { once: true });
  }

  function navigateTo(targetId) {
    if (targetId === currentSectionId) return;
    
    const currentPage = document.getElementById(currentSectionId);

    if (currentPage) {
      currentPage.querySelectorAll('.reveal').forEach(el => el.classList.remove('visible'));
      currentPage.classList.add('is-exiting');
      currentPage.addEventListener('animationend', () => {
        currentPage.classList.add('hidden');
        showPage(targetId);
      }, { once: true });
    } else {
      showPage(targetId);
    }
  }

  function handleNavClick(e) {
    const anchor = e.currentTarget;
    const targetId = anchor.hash.substring(1);

    if (document.getElementById(targetId)) {
        e.preventDefault();
        navigateTo(targetId);
        mobileNav.classList.remove('open');
    }
  }
  
  // --- DRAGON TAIL EFFECT ---
  function setupDragonTail() {
    const canvas = document.getElementById("dragonTail");
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let DPR = window.devicePixelRatio || 1;
    let points = [];
    const maxPoints = 30;
    const smoothing = 0.2;
    let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    const resizeCanvas = () => {
        DPR = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * DPR;
        canvas.height = window.innerHeight * DPR;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        ctx.scale(DPR, DPR);
    };

    const lerp = (a, b, t) => a + (b - a) * t;
    const getTailColor = () => getComputedStyle(document.documentElement).getPropertyValue('--tail-color').trim();

    const tick = () => {
        if (points.length === 0) {
            points.push({ ...pointer });
        } else {
            const head = points[0];
            head.x = lerp(head.x, pointer.x, smoothing);
            head.y = lerp(head.y, pointer.y, smoothing);
            points.unshift({ ...head });
        }

        while (points.length > maxPoints) points.pop();

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (points.length > 1) {
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            for (let i = 0; i < points.length - 1; i++) {
                const p0 = points[i];
                const p1 = points[i + 1];
                const t = i / (points.length - 1);
                const width = lerp(12, 1.5, t);
                const alpha = lerp(1, 0.1, t);
                const mx = (p0.x + p1.x) / 2;
                const my = (p0.y + p1.y) / 2;

                ctx.beginPath();
                ctx.moveTo(p0.x, p0.y);
                ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
                ctx.strokeStyle = getTailColor();
                ctx.globalAlpha = alpha;
                ctx.lineWidth = width;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
        requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener('mousemove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    resizeCanvas();
    tick();
  }

  // --- INITIALIZATION ---
  function init() {
    // Set initial theme
    const savedTheme = localStorage.getItem("site-theme") || 'catppuccin-latte';
    applyTheme(savedTheme);

    // Add event listeners
    menuBtn.addEventListener("click", () => mobileNav.classList.toggle('open'));
    navLinks.forEach(link => link.addEventListener('click', handleNavClick));
    
    // Theme Switcher Logic
    themeSwitcherBtn.addEventListener('click', () => {
        themeMenu.classList.toggle('open');
    });

    themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            const themeName = option.dataset.theme;
            applyTheme(themeName);
            themeMenu.classList.remove('open');
        });
    });

    // Close theme menu if clicked outside
    document.addEventListener('click', (e) => {
        if (!themeSwitcherBtn.contains(e.target) && !themeMenu.contains(e.target)) {
            themeMenu.classList.remove('open');
        }
    });

    // Show initial page
    pages.forEach(p => p.id !== currentSectionId && p.classList.add('hidden'));
    showPage(currentSectionId);

    // Start canvas animation
    setupDragonTail();
  }

  init();
});
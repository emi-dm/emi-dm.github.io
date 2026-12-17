// Personal site — theme, i18n, motion-aware UI
function initializeApp() {
    if (window.__personalAppInitialized) {
        return;
    }
    window.__personalAppInitialized = true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const htmlElement = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme =
        localStorage.getItem('theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        if (themeToggle) {
            const nextTheme = theme === 'dark' ? 'light' : 'dark';
            themeToggle.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
            themeToggle.setAttribute('title', `Switch to ${nextTheme} theme`);
            const icon = themeToggle.querySelector('.theme-icon');
            if (icon) icon.textContent = theme === 'dark' ? '☀' : '◐';
        }
    }

    setTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            setTheme(currentTheme === 'dark' ? 'light' : 'dark');
        });
    }

    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    function setNavOpen(open) {
        if (!navToggle || !navMenu) return;
        navToggle.classList.toggle('active', open);
        navMenu.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            setNavOpen(!navMenu.classList.contains('active'));
        });

        document.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', () => setNavOpen(false));
        });
    }

    function normalizePathname() {
        let p = (window.location.pathname.replace(/\/$/, '') || '/').toLowerCase();
        if (p.endsWith('/index.html')) p = '/';
        return p;
    }

    const pathNorm = normalizePathname();
    const isHomePage = pathNorm === '/';

    const sectionNavIds = ['about', 'timeline', 'research', 'projects', 'repositories', 'publications'];

    function headerOffsetPx() {
        const raw = getComputedStyle(document.documentElement).getPropertyValue('--site-header-offset').trim();
        const remMatch = raw.match(/^([\d.]+)rem$/i);
        if (remMatch) {
            const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            return parseFloat(remMatch[1]) * rootFont;
        }
        const pxMatch = raw.match(/^([\d.]+)px$/i);
        if (pxMatch) return parseFloat(pxMatch[1]);
        return 72;
    }

    function syncSectionNavHighlight() {
        if (!isHomePage) return;
        const navMenu = document.getElementById('nav-menu');
        const navHashLinks = navMenu
            ? navMenu.querySelectorAll('.nav-link[href^="#"]')
            : document.querySelectorAll('.nav-link[href^="#"]');
        const headerH = headerOffsetPx();
        const vh = window.innerHeight;
        const activationLine = headerH + Math.min(180, Math.max(56, Math.round(vh * 0.22)));
        const y = activationLine;
        const docEl = document.documentElement;
        const scrollBottom = window.scrollY + vh;
        const docBottom = docEl.scrollHeight;
        const atDocEnd = docBottom > vh + 48 && scrollBottom >= docBottom - 8;

        const tops = sectionNavIds.map((sid) => {
            const el = document.getElementById(sid);
            return el ? el.getBoundingClientRect().top : null;
        });

        let activeId = null;
        if (atDocEnd) {
            activeId = sectionNavIds[sectionNavIds.length - 1];
        } else {
            for (let i = 0; i < sectionNavIds.length; i++) {
                if (tops[i] === null) continue;
                const top = tops[i];
                const nextTop =
                    i + 1 < tops.length && tops[i + 1] !== null
                        ? tops[i + 1]
                        : Number.POSITIVE_INFINITY;
                if (top <= y && y < nextTop) {
                    activeId = sectionNavIds[i];
                    break;
                }
            }
            const pubsTop = tops[sectionNavIds.length - 1];
            if (activeId === 'repositories' && typeof pubsTop === 'number' && pubsTop <= y + 24) {
                activeId = 'publications';
            }
        }

        navHashLinks.forEach((link) => {
            const href = link.getAttribute('href');
            if (!href || !href.startsWith('#')) return;
            const id = decodeURIComponent(href.slice(1).split('&')[0]);
            if (!id) return;
            if (id === activeId) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    const headerEl = document.querySelector('.site-header');
    if (headerEl) {
        let scrollTicking = false;
        const onScrollFrame = () => {
            headerEl.classList.toggle('is-scrolled', window.scrollY > 10);
            syncSectionNavHighlight();
            scrollTicking = false;
        };
        window.addEventListener(
            'scroll',
            () => {
                if (!scrollTicking) {
                    requestAnimationFrame(onScrollFrame);
                    scrollTicking = true;
                }
            },
            { passive: true },
        );
        onScrollFrame();
    } else {
        syncSectionNavHighlight();
    }

    if (isHomePage) {
        window.addEventListener('hashchange', syncSectionNavHighlight);
        window.addEventListener('load', syncSectionNavHighlight, { once: true });
        window.addEventListener(
            'resize',
            () => {
                requestAnimationFrame(syncSectionNavHighlight);
            },
            { passive: true },
        );
    }

    document.querySelectorAll('.nav-link[href]').forEach((link) => {
        let pathHref = (link.getAttribute('href') || '').split('#')[0];
        pathHref = pathHref.replace(/\/$/, '') || '/';
        if (pathHref === '/blog' && (pathNorm === '/blog' || pathNorm.startsWith('/blog/'))) {
            link.setAttribute('aria-current', 'page');
        }
    });

    const linkIntia = 'https://intia.unex.es/';
    const linkI3 = 'https://i3lab.unex.es/';

    const translations = {
        en: {
            nav: {
                about: 'About',
                timeline: 'Journey',
                interests: 'Research',
                projects: 'Projects',
                publications: 'Publications',
                repositories: 'Repositories',
                blog: 'Blog',
                onThisPage: 'On this page',
            },
            hero: {
                label: 'PhD Student at INTIA',
                tagline:
                    'Coaxing LLMs into surfacing what they already know about security (with CWE) — and putting coding agents through their paces.',
                affiliation: `PhD Student at <a href="${linkIntia}" target="_blank" rel="noreferrer" class="meta-link">INTIA</a>, University of Extremadura`,
                affiliationShort: `<a href="${linkIntia}" target="_blank" rel="noreferrer" class="meta-link">INTIA</a> · University of Extremadura`,
                publications: 'View Publications',
                specialized: 'Specialized in',
                metaRole: 'Role',
                metaAffiliation: 'Affiliation',
                metaFocus: 'Current focus',
                metaProfiles: 'Profiles',
                typing: [
                    'Latent knowledge of LLMs & CWEs',
                    'Agent & SLM benchmarking',
                    'Specification-Driven Development',
                ],
                contactQuestion: 'Researching with AI?',
                contactAction: "Let's talk",
            },
            about: {
                title: 'About',
                p1:
                    `I'm a PhD student at <a href="${linkIntia}" target="_blank" rel="noreferrer" class="text-link">INTIA</a> (University of Extremadura), spending my days asking language models an awkward question: if they've already read half the internet, why do they still ship security bugs?`,
                p2:
                    'My main research line is <strong>exploiting the latent knowledge of LLMs alongside security taxonomies like CWE</strong>. Instead of lecturing models with giant rulebooks, I study which level of abstraction actually unlocks what they already know about weaknesses—backed by <strong>Specification-Driven Development (SDD)</strong> so we can verify the code instead of taking their word for it.',
                p3:
                    "When I'm not wrangling CWE trees or prompts, I build open-source tools for <strong>benchmarking coding agents and small language models (SLMs)</strong> like <code>slm-bench</code>, <code>gbench TUI</code>, and <code>cwe-explorer</code>. Think of it as building terminal gyms to see if agents actually code well—or just sound very confident about it.",
                skills: 'Expertise',
                stack: 'Languages & tools',
            },
            focus: {
                title: 'Focus areas',
                f1: 'Exploiting latent knowledge of LLMs & CWEs',
                f2: 'Agent & LLM benchmarking',
                f3: 'Specification-driven development (SDD)',
                f4: 'LLM-generated code quality & security',
            },
            education: {
                title: 'Education',
                master: 'M.Sc. in Artificial Intelligence',
                data: 'Advanced University Course in Data Analyst',
                bachelor: 'B.Sc. in Software Engineering',
                university: 'University of Extremadura',
            },
            interests: { title: 'Research' },
            projects: {
                title: 'Projects',
                music:
                    'Innovative project exploring generative AI in the context of music composition and analysis.',
                spec: 'Research on specification-driven validation for AI-generated software artifacts.',
            },
            repositories: {
                title: 'Open Source & Tools',
                subtitle: 'Libraries, benchmarking suites, and MCP servers built for AI & software engineering research.',
                cwe: 'Zero-dependency Python library & CLI to navigate the MITRE CWE hierarchy (View 1000) via terminal trees, ancestor/descendant queries, and interactive web graphs.',
                slmbench: 'Benchmarking suite with TUI and CLI for evaluating Small Language Models (1B–14B) on coding, tool calling, long context, and agentic tasks via lighteval.',
                gbench: "Fork of Google DeepMind's gbench benchmark harness adding an interactive Terminal User Interface to configure, launch, and monitor LLM evaluations.",
                deepmindFork: 'DeepMind Fork',
                copy: 'Copy',
                copied: 'Copied',
                pubmed: 'MCP server for PubMed search and literature retrieval.',
            },
            arena: {
                sectionTitle: 'Arcade Lab',
                sectionSubtitle: 'Switch between Agent Invaders (squash CWE bugs) and Retro Spec Tetris (unlock hidden Easter eggs by score).',
                title: 'Agent Invaders',
                score: 'Score',
                best: 'Best',
                wave: 'Wave',
                integrity: 'Shields',
                fire: 'FIRE',
                instructions: 'Pilot the AI Agent: move with ← → / A D (or drag) and fire SPEC patches with Space / click to squash the bugs.',
                start: 'Start Wave 1',
            },
            tetris: {
                title: 'Retro Spec Tetris',
                lines: 'Lines',
                instructions: 'Stack clean specs! Move ← →, rotate ↑, soft drop ↓, hard drop Space. Hit score milestones to unlock hidden Easter eggs.',
                start: 'Play Tetris',
                legendMove: 'Move',
                legendRotate: 'Rotate',
                legendDrop: 'Drop',
            },
            publications: { title: 'Publications' },
        },
        es: {
            nav: {
                about: 'Sobre mí',
                timeline: 'Trayectoria',
                interests: 'Investigación',
                projects: 'Proyectos',
                publications: 'Publicaciones',
                repositories: 'Repositorios',
                blog: 'Blog',
                onThisPage: 'En esta página',
            },
            hero: {
                label: 'Doctorando en INTIA',
                tagline:
                    'Convenciendo a los LLMs de sacar a relucir lo que ya saben de seguridad (con CWE) — y poniéndolos a prueba en benchmarks de agentes.',
                affiliation: `Doctorando en <a href="${linkIntia}" target="_blank" rel="noreferrer" class="meta-link">INTIA</a>, Universidad de Extremadura`,
                affiliationShort: `<a href="${linkIntia}" target="_blank" rel="noreferrer" class="meta-link">INTIA</a> · Universidad de Extremadura`,
                publications: 'Ver publicaciones',
                specialized: 'Especializado en',
                metaRole: 'Rol',
                metaAffiliation: 'Afiliación',
                metaFocus: 'Foco actual',
                metaProfiles: 'Perfiles',
                typing: [
                    'Conocimiento latente de LLMs y CWEs',
                    'Benchmarking de agentes y SLMs',
                    'Desarrollo dirigido por especificaciones',
                ],
                contactQuestion: '¿Investigas con IA?',
                contactAction: 'Contáctame',
            },
            about: {
                title: 'Sobre mí',
                p1:
                    `Soy doctorando en <a href="${linkIntia}" target="_blank" rel="noreferrer" class="text-link">INTIA</a> (Universidad de Extremadura) y dedico mis días a hacerle preguntas incómodas a los modelos de lenguaje: si ya han leído medio Internet, ¿por qué siguen escribiendo código con bugs de seguridad?`,
                p2:
                    'Mi línea principal de investigación es la <strong>explotación del conocimiento latente de los LLMs junto con taxonomías de seguridad como CWE</strong>. En lugar de darles sermones eternos, estudio qué nivel exacto de abstracción despierta lo que ya saben sobre vulnerabilidades para que generen código más seguro — apoyándome también en el <strong>desarrollo dirigido por especificaciones (SDD)</strong> para que no haya que fiarse de su palabra.',
                p3:
                    'Cuando no estoy peleándome con prompts o árboles CWE, construyo herramientas open source de <strong>benchmarking de agentes y modelos pequeños (SLMs)</strong> como <code>slm-bench</code>, <code>gbench TUI</code> y <code>cwe-explorer</code>. Básicamente, monto gimnasios en terminal para medir si los agentes realmente programan bien… o solo fingen con mucha seguridad.',
                skills: 'Experiencia',
                stack: 'Lenguajes y herramientas',
            },
            focus: {
                title: 'Áreas de foco',
                f1: 'Explotación del conocimiento latente de LLMs y CWEs',
                f2: 'Benchmarking de agentes y modelos de lenguaje',
                f3: 'Desarrollo dirigido por especificaciones (SDD)',
                f4: 'Calidad y seguridad del código generado por LLM',
            },
            education: {
                title: 'Educación',
                master: 'Máster en Inteligencia Artificial',
                data: 'Curso Universitario Superior en Analista de Datos',
                bachelor: 'Grado en Ingeniería de Software',
                university: 'Universidad de Extremadura',
            },
            interests: { title: 'Investigación' },
            projects: {
                title: 'Proyectos',
                music:
                    'Proyecto innovador que explora la IA generativa en composición y análisis musical.',
                spec: 'Investigación sobre validación dirigida por especificaciones para artefactos generados por IA.',
            },
            repositories: {
                title: 'Open Source y Herramientas',
                subtitle: 'Librerías, suites de benchmarking y servidores MCP creados para investigación en IA e ingeniería del software.',
                cwe: 'Librería Python y CLI sin dependencias para explorar la jerarquía MITRE CWE (View 1000) con árboles en terminal, consultas de ancestros/descendientes y grafos web interactivos.',
                slmbench: 'Suite de benchmarking con TUI y CLI para evaluar Small Language Models (1B–14B) en código, tool calling, contexto largo y tareas agénticas con lighteval.',
                gbench: 'Fork del harness de benchmarking gbench de Google DeepMind que añade una interfaz de terminal (TUI) interactiva para configurar, lanzar y monitorizar evaluaciones de LLM.',
                deepmindFork: 'Fork de DeepMind',
                copy: 'Copiar',
                copied: 'Copiado',
                pubmed: 'Servidor MCP para búsqueda en PubMed y recuperación bibliográfica.',
            },
            arena: {
                sectionTitle: 'Arcade Lab',
                sectionSubtitle: 'Cambia entre Agent Invaders (aplasta bugs CWE) y Tetris Retro Spec (desbloquea Easter eggs secretos por puntuación).',
                title: 'Agent Invaders',
                score: 'Puntos',
                best: 'Récord',
                wave: 'Oleada',
                integrity: 'Vidas',
                fire: 'FUEGO',
                instructions: 'Pilota al Agente IA: muévete con ← → / A D (o arrastra) y dispara parches SPEC con Espacio o clic para eliminar los CWEs.',
                start: 'Iniciar Oleada 1',
            },
            tetris: {
                title: 'Tetris Retro Spec',
                lines: 'Líneas',
                instructions: '¡Apila especificaciones! Mueve ← →, gira ↑, baja ↓, caída rápida Espacio. Alcanza hitos de puntos para desbloquear Easter eggs.',
                start: 'Jugar Tetris',
                legendMove: 'Mover',
                legendRotate: 'Girar',
                legendDrop: 'Caída',
            },
            publications: { title: 'Publicaciones' },
        },
    };

    let currentLang = localStorage.getItem('language') || 'en';
    const langToggle = document.getElementById('lang-toggle');

    const typingElement = document.querySelector('.typing-effect');
    let textOptions = [];
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;
    let typeTimeoutId = null;

    function getByPath(obj, path) {
        return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj);
    }

    let postTocObserver = null;

    function buildPostTableOfContents(lang) {
        const articlePage = document.querySelector('article.post-page__inner');
        if (!articlePage) return;

        articlePage.querySelector(':scope > .post-toc')?.remove();
        articlePage.classList.remove('has-toc');
        if (postTocObserver) postTocObserver.disconnect();

        const activeSection = articlePage.querySelector(`[data-lang="${lang}"]:not([hidden])`);
        const headings = activeSection
            ? Array.from(activeSection.querySelectorAll('.post-prose h2, .post-prose h3'))
            : [];
        if (headings.length < 2) return;

        const aside = document.createElement('aside');
        aside.className = 'post-toc';
        aside.setAttribute('aria-label', translations[lang].nav.onThisPage);

        const title = document.createElement('span');
        title.className = 'post-toc__title';
        title.textContent = translations[lang].nav.onThisPage;
        aside.appendChild(title);

        const list = document.createElement('ol');
        headings.forEach((heading, index) => {
            if (!heading.id) {
                const slug = heading.textContent
                    .trim()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '');
                heading.id = `toc-${lang}-${slug || index + 1}`;
            }

            const item = document.createElement('li');
            item.className = `post-toc__item post-toc__item--${heading.tagName.toLowerCase()}`;
            const link = document.createElement('a');
            link.href = `#${heading.id}`;
            link.textContent = heading.textContent.trim();
            item.appendChild(link);
            list.appendChild(item);
        });
        aside.appendChild(list);
        articlePage.insertBefore(aside, activeSection);
        articlePage.classList.add('has-toc');

        if (!articlePage.dataset.tocBound) {
            articlePage.addEventListener('click', (event) => {
                const link = event.target.closest('.post-toc a[href^="#"]');
                if (!link) return;
                const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
                if (!target) return;
                event.preventDefault();
                target.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                });
                history.replaceState(null, '', link.hash);
            });
            articlePage.dataset.tocBound = 'true';
        }

        const tocLinks = Array.from(aside.querySelectorAll('a'));
        postTocObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting);
                if (!visible.length) return;
                const activeId = visible[visible.length - 1].target.id;
                tocLinks.forEach((link) => {
                    link.classList.toggle('active', link.hash === `#${activeId}`);
                });
            },
            { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
        );
        headings.forEach((heading) => postTocObserver.observe(heading));
    }

    function updateLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('language', lang);
        if (langToggle) langToggle.textContent = lang === 'en' ? 'EN' : 'ES';
        htmlElement.setAttribute('lang', lang);

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            const value = getByPath(translations[lang], key);
            if (value) el.textContent = value;
        });

        document.querySelectorAll('[data-i18n-html]').forEach((el) => {
            const key = el.getAttribute('data-i18n-html');
            const value = getByPath(translations[lang], key);
            if (value) el.innerHTML = value;
        });

        document.querySelectorAll('[data-lang]').forEach((el) => {
            const rawLang = (el.getAttribute('data-lang') || '').toLowerCase().trim();
            const supportedLangs = rawLang.split(/\s+/).filter(Boolean);
            const shouldShow = supportedLangs.length === 0 || supportedLangs.includes(lang);
            el.hidden = !shouldShow;
            el.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
        });

        buildPostTableOfContents(lang);

        const pageMeta = document.querySelector('[data-page-title-en][data-page-title-es]');
        if (pageMeta) {
            const pageTitle = lang === 'en' ? pageMeta.dataset.pageTitleEn : pageMeta.dataset.pageTitleEs;
            const pageDescription =
                lang === 'en' ? pageMeta.dataset.pageDescriptionEn : pageMeta.dataset.pageDescriptionEs;
            if (pageTitle) {
                document.title = pageTitle;
            }
            if (pageDescription) {
                const metaDescription = document.querySelector('meta[name="description"]');
                if (metaDescription) {
                    metaDescription.setAttribute('content', pageDescription);
                }
            }
        }

        textOptions = translations[lang].hero.typing;
        textIndex = 0;
        charIndex = 0;
        isDeleting = false;
        if (typingElement) typingElement.textContent = '';
        syncSectionNavHighlight();
    }

    if (langToggle) {
        langToggle.addEventListener('click', () => {
            updateLanguage(currentLang === 'en' ? 'es' : 'en');
            if (!prefersReducedMotion) {
                if (typeTimeoutId) clearTimeout(typeTimeoutId);
                type();
            } else if (typingElement && textOptions.length) {
                typingElement.textContent = textOptions[0];
            }
        });
    }

    updateLanguage(currentLang);

    function type() {
        if (!typingElement || !textOptions.length || prefersReducedMotion) {
            if (typingElement && textOptions.length && prefersReducedMotion) {
                typingElement.textContent = textOptions[0];
            }
            return;
        }

        const currentText = textOptions[textIndex];

        if (isDeleting) {
            typingElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 50;
        } else {
            typingElement.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 75;
        }

        if (!isDeleting && charIndex === currentText.length) {
            isDeleting = true;
            typeSpeed = 2400;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % textOptions.length;
            typeSpeed = 500;
        }

        typeTimeoutId = setTimeout(type, typeSpeed);
    }

    if (!prefersReducedMotion) {
        type();
    } else if (typingElement && textOptions.length) {
        typingElement.textContent = textOptions[0];
    }

    // Scroll-driven Tools Showcase Animation
    const toolsSection = document.getElementById('repositories');
    const toolCards = Array.from(document.querySelectorAll('[data-tool-card]'));
    const toolsProgressFill = document.getElementById('tools-progress-fill');

    if (toolsSection && toolCards.length) {
        if (prefersReducedMotion) {
            toolCards.forEach((card) => {
                card.style.setProperty('--p', '1');
                card.classList.add('is-revealed');
            });
            if (toolsProgressFill) toolsProgressFill.style.setProperty('--tools-progress', '1');
        } else {
            let toolsTicking = false;

            const updateToolsOnScroll = () => {
                toolsTicking = false;
                const vh = window.innerHeight || 800;
                const secRect = toolsSection.getBoundingClientRect();

                // Section progress bar (0 when section enters bottom, 1 when comfortably in view)
                if (toolsProgressFill) {
                    const secStart = vh * 0.92;
                    const secEnd = vh * 0.28;
                    const secProg = Math.min(1, Math.max(0, (secStart - secRect.top) / (secStart - secEnd)));
                    toolsProgressFill.style.setProperty('--tools-progress', secProg.toFixed(4));
                }

                // Per-card scroll-scrubbed 3D unfold with horizontal stagger
                toolCards.forEach((card, index) => {
                    const rect = card.getBoundingClientRect();
                    const staggerPx = (index % 2) * 56;
                    const startY = vh * 0.96 - staggerPx * 0.35;
                    const endY = vh * 0.56 - staggerPx * 0.35;
                    const raw = (startY - rect.top) / Math.max(120, startY - endY);
                    const clamped = Math.min(1, Math.max(0, raw));
                    // Smooth cubic ease-out for organic settling
                    const eased = 1 - Math.pow(1 - clamped, 3);
                    card.style.setProperty('--p', eased.toFixed(4));
                    if (clamped >= 0.94 && !card.classList.contains('is-revealed')) {
                        card.classList.add('is-revealed');
                    }
                });
            };

            const onToolsScroll = () => {
                if (!toolsTicking) {
                    toolsTicking = true;
                    requestAnimationFrame(updateToolsOnScroll);
                }
            };

            window.addEventListener('scroll', onToolsScroll, { passive: true });
            window.addEventListener('resize', onToolsScroll, { passive: true });
            updateToolsOnScroll();
        }

        // Subtle cursor-tracking spotlight on each tool card
        toolCards.forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                card.style.setProperty('--my', `${event.clientY - rect.top}px`);
            });
        });
    }

    // Arcade game switcher (single visible game at a time)
    const arcadeTabs = document.querySelectorAll('[data-arcade-tab]');
    const arcadePanels = document.querySelectorAll('[data-arcade-panel]');
    if (arcadeTabs.length && arcadePanels.length) {
        arcadeTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const target = tab.getAttribute('data-arcade-tab');
                arcadeTabs.forEach((t) => {
                    const active = t === tab;
                    t.classList.toggle('is-active', active);
                    t.setAttribute('aria-selected', String(active));
                });
                arcadePanels.forEach((panel) => {
                    panel.hidden = panel.getAttribute('data-arcade-panel') !== target;
                });
                requestAnimationFrame(() => {
                    window.dispatchEvent(new CustomEvent('arcade:focus', { detail: target }));
                });
            });
        });
    }

    document.querySelectorAll('.repo-copy-btn[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async (event) => {
            event.preventDefault();
            event.stopPropagation();
            const text = btn.getAttribute('data-copy');
            if (!text) return;
            try {
                await navigator.clipboard.writeText(text);
                const copiedLabel = translations[currentLang]?.repositories?.copied || 'Copied';
                const copyLabel = translations[currentLang]?.repositories?.copy || 'Copy';
                btn.textContent = copiedLabel;
                setTimeout(() => {
                    btn.textContent = copyLabel;
                }, 1600);
            } catch (_) {
                // Clipboard unavailable in insecure context
            }
        });
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            if (this.closest('.post-toc')) return;
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start',
            });
            setNavOpen(false);
        });
    });
}

window.initializePersonalApp = initializeApp;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
} else {
    initializeApp();
}

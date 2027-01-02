// Personal site — theme, i18n, motion-aware UI
function initializeApp() {
    if (window.__personalAppInitialized) {
        return;
    }
    window.__personalAppInitialized = true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const htmlElement = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    let currentLang = readSetting('language') || 'en';

    function readSetting(key) {
        try {
            return localStorage.getItem(key);
        } catch (_) {
            return null;
        }
    }

    function saveSetting(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (_) {
            // Storage is blocked: the setting lasts until the page is closed
        }
    }

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        if (!themeToggle) return;
        const labels = translations[currentLang].a11y;
        const label = theme === 'dark' ? labels.toLight : labels.toDark;
        themeToggle.setAttribute('aria-label', label);
        themeToggle.setAttribute('title', label);
    }

    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    function isNavOpen() {
        return Boolean(navMenu && navMenu.classList.contains('active'));
    }

    function setNavOpen(open) {
        if (!navToggle || !navMenu) return;
        navMenu.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', String(open));
    }

    if (navToggle && navMenu) {
        const header = navToggle.closest('.site-header');

        navToggle.addEventListener('click', () => setNavOpen(!isNavOpen()));

        navMenu.addEventListener('click', (event) => {
            if (event.target.closest('.nav-link')) setNavOpen(false);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || !isNavOpen()) return;
            setNavOpen(false);
            navToggle.focus();
        });

        // Close when focus or a click leaves the header, so the menu never covers the page
        header.addEventListener('focusout', (event) => {
            if (event.relatedTarget && !header.contains(event.relatedTarget)) setNavOpen(false);
        });

        document.addEventListener('pointerdown', (event) => {
            if (!header.contains(event.target)) setNavOpen(false);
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
        if (pathHref !== '/' && (pathNorm === pathHref || pathNorm.startsWith(`${pathHref}/`))) {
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
                arcade: 'Arcade',
                onThisPage: 'On this page',
                tagline: 'AI and software research',
            },
            a11y: {
                skip: 'Skip to main content',
                menu: 'Menu',
                mainNav: 'Main',
                toDark: 'Switch to dark theme',
                toLight: 'Switch to light theme',
                codeSample: 'Code sample',
                table: 'Table',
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
                focus: 'Latent knowledge of LLMs & CWEs',
                portrait: 'Illustrated portrait of Emilio Delgado',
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
                    "When I'm not wrangling CWE trees or prompts, I build open-source tools for <strong>benchmarking coding agents and small language models (SLMs)</strong> like <code>slm-bench</code>, <code>gbench</code>, and <code>cwe-explorer</code>. Think of it as building terminal gyms to see if agents actually code well—or just sound very confident about it.",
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
                gbench: "Contributor to Google DeepMind's gbench benchmark harness (merged PR #230: gbench-tui / gbt), adding an optional Textual terminal UI to configure, launch, and compare canonical LLM evaluations.",
                deepmindFork: 'Google DeepMind · Contributor',
                copy: 'Copy',
                copied: 'Copied',
                pubmed: 'MCP server for PubMed search and literature retrieval.',
            },
            mascot: { label: 'Mini Emi: ask for another reading suggestion', talk: 'Mini Emi: talk to him' },
            arena: {
                title: 'Agent Invaders',
                score: 'Score',
                best: 'Best',
                wave: 'Wave',
                integrity: 'Shields',
                fire: 'FIRE',
                instructions: 'Pilot the AI Agent: move with ← → / A D (or drag) and fire SPEC patches with Space / click to squash the bugs.',
                start: 'Start Wave 1',
                controls: 'Game controls',
                left: 'Move left',
                right: 'Move right',
                up: 'Move up',
                down: 'Move down',
                rotate: 'Rotate',
                drop: 'Hard drop',
            },
            tetris: {
                title: 'Tetris',
                lines: 'Lines',
                instructions: 'Stack blocks and clear lines! Move ← →, rotate ↑, soft drop ↓, hard drop Space.',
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
                arcade: 'Arcade',
                onThisPage: 'En esta página',
                tagline: 'IA e investigación en software',
            },
            a11y: {
                skip: 'Saltar al contenido principal',
                menu: 'Menú',
                mainNav: 'Principal',
                toDark: 'Cambiar a tema oscuro',
                toLight: 'Cambiar a tema claro',
                codeSample: 'Ejemplo de código',
                table: 'Tabla',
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
                focus: 'Conocimiento latente de LLMs y CWEs',
                portrait: 'Retrato ilustrado de Emilio Delgado',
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
                    'Cuando no estoy peleándome con prompts o árboles CWE, construyo herramientas open source de <strong>benchmarking de agentes y modelos pequeños (SLMs)</strong> como <code>slm-bench</code>, <code>gbench</code> y <code>cwe-explorer</code>. Básicamente, monto gimnasios en terminal para medir si los agentes realmente programan bien… o solo fingen con mucha seguridad.',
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
                gbench: 'Colaborador en el harness de benchmarking gbench de Google DeepMind (PR #230 integrada: gbench-tui / gbt), añadiendo una interfaz de terminal opcional en Textual para configurar, lanzar y comparar evaluaciones canónicas de LLM.',
                deepmindFork: 'Google DeepMind · Colaborador',
                copy: 'Copiar',
                copied: 'Copiado',
                pubmed: 'Servidor MCP para búsqueda en PubMed y recuperación bibliográfica.',
            },
            mascot: { label: 'Mini Emi: pídele otra recomendación de lectura', talk: 'Mini Emi: habla con él' },
            arena: {
                title: 'Agent Invaders',
                score: 'Puntos',
                best: 'Récord',
                wave: 'Oleada',
                integrity: 'Vidas',
                fire: 'FUEGO',
                instructions: 'Pilota al Agente IA: muévete con ← → / A D (o arrastra) y dispara parches SPEC con Espacio o clic para eliminar los CWEs.',
                start: 'Iniciar Oleada 1',
                controls: 'Controles del juego',
                left: 'Mover a la izquierda',
                right: 'Mover a la derecha',
                up: 'Mover hacia arriba',
                down: 'Mover hacia abajo',
                rotate: 'Girar',
                drop: 'Caída rápida',
            },
            tetris: {
                title: 'Tetris',
                lines: 'Líneas',
                instructions: '¡Encaja piezas y completa líneas! Mueve ← →, gira ↑, baja ↓, caída rápida Espacio.',
                start: 'Jugar Tetris',
                legendMove: 'Mover',
                legendRotate: 'Girar',
                legendDrop: 'Caída',
            },
            publications: { title: 'Publicaciones' },
        },
    };

    const langToggle = document.getElementById('lang-toggle');
    const typingElement = document.querySelector('.typing-effect');
    let typeTimeoutId = null;

    function getByPath(obj, path) {
        return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj);
    }

    let postTocObserver = null;

    function buildPostTableOfContents(lang) {
        const articlePage = document.querySelector('article.post-page__inner');
        if (!articlePage) return;

        if (postTocObserver) postTocObserver.disconnect();
        articlePage.querySelector(':scope > .post-toc')?.remove();
        articlePage.classList.remove('has-toc');

        const activeSection = articlePage.querySelector(`[data-lang="${lang}"]:not([hidden])`);
        const headings = activeSection
            ? Array.from(activeSection.querySelectorAll('.post-prose h2, .post-prose h3'))
            : [];
        if (headings.length < 2) return;

        const toc = document.createElement('nav');
        toc.className = 'post-toc';
        toc.setAttribute('aria-label', translations[lang].nav.onThisPage);

        // Collapsible: open beside the text, closed when it sits above it
        const details = document.createElement('details');
        details.open = window.matchMedia('(min-width: 921px)').matches;
        const title = document.createElement('summary');
        title.textContent = translations[lang].nav.onThisPage;
        details.appendChild(title);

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
        details.appendChild(list);
        toc.appendChild(details);
        articlePage.insertBefore(toc, activeSection);
        articlePage.classList.add('has-toc');

        // Heading ids are generated here, so a deep link has to be resolved after they exist
        const linked = window.location.hash && document.getElementById(window.location.hash.slice(1));
        if (linked && headings.includes(linked)) linked.scrollIntoView({ block: 'start', behavior: 'auto' });

        const tocLinks = Array.from(toc.querySelectorAll('a'));
        postTocObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting);
                if (!visible.length) return;
                const activeId = visible[visible.length - 1].target.id;
                tocLinks.forEach((link) => {
                    if (link.hash === `#${activeId}`) link.setAttribute('aria-current', 'location');
                    else link.removeAttribute('aria-current');
                });
            },
            { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
        );
        headings.forEach((heading) => postTocObserver.observe(heading));
    }

    function copyText(btn, text) {
        const labels = () => translations[currentLang].repositories;
        navigator.clipboard?.writeText(text).then(() => {
            btn.textContent = labels().copied;
            announce(labels().copied);
            setTimeout(() => {
                btn.textContent = labels().copy;
            }, 1600);
        }, () => {});
    }

    const status = document.createElement('div');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    document.body.appendChild(status);

    function announce(message) {
        status.textContent = '';
        requestAnimationFrame(() => {
            status.textContent = message;
        });
    }

    // Wide code and tables scroll inside their own box, reachable with the keyboard
    function enhanceProse() {
        document.querySelectorAll('.post-prose pre').forEach((pre) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'code-block';
            pre.replaceWith(wrapper);
            pre.dataset.scrollLabel = 'codeSample';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'code-copy';
            btn.dataset.i18n = 'repositories.copy';
            btn.addEventListener('click', () => copyText(btn, pre.textContent.trimEnd()));
            wrapper.append(btn, pre);
        });
        document.querySelectorAll('.post-prose table').forEach((table) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'table-scroll';
            wrapper.dataset.scrollLabel = 'table';
            table.replaceWith(wrapper);
            wrapper.appendChild(table);
        });
    }

    // Only boxes that really overflow become tab stops
    function updateScrollRegions() {
        document.querySelectorAll('[data-scroll-label]').forEach((box) => {
            if (box.scrollWidth > box.clientWidth + 1) {
                box.tabIndex = 0;
                box.setAttribute('role', 'group');
                box.setAttribute('aria-label', translations[currentLang].a11y[box.dataset.scrollLabel]);
            } else {
                box.removeAttribute('tabindex');
                box.removeAttribute('role');
                box.removeAttribute('aria-label');
            }
        });
    }

    function updateLanguage(lang) {
        currentLang = lang;
        htmlElement.setAttribute('lang', lang);
        if (langToggle) {
            // The button names the language it switches to, in that language
            const label = lang === 'en' ? 'ES, cambiar a español' : 'EN, switch to English';
            langToggle.textContent = lang === 'en' ? 'ES' : 'EN';
            langToggle.setAttribute('lang', lang === 'en' ? 'es' : 'en');
            langToggle.setAttribute('aria-label', label);
            langToggle.setAttribute('title', label);
        }

        [['data-i18n-aria', 'aria-label'], ['data-i18n-alt', 'alt']].forEach(([source, target]) => {
            document.querySelectorAll(`[${source}]`).forEach((el) => {
                const value = getByPath(translations[lang], el.getAttribute(source));
                if (value) el.setAttribute(target, value);
            });
        });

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
        });

        buildPostTableOfContents(lang);
        updateScrollRegions();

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

        setTheme(htmlElement.getAttribute('data-theme') || 'light');
        typeFocus();
        syncSectionNavHighlight();
    }

    // Types the current focus once and stops: text that keeps changing is hard to read
    function typeFocus() {
        if (!typingElement) return;
        clearTimeout(typeTimeoutId);
        const text = translations[currentLang].hero.focus;
        if (prefersReducedMotion) {
            typingElement.textContent = text;
            return;
        }
        let length = 0;
        const step = () => {
            typingElement.textContent = text.slice(0, ++length);
            if (length < text.length) typeTimeoutId = setTimeout(step, 60);
        };
        step();
    }

    if (langToggle) {
        langToggle.addEventListener('click', () => {
            const next = currentLang === 'en' ? 'es' : 'en';
            saveSetting('language', next);
            updateLanguage(next);
        });
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            saveSetting('theme', next);
            setTheme(next);
        });
    }

    enhanceProse();
    updateLanguage(currentLang);
    window.addEventListener('resize', updateScrollRegions, { passive: true });
    document.fonts?.ready.then(updateScrollRegions);

    document.querySelectorAll('.repo-copy-btn[data-copy]').forEach((btn) => {
        btn.addEventListener('click', () => copyText(btn, btn.getAttribute('data-copy')));
    });

    // Staggered scroll-reveal animations across cards, timeline, publications, blog & cabinets
    const revealTargets = document.querySelectorAll(
        '.expertise-panel, .info-card, .timeline-item-compact, .project-card, .repo-card, .publications-list li, .blog-list li, .cabinet',
    );
    if (!prefersReducedMotion && revealTargets.length && 'IntersectionObserver' in window) {
        revealTargets.forEach((el) => {
            const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
            const idx = Math.max(0, siblings.indexOf(el));
            el.style.setProperty('--reveal-delay', `${Math.min(idx * 65, 320)}ms`);
            el.classList.add('reveal');
        });
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                });
            },
            { rootMargin: '80px 0px 80px 0px', threshold: 0 },
        );
        revealTargets.forEach((el) => revealObserver.observe(el));
    }

    // Cursor-style interactive radial spotlight following pointer on cards
    if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.repo-card, .project-card, .timeline-item-compact .item-info, .cabinet, .expertise-panel').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                card.style.setProperty('--my', `${event.clientY - rect.top}px`);
            }, { passive: true });
        });
    }
}

window.initializePersonalApp = initializeApp;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
} else {
    initializeApp();
}

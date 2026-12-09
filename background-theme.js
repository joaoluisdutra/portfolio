(() => {
    const options = [
        { color: '#F0EEE9', label: 'Pantone Cloud Dancer (2026)' },
        { color: '#85CED1', label: 'Pantone Aqua Splash (2027)' },
        { color: '#FFBE98', label: 'Pantone Peach Fuzz (2024)' },
        { color: '#F9E300', label: 'Pantone Illuminating (2021)' },
        { color: '#929292', label: 'Pantone Ultimate Gray (2021)' },
        { color: '#F7F7F3', label: 'Branco suave' },
        { color: '#C0E6BA', label: 'Verde suave' },
        { color: '#C0DDE6', label: 'Azul suave' },
        { color: '#E6D8C0', label: 'Areia suave' },
        { color: '#DCC0E6', label: 'Lilás suave' },
        { color: '#C0E6D8', label: 'Menta clara' },
        { color: '#C0CFE6', label: 'Azul névoa' },
        { color: '#C7C0E6', label: 'Lavanda' },
        { color: '#E6C0D8', label: 'Rosa suave' },
        { color: '#E6C4C0', label: 'Coral suave' },
        { color: '#E6CFC0', label: 'Pêssego' },
        { color: '#E6E0C0', label: 'Baunilha' },
        { color: '#D6E6C0', label: 'Pistache' },
        { color: '#C0E1E6', label: 'Turquesa clara' },
        { color: '#C0CBE6', label: 'Azul pervinca' },
        { color: '#D3C0E6', label: 'Violeta clara' },
        { color: '#E6C0C6', label: 'Rosa blush' },
        { color: '#C0E6C4', label: 'Verde água' },
        { color: '#DAE6C0', label: 'Lima suave' },
        { color: '#C0D5E6', label: 'Azul frio' },
        { color: '#E6D0DA', label: 'Malva' },
    ];

    const root = document.documentElement;
    const getForeground = color => {
        const channels = color.match(/[0-9a-f]{2}/gi).map(channel => parseInt(channel, 16) / 255);
        const linear = channels.map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
        const luminance = .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
        const darkContrast = (luminance + .05) / (.0144 + .05);
        const lightContrast = 1.05 / (luminance + .05);
        const blackContrast = (luminance + .05) / .05;
        if (darkContrast >= 4.5) return '#202020';
        if (blackContrast >= 4.5) return '#000000';
        return lightContrast > darkContrast ? '#FFFFFF' : '#202020';
    };
    const apply = (color) => {
        const colorIndex = options.findIndex(option => option.color.toLowerCase() === color.toLowerCase());
        const selectionColor = options[(colorIndex + 1) % options.length].color;
        const foreground = getForeground(color);
        root.style.setProperty('--page-background', color);
        root.style.setProperty('--bg-color', color);
        root.style.setProperty('--off-white', color);
        root.style.setProperty('--paper', color);
        root.style.setProperty('--theme-foreground', foreground);
        root.style.setProperty('--black', foreground);
        root.style.setProperty('--ink', foreground);
        root.style.setProperty('--text-color', foreground);
        root.style.setProperty('--rule', foreground === '#FFFFFF' ? 'rgba(255,255,255,.5)' : 'rgba(32,32,32,.45)');
        root.style.setProperty('--selection-color', selectionColor);
        root.style.setProperty('--selection-foreground', getForeground(selectionColor));
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
        root.dataset.backgroundTheme = color;
    };

    const defaultColor = options[0].color;
    const storageKey = 'portfolio-background-theme';
    const readColor = () => {
        try {
            const savedColor = localStorage.getItem(storageKey);
            return options.find(option => option.color === savedColor)?.color ?? defaultColor;
        } catch {
            return defaultColor;
        }
    };

    let activeColor = readColor();
    apply(activeColor);

    const swatches = new Map();
    const setColor = color => {
        if (color === activeColor) return;

        swatches.get(activeColor)?.setAttribute('aria-pressed', 'false');
        activeColor = color;
        apply(color);
        swatches.get(activeColor)?.setAttribute('aria-pressed', 'true');
    };

    window.addEventListener('pageshow', event => {
        if (event.persisted) setColor(readColor());
    });
    window.addEventListener('storage', event => {
        if (event.key === storageKey || event.key === null) setColor(readColor());
    });

    const isIndex = /(?:^|\/)index\.html$/i.test(location.pathname) || /\/$/.test(location.pathname);
    if (!isIndex) return;

    const control = document.createElement('div');
    control.className = 'background-theme-control';
    control.setAttribute('role', 'group');
    control.setAttribute('aria-label', 'Selecionar cor de fundo');
    const rail = document.createElement('div');
    rail.className = 'background-theme-rail';
    rail.id = 'background-theme-color-options';
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', 'Opções de cor');
    const makeArrow = (direction, label) => {
        const arrow = document.createElement('button');
        arrow.type = 'button';
        arrow.className = `background-theme-arrow background-theme-arrow-${direction}`;
        arrow.setAttribute('aria-label', label);
        arrow.textContent = direction === 'previous' ? '‹' : '›';
        arrow.addEventListener('click', () => {
            const limit = rail.scrollWidth - rail.clientWidth;
            const atStart = rail.scrollLeft <= 0;
            const atEnd = rail.scrollLeft >= limit - 1;
            const nextPosition = direction === 'previous'
                ? (atStart ? limit : rail.scrollLeft - 240)
                : (atEnd ? 0 : rail.scrollLeft + 240);
            rail.scrollTo({ left: nextPosition, behavior: 'smooth' });
        });
        return arrow;
    };
    control.append(makeArrow('previous', 'Ver cores anteriores'), rail, makeArrow('next', 'Ver mais cores'));

    options.forEach(({ color, label }) => {
        const swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'background-theme-swatch';
        swatch.style.setProperty('--swatch-color', color);
        swatch.setAttribute('aria-label', label);
        swatch.title = label;
        swatch.setAttribute('aria-pressed', String(color === activeColor));
        swatch.addEventListener('click', () => {
            setColor(color);
            try {
                localStorage.setItem(storageKey, color);
            } catch {}
        });
        swatches.set(color, swatch);
        rail.append(swatch);
    });

    const footer = document.querySelector('footer');
    const copyright = document.querySelector('.copyright, .cert-editorial-copyright, .catalog-copyright');
    if (copyright && !footer?.contains(copyright)) {
        copyright.before(control);
    } else if (footer?.matches('.cert-editorial-copyright, .catalog-copyright')) {
        footer.before(control);
    } else if (footer?.querySelector('.footer-bottom')) {
        footer.querySelector('.footer-bottom').before(control);
    } else if (footer) {
        footer.after(control);
    } else {
        document.body.append(control);
    }

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            control.classList.add('is-ready');
            revealObserver.disconnect();
        }, { threshold: .15 });
        revealObserver.observe(control);
    } else {
        control.classList.add('is-ready');
    }
})();

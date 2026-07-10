// src/components/HeroVariant.tsx
import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

type VariantKey = 'java' | 'android' | 'go';

interface Variant {
    key: VariantKey;
    image: string;
    imageDark: string;
    imageWide: string;
    imageDarkWide: string;
    scrollLabel: string;
    title: string;
    subtitle: string;
    ctaPrimary: { label: string; href: string };
    ctaSecondary: { label: string; href: string };
}

const VARIANTS: Variant[] = [
    {
        key: 'java',
        image: '/images/hero-java.webp',
        imageDark: '/images/hero-java-dark.webp',
        imageWide: '/images/hero-java-wide.webp',
        imageDarkWide: '/images/hero-java-dark-wide.webp',
        scrollLabel: 'JAVA',
        title: 'Moderniza tu stack Java sin frenar el negocio',
        subtitle: 'Migraciones de versión (8 → 17/21) con cero downtime y menos mantenimiento.',
        ctaPrimary: { label: 'Reservar consultoría', href: '#contacto' },
        ctaSecondary: { label: 'Ver casos de Java', href: '#casos' },
    },
    {
        key: 'android',
        image: '/images/hero-android.webp',
        imageDark: '/images/hero-android-dark.webp',
        imageWide: '/images/hero-android-wide.webp',
        imageDarkWide: '/images/hero-android-dark-wide.webp',
        scrollLabel: 'ANDROID',
        title: 'Apps Android que escalan con tu negocio',
        subtitle: 'Código limpio, arquitectura desacoplada y despliegues sin sorpresas para apps de alto tráfico.',
        ctaPrimary: { label: 'Reservar consultoría', href: '#contacto' },
        ctaSecondary: { label: 'Ver casos de Android', href: '#casos' },
    },
    {
        key: 'go',
        // No existe variante clara para modo claro: se reutiliza la misma imagen en ambos temas.
        image: '/images/hero-go.webp',
        imageDark: '/images/hero-go-dark.webp',
        imageWide: '/images/hero-go-wide.webp',
        imageDarkWide: '/images/hero-go-dark-wide.webp',
        scrollLabel: 'GO',
        title: 'Construimos tu APIs en Go/Spring que aguantan carga real',
        subtitle: 'Menor latencia, menos memoria y despliegues sin sorpresas.',
        ctaPrimary: { label: 'Reservar consultoría', href: '#contacto' },
        ctaSecondary: { label: 'Ver casos de API', href: '#casos' },
    },
];

const STORAGE_KEY = 'pura-dev-hero-variant';

function pickVariant(): Variant {
    if (typeof window === 'undefined') return VARIANTS[0];

    const saved = window.localStorage.getItem(STORAGE_KEY);
    const found = VARIANTS.find((v) => v.key === saved);
    if (found) return found;

    const random = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
    window.localStorage.setItem(STORAGE_KEY, random.key);
    return random;
}

function trackEvent(action: 'shown' | 'cta_click', variant: VariantKey, label?: string) {
    // Plausible Analytics: requiere el script cargado en Layout.astro con data-domain.
    if (typeof window !== 'undefined' && (window as any).plausible) {
        (window as any).plausible(action, {
            props: {
                variant,
                ...(label ? { label } : {}),
            },
        });
    } else {
        console.log('[tracking]', action, variant, label);
    }
}

// Iconos lineales propios (mismo estilo/trazo que la flecha) para no depender
// de ningún paquete de marcas ni de artwork con derechos de terceros.
const LANG_ICONS: Record<VariantKey, ComponentChildren> = {
    java: (
        <svg class="hero-scroll-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 8h10v6a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4V8Z" />
            <path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16" />
            <path d="M8.5 3c-.6 1 .5 1.4 0 2.4" />
            <path d="M12.5 3c-.6 1 .5 1.4 0 2.4" />
            <line x1="4" y1="21" x2="18" y2="21" />
        </svg>
    ),
    android: (
        <svg class="hero-scroll-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="9" width="14" height="9" rx="4" />
            <line x1="9" y1="4" x2="10.5" y2="6.5" />
            <line x1="15" y1="4" x2="13.5" y2="6.5" />
            <line x1="4" y1="12" x2="4" y2="16" />
            <line x1="20" y1="12" x2="20" y2="16" />
            <circle cx="9.5" cy="12.5" r="0.5" fill="currentColor" stroke="none" />
            <circle cx="14.5" cy="12.5" r="0.5" fill="currentColor" stroke="none" />
        </svg>
    ),
    go: (
        <svg class="hero-scroll-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse cx="12" cy="13" rx="8" ry="6" />
            <circle cx="8.5" cy="9" r="2.1" />
            <circle cx="15.5" cy="9" r="2.1" />
            <circle cx="8.5" cy="9" r="0.5" fill="currentColor" stroke="none" />
            <circle cx="15.5" cy="9" r="0.5" fill="currentColor" stroke="none" />
        </svg>
    ),
};

export default function HeroVariant() {
    const [variant, setVariant] = useState<Variant | null>(null);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const selected = pickVariant();
        setVariant(selected);
        trackEvent('shown', selected.key);

        setIsDark(document.body.classList.contains('dark-mode'));

        // El toggle de tema (Header) alterna la clase dark-mode en <body>;
        // reaccionamos para servir la imagen correcta sin recargar la página.
        const observer = new MutationObserver(() => {
            setIsDark(document.body.classList.contains('dark-mode'));
        });
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        return () => observer.disconnect();
    }, []);

    if (!variant) return null;

    const image = isDark ? variant.imageDark : variant.image;
    const imageWide = isDark ? variant.imageDarkWide : variant.imageWide;

    function scrollToMessage(e: Event) {
        e.preventDefault();
        trackEvent('cta_click', variant!.key, 'scroll_to_message');
        document.getElementById('hero-message')?.scrollIntoView({ behavior: 'smooth' });
    }

    return (
        <div class="hero-root">
            {/* Bloque 1: visual a pantalla completa, imagen limpia sin overlay global. */}
            <section
                class="hero-visual"
                style={{
                    '--hero-bg': `url(${image})`,
                    '--hero-bg-wide': `url(${imageWide})`,
                } as any}
            >
                <div class="hero-visual-top">
                    <span class="hero-logo">Pura Dev</span>
                </div>
                <a
                    class="hero-scroll-cta"
                    href="#hero-message"
                    onClick={scrollToMessage}
                >
                    {LANG_ICONS[variant.key]}
                    <span>{variant.scrollLabel}</span>
                    <svg class="hero-scroll-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                </a>
            </section>

            {/* Bloque 2: mensaje sobre fondo sólido, máxima legibilidad. */}
            <section id="hero-message" class="hero-message">
                <div class="hero-message-content">
                    <h1>{variant.title}</h1>
                    <p>{variant.subtitle}</p>
                    <div class="hero-buttons">
                        <a
                            class="btn btn-primary"
                            href={variant.ctaPrimary.href}
                            onClick={() => trackEvent('cta_click', variant.key, variant.ctaPrimary.label)}
                        >
                            {variant.ctaPrimary.label}
                        </a>
                        <a
                            class="btn btn-secondary"
                            href={variant.ctaSecondary.href}
                            onClick={() => trackEvent('cta_click', variant.key, variant.ctaSecondary.label)}
                        >
                            {variant.ctaSecondary.label}
                        </a>
                    </div>
                </div>
            </section>

            <style>{`
        .hero-root {
          display: flex;
          flex-direction: column;
          font-family: "Google Sans", sans-serif;
        }

        /* --- Bloque visual --- */
        .hero-visual {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          background-image: var(--hero-bg);
          background-size: cover;
          background-repeat: no-repeat;
          background-position: center;
          color: #ffffff;
        }
        /* En pantallas ultrawide (21:9, 32:9...) se sirve un recorte panorámico
           de la misma foto para que no se recorte de forma agresiva. */
        @media (min-aspect-ratio: 2/1) {
          .hero-visual {
            background-image: var(--hero-bg-wide);
            background-size: cover;
            background-repeat: no-repeat;
            background-position: center;
          }
        }
        .hero-visual-top {
          padding: 32px 5% 0;
          width: 100%;
          text-align: center;
        }
        .hero-logo {
          font-size: 1.1em;
          font-weight: 700;
          letter-spacing: 0.02em;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
        }
        .hero-scroll-cta {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 2%;
          padding: 8px 16px;
          color: var(--accent-alt);
          text-decoration: none;
          font-weight: 700;          
          font-size: clamp(1.5rem, 0.78rem + 0.35vw, 1.1rem);
          line-height: 1.5;
          text-align: center;
          border-radius: 8px;
          border: 1px solid #ffffff;
          opacity: 0.95;
          background: transparent;
          transition: opacity 0.2s ease, transform 0.2s ease, background 0.2s ease;
          width: 7%;
          justify-content: center;
        }
        .hero-scroll-cta:hover {
          opacity: 1;
          transform: translateY(4px);
          background: var(--color-slate-100);
          border-color: var(--color-slate-800);
        }
        .hero-scroll-icon {
          width: clamp(16px, 0.8vw + 12px, 22px);
          height: clamp(16px, 0.8vw + 12px, 22px);
          flex-shrink: 0;
        }
        .hero-scroll-arrow {
          width: clamp(16px, 0.8vw + 12px, 22px);
          height: clamp(16px, 0.8vw + 12px, 22px);
          flex-shrink: 0;
          animation: hero-bounce 1.6s ease-in-out infinite;
        }
        @keyframes hero-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }

        /* --- Bloque mensaje --- */
        .hero-message {
          background: var(--dark);
          padding: 90px 5%;
          display: flex;
          justify-content: center;
        }
        .hero-message-content {
          max-width: 720px;
          text-align: center;
        }
        .hero-message h1 {
          font-size: 2.6em;
          font-weight: 700;
          margin-bottom: 20px;
          line-height: 1.2;
          color: var(--text);
        }
        .hero-message p {
          font-size: 1.2em;
          color: var(--muted);
          margin-bottom: 30px;
        }
        .hero-buttons {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .btn {
          padding: 14px 30px;
          border-radius: 30px;
          text-decoration: none;
          font-weight: 700;
          transition: transform 0.2s ease;
        }
        .btn:hover {
          transform: translateY(-2px);
        }
        .btn-primary {
          background: var(--accent);
          color: #ffffff;
        }
        .btn-secondary {
          background: transparent;
          border: 2px solid var(--accent-alt);
          color: var(--accent-alt);
        }
      `}</style>
        </div>
    );
}


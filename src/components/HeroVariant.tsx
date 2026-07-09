// src/components/HeroVariant.tsx
import { useEffect, useState } from 'preact/hooks';

type VariantKey = 'java' | 'android' | 'go';

interface Variant {
    key: VariantKey;
    image: string;
    imageDark: string;
    title: string;
    subtitle: string;
    ctaPrimary: { label: string; href: string };
    ctaSecondary: { label: string; href: string };
}

const VARIANTS: Variant[] = [
    {
        key: 'java',
        image: '/images/hero-java.png',
        imageDark: '/images/hero-java-dark.webp',
        title: 'Moderniza tu stack Java sin frenar el negocio',
        subtitle: 'Migraciones de versión (8 → 17/21) con cero downtime y código más mantenible.',
        ctaPrimary: { label: 'Reservar consultoría', href: '#contacto' },
        ctaSecondary: { label: 'Ver casos de Java', href: '#casos' },
    },
    {
        key: 'android',
        image: '/images/hero-android.png',
        imageDark: '/images/hero-android-dark.png',
        title: 'Migro tus apps Android de Java a Kotlin',
        subtitle: 'Código más legible, menos crashes y mejor experiencia para el usuario final.',
        ctaPrimary: { label: 'Reservar consultoría', href: '#contacto' },
        ctaSecondary: { label: 'Ver casos de Android', href: '#casos' },
    },
    {
        key: 'go',
        // No existe variante clara para modo claro: se reutiliza la misma imagen en ambos temas.
        image: '/images/hero-go-dark.png',
        imageDark: '/images/hero-go-dark.png',
        title: 'Construyo APIs en Go/Spring que aguantan carga real',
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

    return (
        <div
            class="hero"
            style={{
                backgroundImage: `linear-gradient(rgba(10,15,20,0.5), rgba(10,15,20,0.5)), url(${image})`,
            }}
        >
            <div class="hero-content">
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

            <style>{`
        .hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;          
          background-size: cover;
          background-repeat: no-repeat;
          background-position: center;
          padding: 0 0%;
          color: #ffffff;
          
        }
        /* En pantallas ultrawide (21:9, 32:9...) "cover" recorta demasiado la foto.
           Se mantiene el degradado a pantalla completa y la foto pasa a "contain"
           para que se vea entera, sin recortes. */
        @media (min-aspect-ratio: 2/1) {
          .hero {
            background-size: cover;
          }
        }
        .hero-content {
          max-width: 720px;
        }
        .hero h1 {
          font-size: 2.6em;
          font-weight: 800;
          margin-bottom: 20px;
          line-height: 1.2;
        }
        .hero p {
          font-size: 1.2em;
          color: #e6edf3;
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
          background: #1f6f8b;
          color: #ffffff;
        }
        .btn-secondary {
          background: transparent;
          border: 2px solid #ff7b1c;
          color: #ff7b1c;
        }
      `}</style>
        </div>
    );
}


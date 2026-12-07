import { packages, regions, regionOrder } from '../../data/pricing';
import { usePersona } from '../../context/PersonaContext';
import { SplitText } from '../motion/SplitText';

const WHATSAPP = '923320397145';

export const PricingSection = () => {
  const { region, setRegion, country } = usePersona();
  const r = regions[region] || regions.ROW;

  const waLink = (pkg) => {
    const price = `${r.format(pkg.price[r.id])}${pkg.monthly ? '/month' : ''}`;
    const where = country ? ` I'm in ${country}.` : '';
    const text = `Hi Ahmed, I'm interested in the ${pkg.name} package (from ${price}).${where} Can we talk about my project?`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="pricing" className="py-20 md:py-28 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 md:mb-16">
          <div>
            <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              04 / PRICING
            </div>
            <SplitText
              as="h2"
              text="Clear prices. No surprises."
              className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]"
            />
            <p className="font-body text-lg text-[var(--color-text-secondary)] mt-6 max-w-xl">
              Starting prices for {r.label === 'Rest of the world' ? 'your region' : r.label}. Every project gets a fixed quote after a short WhatsApp call.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Show prices for">
            {regionOrder.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={r.id === id}
                onClick={() => setRegion(id)}
                className={`font-meta text-[11px] tracking-widest rounded-full px-3.5 py-2 border transition-colors ${r.id === id ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-[var(--color-text-primary)]' : 'border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'}`}
              >
                {regions[id].currency} · {regions[id].label.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`group relative flex flex-col rounded-2xl border p-6 md:p-7 transition-all duration-500 hover:-translate-y-1 ${pkg.featured ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-transparent' : 'bg-[var(--color-elevated)] border-[var(--color-border-subtle)]'}`}
            >
              {pkg.featured && (
                <span className="absolute -top-3 left-6 font-meta text-[10px] tracking-widest rounded-full bg-[var(--color-accent)] text-white px-3 py-1">MOST ASKED</span>
              )}
              <h3 className="font-display text-2xl md:text-3xl tracking-tight mb-3">{pkg.name}</h3>
              <p className={`font-body text-sm leading-relaxed mb-6 ${pkg.featured ? 'opacity-70' : 'text-[var(--color-text-secondary)]'}`}>{pkg.pitch}</p>

              <div className="mb-6">
                <div className={`font-meta text-[10px] tracking-widest mb-1 ${pkg.featured ? 'opacity-60' : 'text-[var(--color-text-secondary)]'}`}>STARTING FROM</div>
                <div className="font-display text-4xl tracking-tight tabular-nums">
                  {r.format(pkg.price[r.id])}
                  {pkg.monthly && <span className="font-body text-base opacity-60"> /month</span>}
                </div>
              </div>

              <ul className="flex flex-col gap-2 mb-8 font-body text-sm">
                {pkg.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-[var(--color-accent)]">✓</span>
                    <span className={pkg.featured ? 'opacity-85' : ''}>{item}</span>
                  </li>
                ))}
              </ul>

              <a
                href={waLink(pkg)}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-auto text-center font-meta text-[11px] tracking-widest rounded-full px-4 py-3 transition-colors ${pkg.featured ? 'bg-[var(--color-canvas)] text-[var(--color-text-primary)] hover:bg-[var(--color-accent)] hover:text-white' : 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)]'}`}
              >
                START THIS PROJECT ↗
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

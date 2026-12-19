import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  CUSTOM_PRAYERS_STORAGE_KEY,
  CUSTOM_PRAYER_ID_PATTERN,
  loadCustomPrayers,
  materializeDrafts,
  saveCustomPrayers,
  type CustomPrayer,
  type CustomPrayerDraft,
} from './customPrayers';
import { CustomPrayerReaderView, CustomPrayersLibraryView } from './CustomPrayersView';
import {
  LITANY_OF_HUMILITY,
  PENTECOST_SEQUENCE,
  PRAYER_NAV_ITEMS,
  type LitanyGroup,
  type PrayerViewId,
} from './devotions';
import { getTodayRosary, PRAYERS, type Mystery, type Prayer } from './rosary';

const STORAGE_PREFIX = 'veni:rosario:';
const THEME_STORAGE_KEY = 'veni:theme';
const ACTIVE_PRAYER_STORAGE_KEY = 'veni:active-prayer';
const ROMAN = ['I', 'II', 'III', 'IV', 'V'] as const;

export type Theme = 'dark' | 'light';

function isPrayerViewId(value: string | null | undefined): value is PrayerViewId {
  return (
    value === 'rosario' ||
    value === 'pentecostes' ||
    value === 'humildad' ||
    value === 'propias'
  );
}

function parseHashLocation(): { view: PrayerViewId; customId: string | null } | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  if (isPrayerViewId(hash)) {
    return { view: hash, customId: null };
  }
  if (CUSTOM_PRAYER_ID_PATTERN.test(hash)) {
    return { view: 'propias', customId: hash };
  }
  return null;
}

function getInitialLocation(customPrayers: CustomPrayer[]): {
  view: PrayerViewId;
  customId: string | null;
} {
  const fromHash = parseHashLocation();
  if (fromHash) {
    if (fromHash.customId) {
      const exists = customPrayers.some((p) => p.id === fromHash.customId);
      return { view: 'propias', customId: exists ? fromHash.customId : null };
    }
    return fromHash;
  }
  try {
    const saved = localStorage.getItem(ACTIVE_PRAYER_STORAGE_KEY);
    if (isPrayerViewId(saved)) return { view: saved, customId: null };
    if (saved && CUSTOM_PRAYER_ID_PATTERN.test(saved)) {
      const exists = customPrayers.some((p) => p.id === saved);
      return { view: 'propias', customId: exists ? saved : null };
    }
  } catch {
    // ignorar
  }
  return { view: 'rosario', customId: null };
}

function getDefaultDevotionStep(prayer: Exclude<PrayerViewId, 'rosario'>): string {
  if (prayer === 'pentecostes') return 'pentecostes-1';
  if (prayer === 'humildad') return 'humildad-intro';
  return '';
}

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignorar
  }
  return 'dark';
}

function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: Theme;
  onToggle: () => void;
}) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={
        isDark
          ? 'Modo oscuro (negro puro) activo. Cambiar a modo claro'
          : 'Modo claro activo. Cambiar a modo oscuro (negro puro)'
      }
      title={
        isDark
          ? 'Modo oscuro (negro puro OLED) activo. Clic para modo claro'
          : 'Modo claro activo. Clic para modo oscuro (negro puro OLED)'
      }
      className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-surface px-2.5 py-1 text-[0.6875rem] font-sans tracking-wide text-muted transition-colors duration-200 hover:border-accent/60 hover:text-ink active:scale-95"
    >
      {isDark ? (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <span className="font-medium">Negro puro</span>
        </>
      ) : (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <span className="font-medium">Modo claro</span>
        </>
      )}
    </button>
  );
}

function PrayerIcon({ id, className = 'h-3.5 w-3.5' }: { id: PrayerViewId; className?: string }) {
  if (id === 'rosario') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3v18M7 8.5h10" />
      </svg>
    );
  }
  if (id === 'pentecostes') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3c2.5 3.2 5 6 5 10a5 5 0 0 1-10 0c0-2.5 1.2-4.6 2.6-6.2.3 1.4 1.1 2.2 2.2 2.6C11.3 7.2 11.4 5 12 3z" />
      </svg>
    );
  }
  if (id === 'humildad') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20.25S4.5 15.4 4.5 9.6A4.1 4.1 0 0 1 8.6 5.5c1.5 0 2.7.8 3.4 2 .7-1.2 1.9-2 3.4-2a4.1 4.1 0 0 1 4.1 4.1c0 5.8-7.5 10.65-7.5 10.65z" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5v16l-6-3.75L6 20.5z" />
    </svg>
  );
}

function PrayerSwitcher({
  activePrayer,
  visible,
  onReveal,
  onSelect,
}: {
  activePrayer: PrayerViewId;
  visible: boolean;
  onReveal: () => void;
  onSelect: (id: PrayerViewId) => void;
}) {
  const tabRefs = useRef<Partial<Record<PrayerViewId, HTMLButtonElement | null>>>({});

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const count = PRAYER_NAV_ITEMS.length;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % count;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + count) % count;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = PRAYER_NAV_ITEMS[nextIndex];
      onSelect(target.id);
      tabRefs.current[target.id]?.focus();
    }
  };

  return (
    <nav
      aria-label="Seleccionar oración"
      onFocus={onReveal}
      className={`sticky top-0 z-20 -mx-5 border-b border-line/60 bg-bg px-5 pb-3.5 pt-[calc(env(safe-area-inset-top)+1.25rem)] transition-transform duration-300 ease-out sm:-mx-6 sm:px-6 ${
        visible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
      }`}
    >
      <div
        role="tablist"
        aria-label="Oraciones"
        className="grid grid-cols-4 gap-1 rounded-2xl border border-line/80 bg-surface p-1"
      >
        {PRAYER_NAV_ITEMS.map((item, idx) => {
          const isSelected = activePrayer === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 font-sans text-[0.65rem] tracking-wide transition-colors duration-200 sm:flex-row sm:gap-1.5 sm:px-2 sm:text-xs ${
                isSelected
                  ? 'border-accent/65 bg-elevated font-medium text-accent'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              <PrayerIcon id={item.id} className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

const INITIAL_ITEMS = [
  { step: 'inicio-senal', prayer: PRAYERS.senal, note: undefined },
  { step: 'inicio-credo', prayer: PRAYERS.credo, note: undefined },
  { step: 'inicio-padrenuestro', prayer: PRAYERS.padrenuestro, note: undefined },
  {
    step: 'inicio-avemarias',
    prayer: { ...PRAYERS.avemaria, title: 'Tres Avemarías' },
    note: 'Por la fe, la esperanza y la caridad',
  },
  { step: 'inicio-gloria', prayer: PRAYERS.gloria, note: undefined },
] as const;

function purgeOtherDays(dayKey: string): void {
  try {
    const keep = `${STORAGE_PREFIX}${dayKey}`;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX) && k !== keep) localStorage.removeItem(k);
    }
  } catch {
    // ignorar
  }
}

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="h-px flex-1 bg-line/70" />
      <h2 id={id} className="font-sans text-[0.65rem] uppercase tracking-[0.32em] text-accent">
        {children}
      </h2>
      <span className="h-px flex-1 bg-line/70" />
    </div>
  );
}

function PrayerBlock({
  prayer,
  note,
  compact = false,
  headingLevel: Heading = 'h3',
}: {
  prayer: Prayer;
  note?: string;
  compact?: boolean;
  headingLevel?: 'h3' | 'h4';
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <Heading
          className={`font-serif font-normal tracking-wide text-accent ${
            compact ? 'text-[1.05rem]' : 'text-[1.15rem]'
          }`}
        >
          {prayer.title}
        </Heading>
        {note && <span className="font-serif text-sm italic text-muted">· {note}</span>}
      </div>
      <div className="mt-2.5 space-y-3.5 text-[1.125rem] leading-[1.82] text-ink">
        {prayer.paragraphs.map((p) => (
          <p key={p} className="[overflow-wrap:anywhere]">
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}

function MysteryItem({
  step,
  number,
  mystery,
  active,
  onSelect,
}: {
  step: string;
  number: number;
  mystery: Mystery;
  active: boolean;
  onSelect: () => void;
}) {
  const [showPrayers, setShowPrayers] = useState(false);
  const roman = ROMAN[number - 1] ?? String(number);

  return (
    <article
      data-step={step}
      data-active={active}
      onClick={onSelect}
      className={`rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
        active ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="font-sans text-[0.65rem] uppercase tracking-[0.28em] text-accent">
          Misterio {roman}
        </span>
        {mystery.reference && (
          <span className="font-serif text-sm italic text-muted">· {mystery.reference}</span>
        )}
      </div>

      <h3 className="mt-1.5 font-serif text-[1.15rem] font-normal leading-snug text-ink">
        {mystery.name}
      </h3>

      <div className="mt-4 border-l border-accent/40 pl-4">
        <p className="font-serif text-[1.1rem] italic leading-[1.78] text-ink/90">
          {mystery.reflection}
        </p>
        <p className="mt-2.5 text-[1rem] leading-relaxed text-muted">{mystery.question}</p>
      </div>

      {showPrayers ? (
        <div className="mt-5 divide-y divide-line/60 border-t border-line/75 pt-4">
          <div className="pb-3">
            <button
              type="button"
              aria-expanded={true}
              onClick={(e) => {
                e.stopPropagation();
                setShowPrayers(false);
              }}
              className="font-sans text-xs tracking-wider text-muted hover:text-ink"
            >
              Ocultar oraciones ↑
            </button>
          </div>
          <div className="py-4">
            <PrayerBlock prayer={PRAYERS.padrenuestro} compact headingLevel="h4" />
          </div>
          <div className="py-4">
            <PrayerBlock prayer={PRAYERS.avemaria} note="Se repite diez veces" compact headingLevel="h4" />
          </div>
          <div className="py-4">
            <PrayerBlock prayer={PRAYERS.gloria} compact headingLevel="h4" />
          </div>
          <div className="pt-4">
            <PrayerBlock prayer={PRAYERS.fatima} note="Opcional" compact headingLevel="h4" />
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/60 pt-3.5">
          <p className="font-serif text-sm italic text-muted">
            Padrenuestro · 10 Avemarías · Gloria · Fátima
          </p>
          <button
            type="button"
            aria-expanded={false}
            onClick={(e) => {
              e.stopPropagation();
              setShowPrayers(true);
            }}
            className="shrink-0 font-sans text-xs tracking-wider text-accent hover:underline"
          >
            Ver oraciones ↓
          </button>
        </div>
      )}
    </article>
  );
}

function RosaryView({
  mysteries,
  activeStep,
  onSelectStep,
}: {
  mysteries: Mystery[];
  activeStep: string;
  onSelectStep: (step: string) => void;
}) {
  return (
    <>
      <section aria-labelledby="inicio" className="mt-10">
        <SectionTitle id="inicio">Oraciones iniciales</SectionTitle>
        <div className="mt-5 space-y-3.5">
          {INITIAL_ITEMS.map(({ step, prayer, note }) => {
            const isActive = activeStep === step;
            return (
              <article
                key={step}
                data-step={step}
                data-active={isActive}
                onClick={() => onSelectStep(step)}
                className={`rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
                  isActive ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
                }`}
              >
                <PrayerBlock prayer={prayer} note={note} />
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="misterios" className="mt-12">
        <SectionTitle id="misterios">Los cinco misterios</SectionTitle>
        <div className="mt-5 space-y-4">
          {mysteries.map((m, i) => {
            const step = `misterio-${i + 1}`;
            return (
              <MysteryItem
                key={m.name}
                step={step}
                number={i + 1}
                mystery={m}
                active={activeStep === step}
                onSelect={() => onSelectStep(step)}
              />
            );
          })}
        </div>
      </section>

      <section aria-labelledby="final" className="mt-12">
        <SectionTitle id="final">Oraciones finales</SectionTitle>
        <article
          data-step="final"
          data-active={activeStep === 'final'}
          onClick={() => onSelectStep('final')}
          className={`mt-5 divide-y divide-line/60 rounded-xl border px-5 transition-colors duration-300 sm:px-7 ${
            activeStep === 'final' ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
          }`}
        >
          <div className="py-5">
            <PrayerBlock prayer={PRAYERS.salve} />
          </div>
          <div className="py-5">
            <PrayerBlock prayer={PRAYERS.oracionFinal} />
          </div>
          <div className="py-5">
            <PrayerBlock prayer={PRAYERS.senal} />
          </div>
        </article>
      </section>
    </>
  );
}

function PentecostView({
  activeStep,
  onSelectStep,
}: {
  activeStep: string;
  onSelectStep: (step: string) => void;
}) {
  return (
    <section aria-labelledby="secuencia-pentecostes" className="mt-10">
      <SectionTitle id="secuencia-pentecostes">Himno al Espíritu Santo</SectionTitle>
      <div className="mt-5 space-y-4">
        {PENTECOST_SEQUENCE.map((stanza) => {
          const isActive = activeStep === stanza.step;
          return (
            <article
              key={stanza.step}
              data-step={stanza.step}
              data-active={isActive}
              onClick={() => onSelectStep(stanza.step)}
              className={`rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
                isActive ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
              }`}
            >
              <span className="font-sans text-[0.65rem] uppercase tracking-[0.28em] text-accent">
                Estrofa {stanza.roman}
              </span>
              <div className="mt-3 space-y-1 text-[1.125rem] leading-[1.85] text-ink">
                {stanza.lines.map((line) => (
                  <p key={line} className="[overflow-wrap:anywhere]">
                    {line}
                  </p>
                ))}
              </div>
              {stanza.amen && (
                <p className="mt-4 font-serif text-[1.1rem] italic text-accent">Amén.</p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function LitanyGroupCard({
  group,
  isActive,
  onSelect,
  className = '',
}: {
  group: LitanyGroup;
  isActive: boolean;
  onSelect: () => void;
  className?: string;
}) {
  return (
    <article
      data-step={group.step}
      data-active={isActive}
      onClick={onSelect}
      className={`rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
        isActive ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
      } ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-serif text-[1.15rem] font-normal tracking-wide text-accent">
          {group.title}
        </h3>
        <span className="font-serif text-sm italic text-muted">
          Se repite: «{group.response.replace(/\.$/, '')}»
        </span>
      </div>

      <ul className="mt-4 divide-y divide-line/50">
        {group.items.map((item, idx) => (
          <li
            key={item}
            className="py-2.5 text-[1.1rem] leading-[1.68] text-ink first:pt-0 last:pb-0 [overflow-wrap:anywhere]"
          >
            <span>{item}</span>
            {idx === 0 && (
              <span className="ml-1.5 font-serif italic text-accent/90">{group.response}</span>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}

function HumilityLitanyView({
  activeStep,
  onSelectStep,
}: {
  activeStep: string;
  onSelectStep: (step: string) => void;
}) {
  const { opening, groups, closingPrayer } = LITANY_OF_HUMILITY;
  const [deseo, temor, desearlo] = groups;

  return (
    <>
      <section aria-labelledby="humildad-invocacion" className="mt-10">
        <SectionTitle id="humildad-invocacion">Invocación</SectionTitle>
        <article
          data-step={opening.step}
          data-active={activeStep === opening.step}
          onClick={() => onSelectStep(opening.step)}
          className={`mt-5 rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
            activeStep === opening.step ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
          }`}
        >
          <p className="text-[1.125rem] leading-[1.8] text-ink">{opening.invocation}</p>
          <p className="mt-1.5 font-serif text-[1.05rem] italic text-accent">{opening.response}</p>
        </article>
      </section>

      <section aria-labelledby={deseo.sectionId} className="mt-12">
        <SectionTitle id={deseo.sectionId!}>{deseo.sectionTitle!}</SectionTitle>
        <div className="mt-5 space-y-4">
          <LitanyGroupCard
            group={deseo}
            isActive={activeStep === deseo.step}
            onSelect={() => onSelectStep(deseo.step)}
          />
          <LitanyGroupCard
            group={temor}
            isActive={activeStep === temor.step}
            onSelect={() => onSelectStep(temor.step)}
          />
        </div>
      </section>

      <section aria-labelledby={desearlo.sectionId} className="mt-12">
        <SectionTitle id={desearlo.sectionId!}>{desearlo.sectionTitle!}</SectionTitle>
        <LitanyGroupCard
          group={desearlo}
          isActive={activeStep === desearlo.step}
          onSelect={() => onSelectStep(desearlo.step)}
          className="mt-5"
        />
      </section>

      <section aria-labelledby="humildad-oracion" className="mt-12">
        <SectionTitle id="humildad-oracion">Oración</SectionTitle>
        <article
          data-step={closingPrayer.step}
          data-active={activeStep === closingPrayer.step}
          onClick={() => onSelectStep(closingPrayer.step)}
          className={`mt-5 rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
            activeStep === closingPrayer.step
              ? 'border-accent/65 bg-elevated'
              : 'border-line/70 bg-surface'
          }`}
        >
          <PrayerBlock
            prayer={{
              id: 'oracionFinal',
              title: closingPrayer.title,
              paragraphs: [closingPrayer.text],
            }}
          />
        </article>
      </section>
    </>
  );
}

function OtherPrayersFooter({
  activePrayer,
  todayTitle,
  customCount,
  onSelect,
}: {
  activePrayer: PrayerViewId;
  todayTitle: string;
  customCount: number;
  onSelect: (id: PrayerViewId) => void;
}) {
  const others = PRAYER_NAV_ITEMS.filter((item) => item.id !== activePrayer);

  return (
    <section aria-labelledby="otras-oraciones" className="mt-12">
      <SectionTitle id="otras-oraciones">Otras oraciones</SectionTitle>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {others.map((item) => {
          const subtitle =
            item.id === 'rosario'
              ? todayTitle
              : item.id === 'propias'
                ? customCount === 0
                  ? 'Sube tus propios textos'
                  : `${customCount} ${customCount === 1 ? 'guardada' : 'guardadas'}`
                : item.subtitle;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className="group flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-surface px-4 py-3.5 text-left transition-colors duration-200 hover:border-accent/60 active:scale-[0.99]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-accent">
                  <PrayerIcon id={item.id} className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-serif text-[1rem] text-ink">{item.title}</span>
                </div>
                <p className="mt-0.5 truncate font-serif text-sm italic text-muted">{subtitle}</p>
              </div>
              <span
                aria-hidden="true"
                className="shrink-0 font-sans text-sm text-accent transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [today, setToday] = useState(() => getTodayRosary());
  const [customPrayers, setCustomPrayers] = useState<CustomPrayer[]>(loadCustomPrayers);
  const [initialLocation] = useState(() => getInitialLocation(customPrayers));
  const [activePrayer, setActivePrayer] = useState<PrayerViewId>(initialLocation.view);
  const [selectedCustomId, setSelectedCustomId] = useState<string | null>(
    initialLocation.customId,
  );
  const [rosaryStep, setRosaryStep] = useState<string>(() => {
    const d = getTodayRosary();
    purgeOtherDays(d.key);
    try {
      return localStorage.getItem(`${STORAGE_PREFIX}${d.key}`) || 'inicio-senal';
    } catch {
      return 'inicio-senal';
    }
  });
  const [devotionStep, setDevotionStep] = useState<string>(() => {
    if (initialLocation.view === 'rosario') return 'pentecostes-1';
    if (initialLocation.view === 'propias' && initialLocation.customId) {
      return `${initialLocation.customId}-0`;
    }
    return getDefaultDevotionStep(initialLocation.view);
  });
  const [navVisible, setNavVisible] = useState(true);
  const scrollStateRef = useRef({ lastY: 0, accum: 0, suppressUntil: 0 });
  const customPrayersRef = useRef(customPrayers);
  customPrayersRef.current = customPrayers;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.getElementById('theme-color-meta');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f9f8f5' : '#000000');
    }
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) {
      metaScheme.setAttribute('content', theme === 'light' ? 'light' : 'dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignorar
    }
  }, [theme]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
      if (e.key === CUSTOM_PRAYERS_STORAGE_KEY) {
        const next = loadCustomPrayers();
        setCustomPrayers(next);
        setSelectedCustomId((prev) =>
          prev && next.some((p) => p.id === prev) ? prev : null,
        );
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    const activeTarget =
      activePrayer === 'propias' && selectedCustomId ? selectedCustomId : activePrayer;
    try {
      localStorage.setItem(ACTIVE_PRAYER_STORAGE_KEY, activeTarget);
    } catch {
      // ignorar
    }
    const targetHash = `#${activeTarget}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activePrayer, selectedCustomId]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashLocation();
      if (!next) return;
      if (next.customId) {
        const exists = customPrayersRef.current.some((p) => p.id === next.customId);
        setActivePrayer('propias');
        setSelectedCustomId(exists ? next.customId : null);
        setDevotionStep(exists ? `${next.customId}-0` : '');
        return;
      }
      setActivePrayer(next.view);
      setSelectedCustomId(null);
      if (next.view !== 'rosario') {
        setDevotionStep(getDefaultDevotionStep(next.view));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const check = () => {
      const next = getTodayRosary();
      setToday((prev) => {
        if (prev.key === next.key) return prev;
        purgeOtherDays(next.key);
        setRosaryStep('inicio-senal');
        return next;
      });
    };
    const id = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${today.key}`, rosaryStep);
    } catch {
      // ignorar
    }
  }, [today.key, rosaryStep]);

  useEffect(() => {
    if (activePrayer === 'rosario' && rosaryStep && rosaryStep !== 'inicio-senal') {
      const savedEl = document.querySelector<HTMLElement>(`[data-step="${rosaryStep}"]`);
      if (savedEl) {
        savedEl.scrollIntoView({ block: 'center' });
      }
    }
    // Solo al montar la aplicación para retomar el progreso del día en el Rosario
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let ticking = false;
    scrollStateRef.current.lastY = Math.max(0, window.scrollY);
    scrollStateRef.current.accum = 0;

    const updateOnScroll = () => {
      ticking = false;

      const y = Math.max(0, window.scrollY);
      const atBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 24;
      const state = scrollStateRef.current;

      if (Date.now() < state.suppressUntil) {
        state.lastY = y;
        state.accum = 0;
      } else if (y <= 120) {
        setNavVisible(true);
        state.lastY = y;
        state.accum = 0;
      } else {
        const dy = y - state.lastY;
        state.accum = dy * state.accum >= 0 ? state.accum + dy : dy;
        state.lastY = y;

        if (state.accum > 28 && !atBottom) {
          setNavVisible(false);
        } else if (state.accum < -18) {
          setNavVisible(true);
        }
      }

      const blocks = Array.from(document.querySelectorAll<HTMLElement>('[data-step]'));
      if (blocks.length === 0) return;

      let chosen: string | undefined;

      if (y <= 16) {
        chosen = blocks[0].dataset.step;
      } else if (atBottom) {
        chosen = blocks[blocks.length - 1].dataset.step;
      } else {
        const focusY = window.innerHeight * 0.36;
        let best = blocks[0];
        let bestDist = Infinity;

        for (const el of blocks) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= focusY && rect.bottom >= focusY) {
            best = el;
            break;
          }
          const dist = Math.min(Math.abs(rect.top - focusY), Math.abs(rect.bottom - focusY));
          if (dist < bestDist) {
            bestDist = dist;
            best = el;
          }
        }
        chosen = best.dataset.step;
      }

      if (!chosen) return;

      if (activePrayer === 'rosario') {
        if (
          chosen.startsWith('inicio-') ||
          chosen.startsWith('misterio-') ||
          chosen === 'final'
        ) {
          setRosaryStep(chosen);
        }
      } else {
        setDevotionStep(chosen);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activePrayer, selectedCustomId]);

  const selectPrayer = (next: PrayerViewId) => {
    setNavVisible(true);
    scrollStateRef.current.suppressUntil = Date.now() + 450;

    if (next === activePrayer) {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }

    setActivePrayer(next);

    if (next === 'propias') {
      setSelectedCustomId(null);
      setDevotionStep('');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    setSelectedCustomId(null);

    if (next !== 'rosario') {
      setDevotionStep(getDefaultDevotionStep(next));
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    window.requestAnimationFrame(() => {
      if (rosaryStep && rosaryStep !== 'inicio-senal') {
        const savedEl = document.querySelector<HTMLElement>(`[data-step="${rosaryStep}"]`);
        if (savedEl) {
          savedEl.scrollIntoView({ block: 'center' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  const handleAddCustomDrafts = (
    drafts: CustomPrayerDraft[],
  ): { ok: true; added: CustomPrayer[] } | { ok: false; error: string } => {
    const added = materializeDrafts(drafts, customPrayers);
    const nextList = [...added, ...customPrayers];
    const saved = saveCustomPrayers(nextList);
    if (!saved.ok) {
      return saved;
    }
    setCustomPrayers(nextList);
    return { ok: true, added };
  };

  const handleDeleteCustomPrayer = (id: string) => {
    const nextList = customPrayers.filter((p) => p.id !== id);
    saveCustomPrayers(nextList);
    setCustomPrayers(nextList);
    if (selectedCustomId === id) {
      setSelectedCustomId(null);
      setDevotionStep('');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenCustomPrayer = (id: string) => {
    setNavVisible(true);
    scrollStateRef.current.suppressUntil = Date.now() + 450;
    setSelectedCustomId(id);
    setDevotionStep(`${id}-0`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToCustomLibrary = () => {
    setNavVisible(true);
    scrollStateRef.current.suppressUntil = Date.now() + 450;
    setSelectedCustomId(null);
    setDevotionStep('');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeCustomPrayer =
    activePrayer === 'propias' && selectedCustomId
      ? (customPrayers.find((p) => p.id === selectedCustomId) ?? null)
      : null;

  const activeNavItem = PRAYER_NAV_ITEMS.find((item) => item.id === activePrayer)!;
  const headerSubtitle =
    activePrayer === 'rosario'
      ? today.label
      : activeCustomPrayer
        ? (activeCustomPrayer.subtitle ??
          (activeCustomPrayer.kind === 'letania' ? 'Letanía propia' : 'Oración propia'))
        : activeNavItem.subtitle;
  const headerTitle =
    activePrayer === 'rosario'
      ? today.set.title
      : activeCustomPrayer
        ? activeCustomPrayer.title
        : activeNavItem.title;

  return (
    <main className="mx-auto w-full max-w-[38rem] px-5 pb-24 pt-8 sm:px-6 sm:pt-12">
      <header className="pb-5 pt-1 text-center">
        <div className="mb-3 flex items-center justify-end">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>

        <div className="mx-auto mb-3 flex flex-col items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-accent/80"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M12 3v18M6.5 8.5h11" />
          </svg>
          <p className="mt-2 font-sans text-[0.625rem] uppercase tracking-[0.38em] text-accent">
            Veni
          </p>
        </div>

        <p className="font-serif text-[0.95rem] italic text-muted">{headerSubtitle}</p>
        <h1 className="mt-1 font-serif text-[1.15rem] font-normal tracking-wide text-ink [overflow-wrap:anywhere]">
          {headerTitle}
        </h1>
      </header>

      <PrayerSwitcher
        activePrayer={activePrayer}
        visible={navVisible}
        onReveal={() => setNavVisible(true)}
        onSelect={selectPrayer}
      />

      <div
        key={activeCustomPrayer ? activeCustomPrayer.id : activePrayer}
        role="tabpanel"
        id={`panel-${activePrayer}`}
        aria-labelledby={`tab-${activePrayer}`}
        className="prayer-panel"
      >
        {activePrayer === 'rosario' && (
          <RosaryView
            mysteries={today.set.mysteries}
            activeStep={rosaryStep}
            onSelectStep={setRosaryStep}
          />
        )}
        {activePrayer === 'pentecostes' && (
          <PentecostView activeStep={devotionStep} onSelectStep={setDevotionStep} />
        )}
        {activePrayer === 'humildad' && (
          <HumilityLitanyView activeStep={devotionStep} onSelectStep={setDevotionStep} />
        )}
        {activePrayer === 'propias' && activeCustomPrayer && (
          <CustomPrayerReaderView
            prayer={activeCustomPrayer}
            activeStep={devotionStep}
            onSelectStep={setDevotionStep}
            onBack={handleBackToCustomLibrary}
            onDelete={handleDeleteCustomPrayer}
          />
        )}
        {activePrayer === 'propias' && !activeCustomPrayer && (
          <CustomPrayersLibraryView
            prayers={customPrayers}
            onOpenPrayer={handleOpenCustomPrayer}
            onAddDrafts={handleAddCustomDrafts}
            onDeletePrayer={handleDeleteCustomPrayer}
          />
        )}
      </div>

      <OtherPrayersFooter
        activePrayer={activePrayer}
        todayTitle={today.set.title}
        customCount={customPrayers.length}
        onSelect={selectPrayer}
      />

      <footer className="mt-14 border-t border-line/50 pt-6 text-center">
        <div className="flex items-center justify-center">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        <p className="mt-3 font-sans text-[0.625rem] uppercase tracking-[0.25em] text-muted">
          A.M.D.G.
        </p>
      </footer>
    </main>
  );
}

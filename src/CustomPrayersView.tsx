import { useId, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  ALLOWED_EXTENSIONS,
  MAX_CUSTOM_PRAYERS,
  MAX_FILE_SIZE_BYTES,
  MAX_SUBTITLE_LENGTH,
  MAX_TITLE_LENGTH,
  buildExportPayload,
  buildTemplatePayload,
  downloadJsonFile,
  parsePrayerContent,
  parsePrayerFile,
  type CustomPrayer,
  type CustomPrayerDraft,
  type CustomPrayerKind,
  type CustomPrayerSection,
  type ImportFormat,
} from './customPrayers';

interface PendingImport {
  drafts: CustomPrayerDraft[];
  sourceLabel: string;
  format: ImportFormat;
  warnings: string[];
}

function SectionHeading({ id, children }: { id: string; children: string }) {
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

function countPrayerItems(prayer: CustomPrayer | CustomPrayerDraft): string {
  const sections = prayer.sections.length;
  const paragraphs = prayer.sections.reduce((sum, s) => sum + s.paragraphs.length, 0);
  if (prayer.kind === 'letania') {
    return sections === 1 ? `${paragraphs} invocaciones` : `${sections} bloques · ${paragraphs} invocaciones`;
  }
  return sections === 1
    ? `${paragraphs} ${paragraphs === 1 ? 'párrafo' : 'párrafos'}`
    : `${sections} secciones`;
}

function CustomSectionCard({
  section,
  step,
  isActive,
  onSelect,
}: {
  section: CustomPrayerSection;
  step: string;
  isActive: boolean;
  onSelect: () => void;
}) {
  const isLitany = Boolean(section.response);

  return (
    <article
      data-step={step}
      data-active={isActive}
      onClick={onSelect}
      className={`rounded-xl border px-5 py-5 transition-colors duration-300 sm:px-7 sm:py-6 ${
        isActive ? 'border-accent/65 bg-elevated' : 'border-line/70 bg-surface'
      }`}
    >
      {(section.title || section.response) && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          {section.title && (
            <h3 className="font-serif text-[1.15rem] font-normal tracking-wide text-accent">
              {section.title}
            </h3>
          )}
          {section.response && (
            <span className="font-serif text-sm italic text-muted">
              Se repite: «{section.response.replace(/\.$/, '')}»
            </span>
          )}
        </div>
      )}

      {isLitany ? (
        <ul className={`divide-y divide-line/50 ${section.title || section.response ? 'mt-4' : ''}`}>
          {section.paragraphs.map((item, idx) => (
            <li
              key={`${step}-${idx}`}
              className="whitespace-pre-line py-2.5 text-[1.1rem] leading-[1.68] text-ink first:pt-0 last:pb-0 [overflow-wrap:anywhere]"
            >
              <span>{item}</span>
              {idx === 0 && section.response && (
                <span className="ml-1.5 font-serif italic text-accent/90">{section.response}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div
          className={`space-y-3.5 text-[1.125rem] leading-[1.82] text-ink ${
            section.title ? 'mt-3' : ''
          }`}
        >
          {section.paragraphs.map((p, idx) => (
            <p key={`${step}-${idx}`} className="whitespace-pre-line [overflow-wrap:anywhere]">
              {p}
            </p>
          ))}
        </div>
      )}
    </article>
  );
}

export function CustomPrayerReaderView({
  prayer,
  activeStep,
  onSelectStep,
  onBack,
  onDelete,
}: {
  prayer: CustomPrayer;
  activeStep: string;
  onSelectStep: (step: string) => void;
  onBack: () => void;
  onDelete: (id: string) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <section aria-labelledby={`custom-title-${prayer.id}`} className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-1.5 font-sans text-xs tracking-wider text-muted transition-colors duration-200 hover:text-accent"
        >
          <span aria-hidden="true">←</span>
          <span>Mis oraciones</span>
        </button>

        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="font-sans text-[0.7rem] text-muted">¿Eliminar?</span>
            <button
              type="button"
              onClick={() => onDelete(prayer.id)}
              className="min-h-[36px] rounded-full border border-accent/70 bg-elevated px-3 font-sans text-[0.7rem] font-medium text-accent transition-colors hover:bg-accent hover:text-bg"
            >
              Sí, eliminar
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-[36px] rounded-full border border-line/80 px-3 font-sans text-[0.7rem] text-muted transition-colors hover:text-ink"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-[40px] font-sans text-xs tracking-wider text-muted transition-colors duration-200 hover:text-ink"
          >
            Eliminar
          </button>
        )}
      </div>

      <div className="mt-4">
        <SectionHeading id={`custom-title-${prayer.id}`}>
          {prayer.kind === 'letania' ? 'Letanía propia' : 'Oración propia'}
        </SectionHeading>
      </div>

      <div className="mt-5 space-y-4">
        {prayer.sections.map((section, idx) => {
          const step = `${prayer.id}-${idx}`;
          return (
            <CustomSectionCard
              key={step}
              section={section}
              step={step}
              isActive={activeStep === step}
              onSelect={() => onSelectStep(step)}
            />
          );
        })}
      </div>
    </section>
  );
}

export function CustomPrayersLibraryView({
  prayers,
  onOpenPrayer,
  onAddDrafts,
  onDeletePrayer,
}: {
  prayers: CustomPrayer[];
  onOpenPrayer: (id: string) => void;
  onAddDrafts: (drafts: CustomPrayerDraft[]) => { ok: true; added: CustomPrayer[] } | { ok: false; error: string };
  onDeletePrayer: (id: string) => void;
}) {
  const fileInputId = useId();
  const titleInputId = useId();
  const subtitleInputId = useId();
  const pasteTitleId = useId();
  const pasteTextId = useId();
  const pasteFormatId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingImport | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [showPasteForm, setShowPasteForm] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [pasteFormat, setPasteFormat] = useState<ImportFormat>('txt');

  const remainingSlots = Math.max(0, MAX_CUSTOM_PRAYERS - prayers.length);

  const processFile = async (file: File) => {
    setError(null);
    setNotice(null);

    if (remainingSlots === 0) {
      setError(`Has alcanzado el límite de ${MAX_CUSTOM_PRAYERS} oraciones guardadas.`);
      return;
    }

    const result = await parsePrayerFile(file);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (result.drafts.length > remainingSlots) {
      setError(
        `El archivo contiene ${result.drafts.length} oraciones, pero solo quedan ${remainingSlots} huecos disponibles (máximo ${MAX_CUSTOM_PRAYERS}).`,
      );
      return;
    }

    setPending({
      drafts: result.drafts,
      sourceLabel: file.name,
      format: result.format,
      warnings: result.warnings,
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processFile(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handlePasteSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (remainingSlots === 0) {
      setError(`Has alcanzado el límite de ${MAX_CUSTOM_PRAYERS} oraciones guardadas.`);
      return;
    }

    const result = parsePrayerContent(
      pasteText,
      pasteFormat,
      pasteTitle.trim() || 'Oración propia',
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (result.drafts.length > remainingSlots) {
      setError(
        `El contenido tiene ${result.drafts.length} oraciones, pero solo quedan ${remainingSlots} huecos disponibles.`,
      );
      return;
    }

    const drafts =
      result.drafts.length === 1 && pasteTitle.trim() && pasteFormat !== 'json'
        ? [{ ...result.drafts[0], title: pasteTitle.trim().slice(0, MAX_TITLE_LENGTH) }]
        : result.drafts;

    setPending({
      drafts,
      sourceLabel: 'Texto pegado',
      format: result.format,
      warnings: result.warnings,
    });
  };

  const handleUpdatePendingMeta = (patch: Partial<Pick<CustomPrayerDraft, 'title' | 'subtitle' | 'kind'>>) => {
    setPending((prev) => {
      if (!prev || prev.drafts.length !== 1) return prev;
      return {
        ...prev,
        drafts: [{ ...prev.drafts[0], ...patch }],
      };
    });
  };

  const handleConfirmSave = () => {
    if (!pending) return;
    setError(null);

    const cleanedDrafts = pending.drafts.map((draft) => ({
      ...draft,
      title: draft.title.trim().slice(0, MAX_TITLE_LENGTH) || 'Oración propia',
      subtitle: draft.subtitle?.trim().slice(0, MAX_SUBTITLE_LENGTH) || undefined,
    }));

    const saved = onAddDrafts(cleanedDrafts);
    if (!saved.ok) {
      setError(saved.error);
      return;
    }

    const count = saved.added.length;
    setPending(null);
    setShowPasteForm(false);
    setPasteTitle('');
    setPasteText('');
    setNotice(
      count === 1
        ? `Guardada «${saved.added[0].title}» en este dispositivo.`
        : `Guardadas ${count} oraciones en este dispositivo.`,
    );
  };

  const handleDelete = (id: string) => {
    onDeletePrayer(id);
    setConfirmDeleteId(null);
    setNotice('Oración eliminada.');
    setError(null);
  };

  const singleDraft = pending && pending.drafts.length === 1 ? pending.drafts[0] : null;
  const maxKb = Math.round(MAX_FILE_SIZE_BYTES / 1024);

  return (
    <>
      <section aria-labelledby="mis-oraciones-lista" className="mt-10">
        <SectionHeading id="mis-oraciones-lista">Tus oraciones guardadas</SectionHeading>

        {prayers.length === 0 ? (
          <div className="mt-5 rounded-xl border border-line/70 bg-surface px-5 py-7 text-center sm:px-7">
            <p className="font-serif text-[1.05rem] italic text-ink/90">
              Aún no has añadido ninguna oración propia.
            </p>
            <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
              Todo se guarda únicamente en tu dispositivo, sin cuentas ni servidores externos.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {prayers.map((prayer) => {
              const isConfirming = confirmDeleteId === prayer.id;
              return (
                <article
                  key={prayer.id}
                  className="rounded-xl border border-line/70 bg-surface px-5 py-4 transition-colors duration-200 hover:border-accent/55 sm:px-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenPrayer(prayer.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-sans text-[0.6rem] uppercase tracking-[0.26em] text-accent">
                          {prayer.kind === 'letania' ? 'Letanía' : 'Oración'}
                        </span>
                        <span className="font-sans text-[0.65rem] text-muted">
                          · {countPrayerItems(prayer)}
                        </span>
                      </div>
                      <h3 className="mt-1 font-serif text-[1.1rem] font-normal leading-snug text-ink [overflow-wrap:anywhere]">
                        {prayer.title}
                      </h3>
                      {prayer.subtitle && (
                        <p className="mt-0.5 font-serif text-sm italic text-muted [overflow-wrap:anywhere]">
                          {prayer.subtitle}
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenPrayer(prayer.id)}
                      aria-label={`Leer ${prayer.title}`}
                      className="mt-1 shrink-0 font-sans text-xs tracking-wider text-accent hover:underline"
                    >
                      Leer →
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-line/50 pt-2.5">
                    {isConfirming ? (
                      <>
                        <span className="font-sans text-[0.68rem] text-muted">¿Eliminar?</span>
                        <button
                          type="button"
                          onClick={() => handleDelete(prayer.id)}
                          className="min-h-[32px] rounded-full border border-accent/70 bg-elevated px-2.5 font-sans text-[0.68rem] font-medium text-accent transition-colors hover:bg-accent hover:text-bg"
                        >
                          Sí, eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[32px] rounded-full border border-line/80 px-2.5 font-sans text-[0.68rem] text-muted transition-colors hover:text-ink"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(prayer.id)}
                        className="min-h-[32px] font-sans text-[0.68rem] tracking-wide text-muted transition-colors hover:text-ink"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="anadir-oracion" className="mt-12">
        <SectionHeading id="anadir-oracion">Añadir oración</SectionHeading>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-accent/70 bg-elevated px-4 py-3 font-sans text-xs leading-relaxed text-ink"
          >
            <span className="font-medium text-accent">No se pudo importar: </span>
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-line/80 bg-surface px-4 py-3 font-sans text-xs leading-relaxed text-accent"
          >
            {notice}
          </div>
        )}

        {pending ? (
          <div className="mt-5 rounded-xl border border-accent/65 bg-elevated px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-sans text-[0.65rem] uppercase tracking-[0.26em] text-accent">
                Vista previa · .{pending.format}
              </span>
              <span className="font-sans text-[0.7rem] text-muted truncate max-w-[14rem]">
                {pending.sourceLabel}
              </span>
            </div>

            {pending.warnings.length > 0 && (
              <ul className="mt-3 space-y-1 rounded-lg border border-line/70 bg-surface px-3.5 py-2.5 font-sans text-xs text-muted">
                {pending.warnings.map((w) => (
                  <li key={w}>· {w}</li>
                ))}
              </ul>
            )}

            {singleDraft ? (
              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor={titleInputId}
                    className="block font-sans text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                  >
                    Título
                  </label>
                  <input
                    id={titleInputId}
                    type="text"
                    maxLength={MAX_TITLE_LENGTH}
                    value={singleDraft.title}
                    onChange={(e) => handleUpdatePendingMeta({ title: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-line/90 bg-bg px-3 py-2 font-serif text-[1rem] text-ink focus:border-accent/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={subtitleInputId}
                    className="block font-sans text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                  >
                    Subtítulo o autor (opcional)
                  </label>
                  <input
                    id={subtitleInputId}
                    type="text"
                    maxLength={MAX_SUBTITLE_LENGTH}
                    value={singleDraft.subtitle ?? ''}
                    onChange={(e) => handleUpdatePendingMeta({ subtitle: e.target.value })}
                    placeholder="Ej: San Ignacio de Loyola"
                    className="mt-1.5 w-full rounded-lg border border-line/90 bg-bg px-3 py-2 font-serif text-[0.95rem] text-ink placeholder:text-muted/60 focus:border-accent/70 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-sans text-[0.68rem] uppercase tracking-[0.2em] text-muted mr-1">
                    Estilo:
                  </span>
                  {(['oracion', 'letania'] as readonly CustomPrayerKind[]).map((kindOption) => {
                    const selected = singleDraft.kind === kindOption;
                    return (
                      <button
                        key={kindOption}
                        type="button"
                        onClick={() => handleUpdatePendingMeta({ kind: kindOption })}
                        className={`min-h-[34px] rounded-full border px-3 font-sans text-xs transition-colors ${
                          selected
                            ? 'border-accent/70 bg-surface font-medium text-accent'
                            : 'border-line/70 text-muted hover:text-ink'
                        }`}
                      >
                        {kindOption === 'letania' ? 'Letanía' : 'Oración'}
                      </button>
                    );
                  })}
                </div>

                <div className="max-h-56 space-y-3 overflow-y-auto rounded-lg border border-line/70 bg-bg p-4">
                  <p className="font-sans text-[0.65rem] uppercase tracking-[0.22em] text-muted">
                    {countPrayerItems(singleDraft)}
                  </p>
                  {singleDraft.sections.slice(0, 3).map((section, sIdx) => (
                    <div key={`prev-${sIdx}`} className="space-y-2">
                      {section.title && (
                        <p className="font-serif text-sm text-accent">{section.title}</p>
                      )}
                      {section.response && (
                        <p className="font-serif text-xs italic text-muted">
                          Se repite: «{section.response}»
                        </p>
                      )}
                      {section.paragraphs.slice(0, 4).map((p, pIdx) => (
                        <p
                          key={`prev-${sIdx}-${pIdx}`}
                          className="whitespace-pre-line font-serif text-[0.95rem] leading-relaxed text-ink/90 [overflow-wrap:anywhere]"
                        >
                          {p}
                        </p>
                      ))}
                      {section.paragraphs.length > 4 && (
                        <p className="font-sans text-[0.7rem] italic text-muted">
                          … y {section.paragraphs.length - 4} más en esta sección.
                        </p>
                      )}
                    </div>
                  ))}
                  {singleDraft.sections.length > 3 && (
                    <p className="font-sans text-[0.7rem] italic text-muted">
                      … y {singleDraft.sections.length - 3} secciones más.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <p className="font-serif text-[1rem] text-ink">
                  Se importarán <strong className="font-normal text-accent">{pending.drafts.length}</strong> oraciones:
                </p>
                <ul className="max-h-52 divide-y divide-line/50 overflow-y-auto rounded-lg border border-line/70 bg-bg px-4 py-1">
                  {pending.drafts.map((d, idx) => (
                    <li key={`multi-${idx}`} className="py-2.5">
                      <p className="font-serif text-[0.98rem] text-ink [overflow-wrap:anywhere]">
                        {d.title}
                      </p>
                      <p className="font-sans text-[0.68rem] text-muted">
                        {d.kind === 'letania' ? 'Letanía' : 'Oración'} · {countPrayerItems(d)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleConfirmSave}
                className="min-h-[42px] rounded-full border border-accent bg-accent px-5 font-sans text-xs font-medium tracking-wide text-bg transition-opacity hover:opacity-90 active:scale-[0.98]"
              >
                {pending.drafts.length === 1 ? 'Guardar en Veni' : `Guardar ${pending.drafts.length} oraciones`}
              </button>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="min-h-[42px] rounded-full border border-line/80 px-4 font-sans text-xs tracking-wide text-muted transition-colors hover:text-ink"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-xl border border-dashed px-5 py-7 text-center transition-colors duration-200 sm:px-7 ${
                isDragging
                  ? 'border-accent bg-elevated'
                  : 'border-line/90 bg-surface hover:border-accent/55'
              }`}
            >
              <input
                ref={fileInputRef}
                id={fileInputId}
                type="file"
                accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(',') + ',text/plain,text/markdown,application/json'}
                onChange={handleFileChange}
                className="sr-only"
              />

              <p className="font-serif text-[1.05rem] text-ink">
                Sube un archivo <span className="text-accent">.txt</span>,{' '}
                <span className="text-accent">.md</span> o{' '}
                <span className="text-accent">.json</span>
              </p>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-muted">
                Arrástralo aquí o elígelo desde tu dispositivo (máx. {maxKb} KB · {remainingSlots}{' '}
                {remainingSlots === 1 ? 'hueco libre' : 'huecos libres'}).
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={remainingSlots === 0}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[42px] rounded-full border border-accent/70 bg-elevated px-5 font-sans text-xs font-medium tracking-wide text-accent transition-colors hover:border-accent hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Elegir archivo
                </button>
                <button
                  type="button"
                  disabled={remainingSlots === 0}
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setShowPasteForm((prev) => !prev);
                  }}
                  className="min-h-[42px] rounded-full border border-line/80 px-4 font-sans text-xs tracking-wide text-muted transition-colors hover:border-accent/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {showPasteForm ? 'Ocultar editor' : 'Pegar o escribir'}
                </button>
              </div>
            </div>

            {showPasteForm && (
              <form
                onSubmit={handlePasteSubmit}
                className="space-y-4 rounded-xl border border-line/80 bg-surface px-5 py-5 sm:px-6"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label
                      htmlFor={pasteTitleId}
                      className="block font-sans text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                    >
                      Título
                    </label>
                    <input
                      id={pasteTitleId}
                      type="text"
                      maxLength={MAX_TITLE_LENGTH}
                      value={pasteTitle}
                      onChange={(e) => setPasteTitle(e.target.value)}
                      placeholder="Ej: Oración de la mañana"
                      className="mt-1.5 w-full rounded-lg border border-line/90 bg-bg px-3 py-2 font-serif text-[1rem] text-ink placeholder:text-muted/60 focus:border-accent/70 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={pasteFormatId}
                      className="block font-sans text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                    >
                      Formato
                    </label>
                    <select
                      id={pasteFormatId}
                      value={pasteFormat}
                      onChange={(e) => setPasteFormat(e.target.value as ImportFormat)}
                      className="mt-1.5 w-full rounded-lg border border-line/90 bg-bg px-3 py-2 font-sans text-xs text-ink focus:border-accent/70 focus:outline-none sm:h-[42px]"
                    >
                      <option value="txt">Texto (.txt)</option>
                      <option value="md">Markdown (.md)</option>
                      <option value="json">JSON (.json)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={pasteTextId}
                    className="block font-sans text-[0.68rem] uppercase tracking-[0.2em] text-muted"
                  >
                    Texto de la oración
                  </label>
                  <textarea
                    id={pasteTextId}
                    rows={6}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder="Separa los párrafos o estrofas con una línea en blanco."
                    className="mt-1.5 w-full rounded-lg border border-line/90 bg-bg px-3 py-2.5 font-serif text-[0.98rem] leading-relaxed text-ink placeholder:text-muted/60 focus:border-accent/70 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-full border border-accent/70 bg-elevated px-5 font-sans text-xs font-medium tracking-wide text-accent transition-colors hover:bg-accent hover:text-bg"
                  >
                    Previsualizar
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPasteForm(false)}
                    className="min-h-[40px] rounded-full border border-line/80 px-4 font-sans text-xs tracking-wide text-muted transition-colors hover:text-ink"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1">
              <button
                type="button"
                onClick={() => downloadJsonFile('veni-plantilla-oracion.json', buildTemplatePayload())}
                className="font-sans text-[0.72rem] tracking-wide text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                Descargar plantilla .json
              </button>
              {prayers.length > 0 && (
                <button
                  type="button"
                  onClick={() => downloadJsonFile('veni-mis-oraciones.json', buildExportPayload(prayers))}
                  className="font-sans text-[0.72rem] tracking-wide text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
                >
                  Exportar copia (.json)
                </button>
              )}
            </div>

            <details className="rounded-xl border border-line/60 bg-surface px-5 py-3.5 text-left">
              <summary className="cursor-pointer list-none font-sans text-xs tracking-wide text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                Formatos admitidos y seguridad ↓
              </summary>
              <div className="mt-3 space-y-2.5 border-t border-line/50 pt-3 font-sans text-xs leading-relaxed text-muted">
                <p>
                  <strong className="font-medium text-ink">.txt (texto plano):</strong> cada bloque
                  separado por una línea en blanco se muestra como párrafo o estrofa respetando los
                  saltos de línea.
                </p>
                <p>
                  <strong className="font-medium text-ink">.md (Markdown):</strong>{' '}
                  <code className="text-accent"># Título</code> define el nombre,{' '}
                  <code className="text-accent">&gt; Subtítulo</code> añade un subtítulo opcional y{' '}
                  <code className="text-accent">## Sección</code> divide la oración en tarjetas. El
                  HTML incrustado nunca se ejecuta.
                </p>
                <p>
                  <strong className="font-medium text-ink">.json (estructurado):</strong> permite
                  subir una o varias oraciones a la vez, además de letanías con campo{' '}
                  <code className="text-accent">"response"</code>. Ideal para copias de seguridad o
                  compartir.
                </p>
                <p className="text-[0.7rem] text-muted/85">
                  No se admiten archivos .pdf, .docx ni .html para mantener Veni ligero, offline,
                  seguro y fiel a su tipografía de lectura.
                </p>
              </div>
            </details>
          </div>
        )}
      </section>
    </>
  );
}

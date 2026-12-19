export type CustomPrayerKind = 'oracion' | 'letania';
export type ImportFormat = 'txt' | 'md' | 'json';

export interface CustomPrayerSection {
  title?: string;
  response?: string;
  paragraphs: string[];
}

export interface CustomPrayer {
  id: string;
  title: string;
  subtitle?: string;
  kind: CustomPrayerKind;
  sections: CustomPrayerSection[];
  createdAt: string;
}

export interface CustomPrayerDraft {
  title: string;
  subtitle?: string;
  kind: CustomPrayerKind;
  sections: CustomPrayerSection[];
}

export type ParseResult =
  | { ok: true; drafts: CustomPrayerDraft[]; format: ImportFormat; warnings: string[] }
  | { ok: false; error: string };

export const CUSTOM_PRAYERS_STORAGE_KEY = 'veni:custom-prayers';
export const CUSTOM_PRAYER_ID_PATTERN = /^custom-[a-z0-9-]+$/;

export const MAX_FILE_SIZE_BYTES = 200 * 1024;
export const MAX_CUSTOM_PRAYERS = 30;
export const MAX_SECTIONS = 40;
export const MAX_PARAGRAPHS_PER_SECTION = 120;
export const MAX_TITLE_LENGTH = 80;
export const MAX_SUBTITLE_LENGTH = 100;
export const MAX_SECTION_TITLE_LENGTH = 80;
export const MAX_RESPONSE_LENGTH = 160;
export const MAX_PARAGRAPH_LENGTH = 4000;

export const ALLOWED_EXTENSIONS: readonly ImportFormat[] = ['txt', 'md', 'json'];

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeText(raw: string): string {
  // Elimina BOM, normaliza saltos de línea y quita caracteres de control no imprimibles (salvo \n y \t).
  let out = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  let cleaned = '';
  for (let i = 0; i < out.length; i += 1) {
    const code = out.charCodeAt(i);
    if (code === 9 || code === 10 || (code >= 32 && code !== 127)) {
      cleaned += out[i];
    }
  }
  return cleaned;
}

function normalizeInline(value: string, maxLength: number): string {
  const collapsed = sanitizeText(value).replace(/\s+/g, ' ').trim();
  return collapsed.slice(0, maxLength);
}

function normalizeBlock(value: string, maxLength: number): string {
  const lines = sanitizeText(value)
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''));
  return lines.join('\n').trim().slice(0, maxLength);
}

function splitLongText(text: string, maxLength: number): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLength) return [trimmed];

  const chunks: string[] = [];
  const lines = trimmed.split('\n');
  let current = '';

  const pushChunk = (part: string) => {
    const value = part.trim();
    if (value) chunks.push(value);
  };

  for (const line of lines) {
    if (line.length > maxLength) {
      if (current) {
        pushChunk(current);
        current = '';
      }
      let start = 0;
      while (start < line.length) {
        let end = Math.min(start + maxLength, line.length);
        if (end < line.length) {
          const lastSpace = line.lastIndexOf(' ', end);
          if (lastSpace > start + maxLength * 0.5) {
            end = lastSpace;
          }
        }
        pushChunk(line.slice(start, end));
        start = end;
      }
      continue;
    }

    const candidate = current ? `${current}\n${line}` : line;
    if (candidate.length > maxLength) {
      pushChunk(current);
      current = line;
    } else {
      current = candidate;
    }
  }

  if (current) pushChunk(current);
  return chunks;
}

function stripSimpleMarkdown(line: string): string {
  return line
    .replace(/\[([^\]]+)\]\((?:https?:\/\/[^)\s]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .trim();
}

export function deriveTitleFromFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() ?? filename;
  const withoutExt = base.replace(/\.(txt|md|json)$/i, '');
  const spaced = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!spaced) return 'Oración propia';
  const capitalized = spaced.charAt(0).toUpperCase() + spaced.slice(1);
  return capitalized.slice(0, MAX_TITLE_LENGTH);
}

export function getFileFormat(filename: string): ImportFormat | null {
  const match = /\.([a-z0-9]+)$/i.exec(filename.trim());
  if (!match) return null;
  const ext = match[1].toLowerCase();
  if (ext === 'txt' || ext === 'md' || ext === 'json') {
    return ext;
  }
  return null;
}

function groupParagraphsIntoSections(
  paragraphs: string[],
  defaultTitle?: string,
  response?: string,
): CustomPrayerSection[] {
  const sections: CustomPrayerSection[] = [];
  for (let i = 0; i < paragraphs.length; i += MAX_PARAGRAPHS_PER_SECTION) {
    const slice = paragraphs.slice(i, i + MAX_PARAGRAPHS_PER_SECTION);
    if (slice.length === 0) continue;
    sections.push({
      title: sections.length === 0 ? defaultTitle : undefined,
      response,
      paragraphs: slice,
    });
  }
  return sections;
}

export function parsePlainTextPrayer(raw: string, fallbackTitle: string): ParseResult {
  const cleaned = sanitizeText(raw).trim();
  if (!cleaned) {
    return { ok: false, error: 'El archivo de texto está vacío.' };
  }

  const rawBlocks = cleaned.split(/\n[ \t]*\n+/);
  const paragraphs: string[] = [];
  for (const block of rawBlocks) {
    const normalized = normalizeBlock(block, MAX_PARAGRAPH_LENGTH * 20);
    if (!normalized) continue;
    paragraphs.push(...splitLongText(normalized, MAX_PARAGRAPH_LENGTH));
  }

  if (paragraphs.length === 0) {
    return { ok: false, error: 'No se encontró texto válido en el archivo.' };
  }

  const sections = groupParagraphsIntoSections(paragraphs);
  if (sections.length > MAX_SECTIONS) {
    return {
      ok: false,
      error: `La oración es demasiado larga (máximo ${MAX_SECTIONS} secciones).`,
    };
  }

  const warnings: string[] = [];
  if (sections.length > 1) {
    warnings.push(`El texto se dividió en ${sections.length} secciones para facilitar la lectura.`);
  }

  return {
    ok: true,
    format: 'txt',
    warnings,
    drafts: [
      {
        title: normalizeInline(fallbackTitle, MAX_TITLE_LENGTH) || 'Oración propia',
        kind: 'oracion',
        sections,
      },
    ],
  };
}

export function parseMarkdownPrayer(raw: string, fallbackTitle: string): ParseResult {
  const cleaned = sanitizeText(raw).trim();
  if (!cleaned) {
    return { ok: false, error: 'El archivo Markdown está vacío.' };
  }

  const lines = cleaned.split('\n');
  let title = '';
  let subtitle: string | undefined;
  const sections: CustomPrayerSection[] = [];
  let currentTitle: string | undefined;
  let currentParagraphs: string[] = [];
  let currentLines: string[] = [];

  const flushParagraph = () => {
    if (currentLines.length === 0) return;
    const joined = currentLines.join('\n').trim();
    currentLines = [];
    if (!joined) return;
    currentParagraphs.push(...splitLongText(joined, MAX_PARAGRAPH_LENGTH));
  };

  const flushSection = () => {
    flushParagraph();
    if (currentParagraphs.length === 0) {
      currentTitle = undefined;
      return;
    }
    sections.push(...groupParagraphsIntoSections(currentParagraphs, currentTitle));
    currentParagraphs = [];
    currentTitle = undefined;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (/^#\s+/.test(trimmed) && !title && sections.length === 0 && currentParagraphs.length === 0 && currentLines.length === 0) {
      title = normalizeInline(stripSimpleMarkdown(trimmed.replace(/^#\s+/, '')), MAX_TITLE_LENGTH);
      continue;
    }

    if (/^#{2,3}\s+/.test(trimmed)) {
      flushSection();
      currentTitle = normalizeInline(
        stripSimpleMarkdown(trimmed.replace(/^#{2,3}\s+/, '')),
        MAX_SECTION_TITLE_LENGTH,
      );
      continue;
    }

    if (/^#{1}\s+/.test(trimmed)) {
      flushSection();
      currentTitle = normalizeInline(
        stripSimpleMarkdown(trimmed.replace(/^#\s+/, '')),
        MAX_SECTION_TITLE_LENGTH,
      );
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
      flushSection();
      continue;
    }

    // Subtítulo opcional si aparece como cita o cursiva justo debajo del título principal
    if (
      !subtitle &&
      title &&
      sections.length === 0 &&
      currentParagraphs.length === 0 &&
      currentLines.length === 0 &&
      !currentTitle &&
      /^>\s+/.test(trimmed)
    ) {
      subtitle = normalizeInline(stripSimpleMarkdown(trimmed.replace(/^>\s+/, '')), MAX_SUBTITLE_LENGTH);
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      currentLines.push(stripSimpleMarkdown(trimmed.replace(/^>\s?/, '')));
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      flushParagraph();
      const item = stripSimpleMarkdown(trimmed.replace(/^[-*+]\s+/, ''));
      if (item) {
        currentParagraphs.push(...splitLongText(item, MAX_PARAGRAPH_LENGTH));
      }
      continue;
    }

    currentLines.push(stripSimpleMarkdown(trimmed));
  }

  flushSection();

  if (sections.length === 0) {
    return { ok: false, error: 'El archivo Markdown no contiene párrafos de oración válidos.' };
  }

  if (sections.length > MAX_SECTIONS) {
    return {
      ok: false,
      error: `La oración supera el máximo permitido de ${MAX_SECTIONS} secciones.`,
    };
  }

  return {
    ok: true,
    format: 'md',
    warnings: [],
    drafts: [
      {
        title: title || normalizeInline(fallbackTitle, MAX_TITLE_LENGTH) || 'Oración propia',
        subtitle,
        kind: 'oracion',
        sections,
      },
    ],
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasForbiddenKeys(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(hasForbiddenKeys);
  }
  if (!isPlainObject(value)) return false;
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key) || hasForbiddenKeys(value[key])) {
      return true;
    }
  }
  return false;
}

function extractStringList(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') return null;
    const normalized = normalizeBlock(item, MAX_PARAGRAPH_LENGTH * 20);
    if (!normalized) continue;
    result.push(...splitLongText(normalized, MAX_PARAGRAPH_LENGTH));
  }
  return result;
}

function validateSectionObject(raw: unknown, label: string): { ok: true; section: CustomPrayerSection } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: `${label}: cada sección debe ser un objeto JSON.` };
  }

  const title =
    typeof raw.title === 'string' && raw.title.trim()
      ? normalizeInline(raw.title, MAX_SECTION_TITLE_LENGTH)
      : undefined;

  const response =
    typeof raw.response === 'string' && raw.response.trim()
      ? normalizeInline(raw.response, MAX_RESPONSE_LENGTH)
      : undefined;

  let paragraphs: string[] | null = null;
  if (raw.paragraphs !== undefined) {
    paragraphs = extractStringList(raw.paragraphs);
  } else if (raw.items !== undefined) {
    paragraphs = extractStringList(raw.items);
  } else if (raw.lines !== undefined) {
    paragraphs = extractStringList(raw.lines);
  } else if (typeof raw.text === 'string') {
    const blocks = sanitizeText(raw.text).split(/\n[ \t]*\n+/);
    paragraphs = [];
    for (const block of blocks) {
      const normalized = normalizeBlock(block, MAX_PARAGRAPH_LENGTH * 20);
      if (normalized) paragraphs.push(...splitLongText(normalized, MAX_PARAGRAPH_LENGTH));
    }
  }

  if (!paragraphs || paragraphs.length === 0) {
    return {
      ok: false,
      error: `${label}: cada sección necesita "paragraphs", "items", "lines" o "text" con contenido.`,
    };
  }

  if (paragraphs.length > MAX_PARAGRAPHS_PER_SECTION) {
    return {
      ok: false,
      error: `${label}: una sección supera el máximo de ${MAX_PARAGRAPHS_PER_SECTION} párrafos.`,
    };
  }

  return {
    ok: true,
    section: { title, response, paragraphs },
  };
}

function validatePrayerObject(
  raw: unknown,
  label: string,
): { ok: true; draft: CustomPrayerDraft } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: `${label}: debe ser un objeto JSON con "title" y contenido.` };
  }

  if (typeof raw.title !== 'string' || !raw.title.trim()) {
    return { ok: false, error: `${label}: falta el campo obligatorio "title" (texto).` };
  }

  const title = normalizeInline(raw.title, MAX_TITLE_LENGTH);
  const subtitle =
    typeof raw.subtitle === 'string' && raw.subtitle.trim()
      ? normalizeInline(raw.subtitle, MAX_SUBTITLE_LENGTH)
      : undefined;

  let sections: CustomPrayerSection[] = [];

  if (raw.sections !== undefined) {
    if (!Array.isArray(raw.sections) || raw.sections.length === 0) {
      return { ok: false, error: `${label}: "sections" debe ser un array no vacío.` };
    }
    if (raw.sections.length > MAX_SECTIONS) {
      return { ok: false, error: `${label}: supera el máximo de ${MAX_SECTIONS} secciones.` };
    }
    for (let i = 0; i < raw.sections.length; i += 1) {
      const checked = validateSectionObject(raw.sections[i], `${label}, sección ${i + 1}`);
      if (!checked.ok) return checked;
      sections.push(checked.section);
    }
  } else {
    const shorthand = validateSectionObject(raw, label);
    if (!shorthand.ok) {
      return {
        ok: false,
        error: `${label}: añade "sections", "paragraphs", "items" o "text" con el texto de la oración.`,
      };
    }
    sections = [shorthand.section];
  }

  const hasResponse = sections.some((s) => Boolean(s.response));
  const kind: CustomPrayerKind =
    raw.kind === 'letania' || (raw.kind !== 'oracion' && hasResponse) ? 'letania' : 'oracion';

  return {
    ok: true,
    draft: { title, subtitle, kind, sections },
  };
}

export function parseJsonPrayers(raw: string): ParseResult {
  const cleaned = sanitizeText(raw).trim();
  if (!cleaned) {
    return { ok: false, error: 'El archivo JSON está vacío.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return {
      ok: false,
      error: 'El archivo JSON tiene errores de sintaxis. Comprueba comas, comillas y llaves.',
    };
  }

  if (hasForbiddenKeys(parsed)) {
    return { ok: false, error: 'El archivo JSON contiene claves no permitidas por seguridad.' };
  }

  let candidates: unknown[];
  if (Array.isArray(parsed)) {
    candidates = parsed;
  } else if (isPlainObject(parsed) && Array.isArray(parsed.prayers)) {
    candidates = parsed.prayers;
  } else {
    candidates = [parsed];
  }

  if (candidates.length === 0) {
    return { ok: false, error: 'El archivo JSON no contiene ninguna oración.' };
  }

  if (candidates.length > MAX_CUSTOM_PRAYERS) {
    return {
      ok: false,
      error: `El archivo contiene demasiadas oraciones (máximo ${MAX_CUSTOM_PRAYERS}).`,
    };
  }

  const drafts: CustomPrayerDraft[] = [];
  for (let i = 0; i < candidates.length; i += 1) {
    const label = candidates.length > 1 ? `Oración ${i + 1}` : 'JSON';
    const checked = validatePrayerObject(candidates[i], label);
    if (!checked.ok) return checked;
    drafts.push(checked.draft);
  }

  return {
    ok: true,
    format: 'json',
    warnings: [],
    drafts,
  };
}

export function parsePrayerContent(
  raw: string,
  format: ImportFormat,
  fallbackTitle: string,
): ParseResult {
  if (raw.includes('\0')) {
    return {
      ok: false,
      error: 'El archivo parece ser binario o no está codificado en texto UTF-8.',
    };
  }

  if (format === 'json') {
    return parseJsonPrayers(raw);
  }
  if (format === 'md') {
    return parseMarkdownPrayer(raw, fallbackTitle);
  }
  return parsePlainTextPrayer(raw, fallbackTitle);
}

export async function parsePrayerFile(file: File): Promise<ParseResult> {
  const format = getFileFormat(file.name);
  if (!format) {
    return {
      ok: false,
      error:
        'Formato no admitido. Usa archivos de texto plano (.txt), Markdown (.md) o JSON (.json).',
    };
  }

  if (file.size === 0) {
    return { ok: false, error: 'El archivo está vacío.' };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: `El archivo supera el límite de ${Math.round(MAX_FILE_SIZE_BYTES / 1024)} KB.`,
    };
  }

  let text: string;
  try {
    text = await file.text();
  } catch {
    return { ok: false, error: 'No se pudo leer el archivo seleccionado.' };
  }

  return parsePrayerContent(text, format, deriveTitleFromFilename(file.name));
}

export function createCustomPrayerId(existingIds: Set<string>): string {
  const timePart = Date.now().toString(36);
  let attempt = 0;
  while (attempt < 20) {
    const rand =
      typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
        ? Array.from(crypto.getRandomValues(new Uint8Array(3)))
            .map((b) => b.toString(36))
            .join('')
        : Math.random().toString(36).slice(2, 7);
    const id = `custom-${timePart}-${rand.replace(/[^a-z0-9]/g, '') || attempt}`;
    if (CUSTOM_PRAYER_ID_PATTERN.test(id) && !existingIds.has(id)) {
      return id;
    }
    attempt += 1;
  }
  return `custom-${timePart}-${existingIds.size + 1}`;
}

export function materializeDrafts(
  drafts: CustomPrayerDraft[],
  existing: CustomPrayer[],
): CustomPrayer[] {
  const ids = new Set(existing.map((p) => p.id));
  const now = new Date().toISOString();
  return drafts.map((draft) => {
    const id = createCustomPrayerId(ids);
    ids.add(id);
    return {
      id,
      title: normalizeInline(draft.title, MAX_TITLE_LENGTH) || 'Oración propia',
      subtitle: draft.subtitle
        ? normalizeInline(draft.subtitle, MAX_SUBTITLE_LENGTH) || undefined
        : undefined,
      kind: draft.kind,
      sections: draft.sections,
      createdAt: now,
    };
  });
}

export function loadCustomPrayers(): CustomPrayer[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRAYERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || hasForbiddenKeys(parsed)) return [];

    const valid: CustomPrayer[] = [];
    const seenIds = new Set<string>();

    for (const item of parsed) {
      if (!isPlainObject(item)) continue;
      if (typeof item.id !== 'string' || !CUSTOM_PRAYER_ID_PATTERN.test(item.id)) continue;
      if (seenIds.has(item.id)) continue;

      const checked = validatePrayerObject(item, 'localStorage');
      if (!checked.ok) continue;

      seenIds.add(item.id);
      valid.push({
        id: item.id,
        title: checked.draft.title,
        subtitle: checked.draft.subtitle,
        kind: checked.draft.kind,
        sections: checked.draft.sections,
        createdAt:
          typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
            ? item.createdAt
            : new Date().toISOString(),
      });

      if (valid.length >= MAX_CUSTOM_PRAYERS) break;
    }

    return valid;
  } catch {
    return [];
  }
}

export function saveCustomPrayers(
  prayers: CustomPrayer[],
): { ok: true } | { ok: false; error: string } {
  try {
    localStorage.setItem(CUSTOM_PRAYERS_STORAGE_KEY, JSON.stringify(prayers));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'No se pudo guardar en el almacenamiento local del navegador (espacio insuficiente o modo privado restringido).',
    };
  }
}

export function buildExportPayload(prayers: CustomPrayer[]): string {
  const payload = {
    app: 'Veni',
    version: 1,
    exportedAt: new Date().toISOString(),
    prayers: prayers.map((p) => ({
      title: p.title,
      ...(p.subtitle ? { subtitle: p.subtitle } : {}),
      kind: p.kind,
      sections: p.sections.map((s) => ({
        ...(s.title ? { title: s.title } : {}),
        ...(s.response ? { response: s.response } : {}),
        paragraphs: s.paragraphs,
      })),
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function buildTemplatePayload(): string {
  const example = {
    app: 'Veni',
    version: 1,
    prayers: [
      {
        title: 'Oración de ejemplo',
        subtitle: 'Subtítulo opcional',
        kind: 'oracion',
        sections: [
          {
            title: 'Primera parte',
            paragraphs: [
              'Primer párrafo de tu oración.',
              'Segundo párrafo o estrofa.\nLos saltos de línea se conservan.',
            ],
          },
        ],
      },
      {
        title: 'Letanía de ejemplo',
        subtitle: 'Formato con respuesta repetida',
        kind: 'letania',
        sections: [
          {
            title: 'Invocaciones',
            response: 'Ruega por nosotros.',
            paragraphs: ['Santa María,', 'San José,'],
          },
        ],
      },
    ],
  };
  return JSON.stringify(example, null, 2);
}

export function downloadJsonFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

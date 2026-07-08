/** Parse user form input into spec_turn payload.answers values. */
export function parseSpecFieldValue(field: string, raw: string): unknown | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const lower = field.toLowerCase();
  const arrayNameFields = ['signers', 'holders', 'recipients'];
  const arrayNumberFields = ['weights', 'shares'];

  if (trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed.replace(/'/g, '"'));
    } catch {
      // fall through
    }
  }

  if (arrayNameFields.includes(lower) || lower.endsWith('signers')) {
    if (trimmed.includes(',')) {
      return trimmed.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    }
    return [trimmed.toLowerCase()];
  }

  if (arrayNumberFields.includes(lower)) {
    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n));
    }
  }

  if (trimmed.includes(',') && !lower.includes('name')) {
    const parts = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
    const allNumeric = parts.every((p) => !Number.isNaN(Number(p)));
    if (allNumeric) return parts.map((p) => Number(p));
    return parts;
  }

  if (!Number.isNaN(Number(trimmed))) return Number(trimmed);
  return trimmed;
}

export function buildAnswersFromForm(
  missing: string[],
  values: Record<string, string>,
  suggestedDefault?: Record<string, unknown>,
): Record<string, unknown> {
  const answers: Record<string, unknown> = {};
  for (const key of missing) {
    const raw = values[key];
    if (raw !== undefined && raw !== '') {
      const parsed = parseSpecFieldValue(key, raw);
      if (parsed !== undefined) answers[key] = parsed;
    } else if (suggestedDefault?.[key] !== undefined) {
      answers[key] = suggestedDefault[key];
    }
  }
  return answers;
}

export function buildAllSuggestedAnswers(
  missing: string[],
  suggestedDefault?: Record<string, unknown>,
): Record<string, unknown> {
  const answers: Record<string, unknown> = {};
  if (!suggestedDefault) return answers;
  for (const key of missing) {
    if (suggestedDefault[key] !== undefined) {
      answers[key] = suggestedDefault[key];
    }
  }
  return answers;
}

/** Backend often embeds progress inside message — avoid showing twice in UI. */
export function architectMessageForChat(message: string, progress?: string): string {
  if (!progress?.trim()) return message.trim();
  const lines = message.split('\n').filter((line) => {
    const t = line.trim();
    if (!t) return false;
    if (t === progress.trim()) return false;
    if (t.includes(progress.trim()) && t.length < progress.length + 20) return false;
    return true;
  });
  return lines.join('\n').trim() || message.trim();
}

export function messageAsksForYesConfirm(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('reply yes') ||
    lower.includes('say "yes"') ||
    lower.includes("say 'yes'") ||
    lower.includes('confirm, or tell me')
  );
}

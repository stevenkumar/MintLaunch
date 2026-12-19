/**
 * Template field vocabulary — the shape of `Template.fieldsSchema`
 * (docs/AGENTS.md §3: cross-workspace contract, parsed once here so the API
 * validator and the web editor never disagree about what a field is).
 *
 * `fieldsSchema` is JSON out of the database, so parsing is defensive: every
 * property is narrowed before use, unusable entries are skipped, and the
 * result is always a clean `TemplateField[]` (never `any`).
 */

/** One editable field as declared by `Template.fieldsSchema`. */
export type TemplateField = {
  key: string;
  label?: string;
  type?: string;
  required?: boolean;
  maxLength?: number;
  maxItems?: number;
  options?: string[];
  itemFields?: TemplateField[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Narrow one raw schema entry to `TemplateField`, or `null` when unusable. */
function toTemplateField(raw: unknown): TemplateField | null {
  if (!isRecord(raw) || typeof raw.key !== "string" || raw.key.length === 0) {
    return null;
  }
  const field: TemplateField = { key: raw.key };
  if (typeof raw.label === "string") field.label = raw.label;
  if (typeof raw.type === "string") field.type = raw.type;
  if (raw.required === true) field.required = true;
  if (typeof raw.maxLength === "number") field.maxLength = raw.maxLength;
  if (typeof raw.maxItems === "number") field.maxItems = raw.maxItems;
  if (Array.isArray(raw.options) && raw.options.every((o) => typeof o === "string")) {
    field.options = [...raw.options];
  }
  if (Array.isArray(raw.itemFields)) {
    field.itemFields = raw.itemFields
      .map(toTemplateField)
      .filter((f): f is TemplateField => f !== null);
  }
  return field;
}

/** Parse `Template.fieldsSchema` into a clean field list (empty when unusable). */
export function parseTemplateFields(fieldsSchema: unknown): TemplateField[] {
  if (!isRecord(fieldsSchema) || !Array.isArray(fieldsSchema.fields)) {
    return [];
  }
  return fieldsSchema.fields
    .map(toTemplateField)
    .filter((f): f is TemplateField => f !== null);
}

/**
 * `customData` validation against a template's `fieldsSchema`
 * (docs/AGENTS.md §2: `modules/` — knows about MintLaunch's white-label
 * field vocabulary; nothing here is reusable by another product).
 *
 * Field parsing lives in `@mintlaunch/shared` (`parseTemplateFields`) so the
 * API and the web editor read the schema identically (§3); only the RULES
 * live here. Every value is narrowed before use — no silent `any` (§3).
 *
 * Contract:
 *   - a key ABSENT from `customData` is not validated — the read path fills
 *     it from `Template.defaultData`, so partial updates stay legal;
 *   - a key PRESENT must satisfy its field's rules (type, length, required,
 *     options, list/hours shape);
 *   - keys no field declares pass through untouched — the renderers ignore
 *     them and the 1 MB body limit already caps junk.
 */

import { parseTemplateFields, type ApiErrorDetail, type TemplateField } from "@mintlaunch/shared";

const HOURS_KEYS: readonly string[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
/** Absolute http(s), site-relative, hash, mailto: or tel: — templates use all. */
const URL_RE = /^(https?:\/\/|\/|\.\/|#|mailto:|tel:)/i;

const DEFAULT_TEXT_MAX = 4000;
const DEFAULT_LIST_MAX = 50;
const DEFAULT_TAGS_MAX = 20;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Resolve a dotted path (`hero.name`) inside a nested object. */
function getPath(root: unknown, path: string): { present: boolean; value: unknown } {
  let current: unknown = root;
  for (const segment of path.split(".")) {
    if (!isRecord(current) || !(segment in current)) {
      return { present: false, value: undefined };
    }
    current = current[segment];
  }
  return { present: true, value: current };
}

/**
 * Validate one present value against one field definition.
 *
 * `path` is resolved inside `root`; `detailPath` is what the envelope reports.
 * They differ for list items: an item's fields resolve from the item object
 * itself, while the reported path keeps the `list[i].key` prefix.
 */
function validateField(
  field: TemplateField,
  root: unknown,
  path: string,
  details: ApiErrorDetail[],
  detailPath: string = path,
): void {
  const { present, value } = getPath(root, path);
  if (!present) {
    return; // absent → defaultData fills it (see contract above)
  }

  const label = field.label ?? field.key;
  const type = field.type ?? "text";
  const required = field.required === true;
  const push = (message: string): void => {
    details.push({ path: detailPath, message });
  };

  if (type === "list") {
    if (!Array.isArray(value)) {
      push(`${label} must be a list.`);
      return;
    }
    const maxItems = field.maxItems ?? DEFAULT_LIST_MAX;
    if (value.length > maxItems) {
      push(`${label} allows at most ${maxItems} items.`);
      return;
    }
    const itemFields = field.itemFields ?? [];
    value.forEach((item, index) => {
      if (!isRecord(item)) {
        push(`${label} item ${index + 1} must be an object.`);
        return;
      }
      for (const itemField of itemFields) {
        validateField(
          itemField,
          item,
          itemField.key,
          details,
          `${detailPath}[${index}].${itemField.key}`,
        );
      }
    });
    return;
  }

  if (type === "tags") {
    if (!Array.isArray(value)) {
      push(`${label} must be a list of tags.`);
      return;
    }
    const maxItems = field.maxItems ?? DEFAULT_TAGS_MAX;
    if (value.length > maxItems) {
      push(`${label} allows at most ${maxItems} tags.`);
      return;
    }
    if (!value.every((tag) => typeof tag === "string" && tag.length <= 200)) {
      push(`${label} must contain short text tags.`);
      return;
    }
    return;
  }

  if (type === "hours") {
    if (!isRecord(value)) {
      push(`${label} must be a set of day/time entries.`);
      return;
    }
    for (const day of HOURS_KEYS) {
      if (day in value && typeof value[day] !== "string") {
        push(`${label}: ${day} must be text.`);
        return;
      }
      if (day in value && typeof value[day] === "string" && value[day].length > 60) {
        push(`${label}: ${day} must be at most 60 characters.`);
        return;
      }
    }
    return;
  }

  // ---- scalar types ----
  if (typeof value !== "string") {
    push(`${label} must be text.`);
    return;
  }
  const text = value;
  if (required && text.trim().length === 0) {
    push(`${label} is required.`);
    return;
  }
  if (text.trim().length === 0) {
    return; // optional fields may be cleared
  }

  const maxLength = field.maxLength ?? DEFAULT_TEXT_MAX;
  if (text.length > maxLength) {
    push(`${label} must be at most ${maxLength} characters.`);
    return;
  }

  switch (type) {
    case "url":
    case "image":
      if (text.length > 2048 || !URL_RE.test(text)) {
        push(`${label} must be a valid link (https://, /path or #anchor).`);
      }
      break;
    case "email":
      if (text.length > 254 || !EMAIL_RE.test(text)) {
        push(`${label} must be a valid email address.`);
      }
      break;
    case "tel":
      if (text.length > 30) {
        push(`${label} must be at most 30 characters.`);
      }
      break;
    case "color":
      if (!COLOR_RE.test(text)) {
        push(`${label} must be a hex colour like #2563eb.`);
      }
      break;
    case "select":
      if (Array.isArray(field.options) && !field.options.includes(text)) {
        push(`${label} must be one of: ${field.options.join(", ")}.`);
      }
      break;
    default:
      break; // text / textarea — length and required already enforced
  }
}

/**
 * Validate `customData` against `fieldsSchema`. Returns every problem as
 * envelope `details` (empty array = valid).
 */
export function validateCustomData(
  fieldsSchema: unknown,
  customData: Record<string, unknown>,
): ApiErrorDetail[] {
  const details: ApiErrorDetail[] = [];
  for (const field of parseTemplateFields(fieldsSchema)) {
    validateField(field, customData, field.key, details);
  }
  return details;
}

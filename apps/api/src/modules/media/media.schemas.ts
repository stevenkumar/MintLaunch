/**
 * Media request schemas (docs/AGENTS.md §3: validated at the boundary).
 *
 * The upload body is `multipart/form-data`, parsed by multer in the route —
 * its MIME/size rules live in `core/media/storage.ts`. Only the id param
 * needs zod here.
 */

import { z } from "zod";

/** `DELETE /api/v1/media/:id` */
export const mediaIdParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

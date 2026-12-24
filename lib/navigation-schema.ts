import { z } from "zod";
import { navigationLabels } from "./navigation";
const unique = (items: string[]) => new Set(items).size === items.length;
export const navigationPreferenceSchema = z.object({
  sidebarOrder: z
    .array(z.enum(navigationLabels))
    .length(navigationLabels.length)
    .refine(unique)
    .optional(),
  sidebarPinned: z
    .array(z.enum(navigationLabels))
    .max(4)
    .refine(unique)
    .optional(),
  guideDismissed: z.boolean().optional(),
});

import { z } from "zod";

const labelSchema = z.object({
  label: z.string(),
  remark: z.string(),
});

const labelsSchema = z.array(labelSchema);
type Labels = z.infer<typeof labelsSchema>;

export type { Labels };
export { labelSchema, labelsSchema };

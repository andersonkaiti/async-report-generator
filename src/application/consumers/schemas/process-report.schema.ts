import { z } from 'zod'

export const processReportSchema = z.object({
  userId: z.string(),
  filters: z.unknown().optional(),
})

export type ProcessReport = z.infer<typeof processReportSchema>

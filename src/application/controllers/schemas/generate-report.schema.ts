import { z } from 'zod'

export const generateReportSchema = z.object({
  userId: z.string(),
  filters: z.unknown().optional(),
})

export type GenerateReport = z.infer<typeof generateReportSchema>

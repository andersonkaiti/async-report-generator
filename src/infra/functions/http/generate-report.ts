import 'reflect-metadata'

import { GenerateReportController } from '@application/controllers/generate-report.controller'
import { lamdaHttpAdapter } from '@shared/utils/adapters/lambda-http.adapter'

export const handler = lamdaHttpAdapter(GenerateReportController)

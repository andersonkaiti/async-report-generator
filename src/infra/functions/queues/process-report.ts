import 'reflect-metadata'

import { ProcessReportConsumer } from '@application/consumers/process-report.consumer'
import { lambdaSqsAdapter } from '@shared/utils/adapters/lambda-sqs.adapter'

export const handler = lambdaSqsAdapter(ProcessReportConsumer)

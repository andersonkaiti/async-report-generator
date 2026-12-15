import {
  type ProcessReport,
  processReportSchema,
} from '@application/consumers/schemas/process-report.schema'
import { Consumer } from '@application/contracts/consumer'
import { ProcessReportUseCase } from '@application/use-cases/process-report.usecase'
import { Injectable } from '@kernel/decorators/injectable'
import { Schema } from '@kernel/decorators/schema'

@Injectable()
@Schema(processReportSchema)
export class ProcessReportConsumer extends Consumer {
  constructor(private readonly processReportUseCase: ProcessReportUseCase) {
    super()
  }

  protected override async handle({
    userId,
    filters,
  }: ProcessReport): Promise<void> {
    await this.processReportUseCase.execute({ userId, filters })
  }
}

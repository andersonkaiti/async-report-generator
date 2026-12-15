import { Controller } from '@application/contracts/controller'
import {
  type GenerateReport,
  generateReportSchema,
} from '@application/controllers/schemas/generate-report.schema'
import { GenerateReportUseCase } from '@application/use-cases/generate-report.usecase'
import { Injectable } from '@kernel/decorators/injectable'
import { Schema } from '@kernel/decorators/schema'

@Injectable()
@Schema(generateReportSchema)
export class GenerateReportController extends Controller {
  constructor(private readonly generateReportUseCase: GenerateReportUseCase) {
    super()
  }

  protected override async handle({
    body: { userId, filters },
  }: Controller.Request<GenerateReport>): Promise<Controller.Response> {
    const { message } = await this.generateReportUseCase.execute({
      userId,
      filters,
    })

    return {
      statusCode: 200,
      body: {
        message,
      },
    }
  }
}

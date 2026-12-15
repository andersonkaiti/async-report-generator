import { QueueGateway } from '@domain/gateways/queue.gateway'
import { Injectable } from '@kernel/decorators/injectable'

@Injectable()
export class GenerateReportUseCase {
  constructor(private readonly queueGateway: QueueGateway) {}

  async execute({
    userId,
    filters,
  }: GenerateReportUseCase.InputDTO): Promise<GenerateReportUseCase.OutputDTO> {
    await this.queueGateway.sendMessage({
      userId,
      filters,
    })

    return {
      message:
        "The report is being generated. You'll receive an email when it's ready",
    }
  }
}

export namespace GenerateReportUseCase {
  export type InputDTO = {
    userId: string
    filters: unknown
  }

  export type OutputDTO = {
    message: string
  }
}

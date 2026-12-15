import { SendMessageCommand } from '@aws-sdk/client-sqs'
import { QueueGateway } from '@domain/gateways/queue.gateway'
import { sqsClient } from '@infra/clients/sqs.client'
import { Injectable } from '@kernel/decorators/injectable'
import { env } from '@shared/config/env'

@Injectable()
export class SQSGateway extends QueueGateway {
  async sendMessage({
    userId,
    filters,
  }: QueueGateway.SendMessageParams): Promise<void> {
    const command = new SendMessageCommand({
      QueueUrl: env.GENERATE_REPORT_QUEUE_URL,
      MessageBody: JSON.stringify({
        userId,
        filters,
      }),
    })

    await sqsClient.send(command)
  }
}

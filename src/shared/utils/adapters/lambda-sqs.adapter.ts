import type { Consumer } from '@application/contracts/consumer'
import { container } from '@kernel/di/container'
import type { Constructor } from '@kernel/di/registry'
import type { SQSEvent, SQSHandler } from 'aws-lambda'

export function lambdaSqsAdapter(consumer: Constructor<Consumer>): SQSHandler {
  return async (event: SQSEvent) => {
    const queueConsumer = container.resolve(consumer)

    await Promise.all(
      event.Records.map(async (record) => {
        const message = JSON.parse(record.body)

        await queueConsumer.execute(message)
      }),
    )
  }
}

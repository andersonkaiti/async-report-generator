export abstract class QueueGateway {
  abstract sendMessage({
    userId,
    filters,
  }: QueueGateway.SendMessageParams): Promise<void>
}

export namespace QueueGateway {
  export type SendMessageParams = {
    userId: string
    filters: unknown
  }
}

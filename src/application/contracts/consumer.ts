import { getSchema } from '@kernel/decorators/schema'

export abstract class Consumer {
  protected abstract handle(message: unknown): Promise<void>

  public execute(message: unknown): Promise<void> {
    const parsedMessage = this.validateMessage(message)

    return this.handle(parsedMessage)
  }

  private validateMessage(message: unknown) {
    const schema = getSchema(this)

    if (!schema) {
      return message
    }

    return schema?.parse(message)
  }
}

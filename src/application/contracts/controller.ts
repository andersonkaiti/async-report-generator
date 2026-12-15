import { getSchema } from '@kernel/decorators/schema'
import type { z } from 'zod'

export abstract class Controller {
  protected schema?: z.ZodType<Controller.Request['body']>

  protected abstract handle(
    params: Controller.Request,
  ): Promise<Controller.Response>

  public execute(request: Controller.Request): Promise<Controller.Response> {
    const body = this.validateBody(request.body)

    return this.handle({ ...request, body })
  }

  private validateBody(body: Controller.Request['body']) {
    const schema = getSchema(this)

    if (!schema) {
      return body
    }

    return schema?.parse(body)
  }
}

export namespace Controller {
  export type Request<
    TBody = Record<string, unknown>,
    THeaders = Record<string, unknown>,
    TParams = Record<string, unknown>,
    TQueryParams = Record<string, unknown>,
  > = {
    body: TBody
    headers: THeaders
    params: TParams
    queryParams: TQueryParams
  }

  export type Response<TBody = Record<string, unknown>> = {
    statusCode: number
    body?: TBody
  }
}

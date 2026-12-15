import type { Controller } from '@application/contracts/controller'
import { HttpError } from '@application/errors/http-error'
import { container } from '@kernel/di/container'
import type { Constructor } from '@kernel/di/registry'
import { lambdaBodyParser } from '@shared/utils/parsers/lambda-body-parser'
import { lambdaErrorResponse } from '@shared/utils/parsers/lambda-error-response'
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from 'aws-lambda'
import { ZodError } from 'zod'

export function lamdaHttpAdapter(implementation: Constructor<Controller>) {
  return async (
    event: APIGatewayProxyEventV2,
  ): Promise<APIGatewayProxyResultV2> => {
    const controller = container.resolve(implementation)

    try {
      const body = lambdaBodyParser(event.body)
      const headers = event.headers ?? {}
      const params = event.pathParameters ?? {}
      const queryParams = event.queryStringParameters ?? {}

      const response = await controller.execute({
        body,
        headers,
        params,
        queryParams,
      })

      return {
        statusCode: response.statusCode,
        body: response.body ? JSON.stringify(response.body) : undefined,
      }
    } catch (error) {
      if (error instanceof ZodError) {
        return lambdaErrorResponse({
          statusCode: 400,
          message: JSON.stringify(
            error.issues.map((issue) => ({
              field: issue.path.join('.'),
            })),
          ),
        })
      }

      if (error instanceof HttpError) {
        return lambdaErrorResponse(error)
      }

      return {
        statusCode: 500,
        body: JSON.stringify({
          message: 'Internal server error',
        }),
      }
    }
  }
}

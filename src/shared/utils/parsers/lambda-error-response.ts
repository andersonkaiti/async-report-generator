interface ILambdaErrorResponseParams {
  statusCode: number
  message: unknown
}

export function lambdaErrorResponse({
  statusCode,
  message,
}: ILambdaErrorResponseParams) {
  return {
    statusCode,
    body: JSON.stringify(message),
  }
}

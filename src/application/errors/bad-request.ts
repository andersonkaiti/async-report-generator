import { HttpError } from '@application/errors/http-error'

export class BadRequest extends HttpError {
  public override statusCode: number = 400

  constructor(message: string) {
    super(message)
  }
}

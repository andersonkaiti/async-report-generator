export abstract class EmailGateway {
  abstract sendEmail(params: EmailGateway.SendEmailParams): Promise<void>
}

export namespace EmailGateway {
  export type SendEmailParams = {
    from: string
    to: string[]
    subject: string
    text: string
    html: string
  }
}

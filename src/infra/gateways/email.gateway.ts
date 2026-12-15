import { EmailGateway } from '@domain/gateways/email.gateway'
import { Injectable } from '@kernel/decorators/injectable'
import { env } from '@shared/config/env'
import { Resend } from 'resend'

@Injectable()
export class ResendEmailGateway extends EmailGateway {
  private readonly resend = new Resend(env.RESEND_API_KEY)

  async sendEmail({
    from,
    to,
    subject,
    text,
    html,
  }: EmailGateway.SendEmailParams): Promise<void> {
    await this.resend.emails.send({
      from,
      to,
      subject,
      text,
      html,
    })
  }
}

import { randomUUID } from 'node:crypto'
import { EmailGateway } from '@domain/gateways/email.gateway'
import { MPUGateway } from '@domain/gateways/mpu.gateway'
import { StorageGateway } from '@domain/gateways/storage.gateway'
import { UsersRepository } from '@domain/repositories/users.repository'
import { Injectable } from '@kernel/decorators/injectable'
import { MIN_CHUNK_SIZE } from '@shared/constants/file-size'

@Injectable()
export class ProcessReportUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mpuGateway: MPUGateway,
    private readonly storageGateway: StorageGateway,
    private readonly emailGateway: EmailGateway,
  ) {}

  async execute(_input: ProcessReportUseCase.InputDTO): Promise<void> {
    const fileKey = `${new Date().toISOString()}-${randomUUID()}.csv`

    await this.mpuGateway.start({ fileKey })

    try {
      let currentChunk = 'ID,Nome,E-mail,Cargo\n'

      for await (const {
        Items: users = [],
      } of this.usersRepository.findAllPaginated()) {
        currentChunk += users
          .map(
            (user) =>
              `${user.id},${user.name},${user.email},${user.jobTitle}\n`,
          )
          .join('')

        if (Buffer.byteLength(currentChunk) < MIN_CHUNK_SIZE) {
          continue
        }

        await this.mpuGateway.uploadPart(Buffer.from(currentChunk, 'utf-8'))

        currentChunk = ''
      }

      if (currentChunk) {
        await this.mpuGateway.uploadPart(Buffer.from(currentChunk, 'utf-8'))
      }

      await this.mpuGateway.complete()
    } catch (error) {
      await this.mpuGateway.abort()

      throw error
    }

    const presignedURL = await this.storageGateway.getPresignedURL({ fileKey })

    await this.emailGateway.sendEmail({
      from: 'Acme <onboarding@resend.dev>',
      to: ['delivered@resend.dev'],
      subject: 'O seu relatório já está pronto!',
      text: `Aqui está o seu relatório (a URL é válida por apenas 24 horas): ${presignedURL}`,
      html: `
        <h1 style="font-size:32px;font-weight:bold;">Seu relatório ficou pronto!</h1>
        <br />
        <a href="${presignedURL}">Clique aqui para baixar!</a>
        <br /><br />
        <small>Este link é válido por apenas 24 horas.</small>
      `,
    })
  }
}

export namespace ProcessReportUseCase {
  export type InputDTO = {
    userId: string
    filters?: unknown
  }
}

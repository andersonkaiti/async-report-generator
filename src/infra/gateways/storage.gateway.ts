import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { StorageGateway } from '@domain/gateways/storage.gateway'
import { s3Client } from '@infra/clients/s3.client'
import { Injectable } from '@kernel/decorators/injectable'
import { env } from '@shared/config/env'

const ONE_MINUTE = 60
const ONE_HOUR = 60 * ONE_MINUTE
const ONE_DAY = 24 * ONE_HOUR

@Injectable()
export class S3StorageGateway extends StorageGateway {
  async getPresignedURL({
    fileKey,
  }: StorageGateway.GetPresignedURLParams): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: env.REPORTS_BUCKET_NAME,
      Key: fileKey,
    })

    return getSignedUrl(s3Client, command, { expiresIn: ONE_DAY })
  }
}

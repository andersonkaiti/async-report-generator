import {
  AbortMultipartUploadCommand,
  type CompletedPart,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
} from '@aws-sdk/client-s3'
import { MPUGateway } from '@domain/gateways/mpu.gateway'
import { s3Client } from '@infra/clients/s3.client'
import { Injectable } from '@kernel/decorators/injectable'
import { env } from '@shared/config/env'

@Injectable()
export class S3MPUGateway extends MPUGateway {
  private readonly bucketName = env.REPORTS_BUCKET_NAME
  private fileKey: string | undefined
  private uploadId: string | undefined
  private partNumber = 1
  private uploadParts: CompletedPart[] = []

  async start({ fileKey }: MPUGateway.StartParams) {
    this.fileKey = fileKey
    this.partNumber = 1
    this.uploadParts = []

    const command = new CreateMultipartUploadCommand({
      Bucket: this.bucketName,
      Key: this.fileKey,
    })

    const { UploadId } = await s3Client.send(command)

    this.uploadId = UploadId
  }

  async uploadPart(body: Buffer) {
    const command = new UploadPartCommand({
      Bucket: this.bucketName,
      Key: this.fileKey,
      UploadId: this.uploadId,
      PartNumber: this.partNumber,
      Body: body,
    })

    const { ETag } = await s3Client.send(command)

    this.uploadParts?.push({
      ETag,
      PartNumber: this.partNumber,
    })

    this.partNumber++
  }

  async complete() {
    const command = new CompleteMultipartUploadCommand({
      Bucket: this.bucketName,
      Key: this.fileKey,
      UploadId: this.uploadId,
      MultipartUpload: {
        Parts: this.uploadParts,
      },
    })

    await s3Client.send(command)
  }

  async abort() {
    const command = new AbortMultipartUploadCommand({
      Bucket: this.bucketName,
      Key: this.fileKey,
      UploadId: this.uploadId,
    })

    await s3Client.send(command)
  }
}

export abstract class StorageGateway {
  abstract getPresignedURL(
    params: StorageGateway.GetPresignedURLParams,
  ): Promise<string>
}

export namespace StorageGateway {
  export type GetPresignedURLParams = {
    fileKey: string
  }
}

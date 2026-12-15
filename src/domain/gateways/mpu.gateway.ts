export abstract class MPUGateway {
  abstract start(params: MPUGateway.StartParams): Promise<void>
  abstract uploadPart(body: Buffer): Promise<void>
  abstract complete(): Promise<void>
  abstract abort(): Promise<void>
}

export namespace MPUGateway {
  export type StartParams = {
    fileKey: string
  }
}

import type { Paginator, ScanCommandOutput } from '@aws-sdk/lib-dynamodb'
import type { User } from '@domain/entities/user.entity'

export abstract class UsersRepository {
  abstract createUsers(
    users: User[],
  ): Promise<UsersRepository.CreateUsersOutput>

  abstract findAllPaginated(): Paginator<ScanCommandOutput>
}

export namespace UsersRepository {
  export type CreateUsersOutput = {
    totalCreatedLeads: number
  }
}

import type { User } from '@domain/entities/user.entity'

export abstract class UsersRepository {
  abstract createUsers(
    users: User[],
  ): Promise<UsersRepository.CreateUsersOutput>

  abstract findAllPaginated(): AsyncIterable<User[]>
}

export namespace UsersRepository {
  export type CreateUsersOutput = {
    totalCreatedLeads: number
  }
}

import { User } from '@domain/entities/user.entity'
import { UsersRepository } from '@domain/repositories/users.repository'
import { faker } from '@faker-js/faker'
import { Injectable } from '@kernel/decorators/injectable'

@Injectable()
export class PopulateDatabaseUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(): Promise<PopulateDatabaseUseCase.OutputDTO> {
    const totalUsers = 5_000

    const users = Array.from(
      { length: totalUsers },
      () =>
        new User({
          name: faker.person.fullName(),
          email: faker.internet.email().toLowerCase(),
          jobTitle: faker.person.jobTitle(),
        }),
    )

    const { totalCreatedLeads } = await this.usersRepository.createUsers(users)

    return {
      totalCreatedLeads,
    }
  }
}

export namespace PopulateDatabaseUseCase {
  export type OutputDTO = {
    totalCreatedLeads: number
  }
}

import {
  type DynamoDBDocumentClient,
  PutCommand,
  paginateScan,
} from '@aws-sdk/lib-dynamodb'
import { User } from '@domain/entities/user.entity'
import { UsersRepository } from '@domain/repositories/users.repository'
import { dynamoDBClient } from '@infra/clients/dynamo.client'
import { Injectable } from '@kernel/decorators/injectable'
import { env } from '@shared/config/env'

@Injectable()
export class UsersDynamoDBRepository extends UsersRepository {
  private readonly dynamoDBClient: DynamoDBDocumentClient = dynamoDBClient

  async createUsers(users: User[]): Promise<UsersRepository.CreateUsersOutput> {
    const commands = users.map(
      (user) =>
        new PutCommand({
          TableName: env.LEADS_TABLE,
          Item: user,
        }),
    )

    const responses = await Promise.allSettled(
      commands.map((command) => this.dynamoDBClient.send(command)),
    )

    const totalCreatedLeads = responses.filter(
      (response) => response.status === 'fulfilled',
    ).length

    return {
      totalCreatedLeads,
    }
  }

  async *findAllPaginated(): AsyncIterable<User[]> {
    const paginator = paginateScan(
      {
        client: this.dynamoDBClient,
      },
      {
        TableName: env.LEADS_TABLE,
      },
    )

    for await (const { Items = [] } of paginator) {
      yield Items.map(
        ({ email, jobTitle, name, id }) =>
          new User({
            email,
            jobTitle,
            name,
            id,
          }),
      )
    }
  }
}

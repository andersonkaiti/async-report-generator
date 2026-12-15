import { Controller } from '@application/contracts/controller'
import { PopulateDatabaseUseCase } from '@application/use-cases/populate-database.usecase'
import { Injectable } from '@kernel/decorators/injectable'

@Injectable()
export class PopulateDynamoController extends Controller {
  constructor(
    private readonly populateDatabaseUseCase: PopulateDatabaseUseCase,
  ) {
    super()
  }

  protected override async handle(): Promise<Controller.Response> {
    const { totalCreatedLeads } = await this.populateDatabaseUseCase.execute()

    return {
      statusCode: 201,
      body: {
        totalCreatedLeads,
      },
    }
  }
}

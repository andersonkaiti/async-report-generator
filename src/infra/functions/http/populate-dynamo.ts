import 'reflect-metadata'

import { PopulateDynamoController } from '@application/controllers/populate-database.controller'
import { lamdaHttpAdapter } from '@shared/utils/adapters/lambda-http.adapter'

export const handler = lamdaHttpAdapter(PopulateDynamoController)

import '@infra/database/repositories/dynamodb.repository'
import '@infra/gateways/email.gateway'
import '@infra/gateways/mpu.gateway'
import '@infra/gateways/queue.gateway'
import '@infra/gateways/storage.gateway'

import { Registry } from '@kernel/di/registry'

export const container = Registry.getInstance()

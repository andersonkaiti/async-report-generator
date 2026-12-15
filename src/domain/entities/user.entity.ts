import { randomUUID } from 'node:crypto'

interface IUserParams {
  id?: string
  name: string
  email: string
  jobTitle: string
}

export class User {
  public id: string = randomUUID()
  declare public name: string
  declare public email: string
  declare public jobTitle: string

  constructor(params: IUserParams) {
    Object.assign(this, params)
  }
}

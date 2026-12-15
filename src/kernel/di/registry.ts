export type Token<T = any> = abstract new (...args: any[]) => T
export type Constructor<T = any> = new (...args: any[]) => T

export class Registry {
  private readonly providers: Map<Token, Registry.Provider> = new Map()
  private static instance: Registry

  private constructor() {}

  public static getInstance() {
    if (!Registry.instance) {
      Registry.instance = new Registry()
    }

    return Registry.instance
  }

  public register<T>(token: Token<T>, implementation: Constructor<T>) {
    if (this.providers.has(token)) {
      throw new Error(`${token.name} is already registered.`)
    }

    const dependencies: Token[] =
      Reflect.getMetadata('design:paramtypes', implementation) ?? []

    this.providers.set(token, { implementation, dependencies })
  }

  public resolve<T>(token: Token<T>): T {
    const provider = this.providers.get(token)

    if (!provider) {
      throw new Error(`${token.name} is not registered.`)
    }

    const dependencies = provider.dependencies.map((dependency) =>
      this.resolve(dependency),
    )

    return new provider.implementation(...dependencies)
  }
}

export namespace Registry {
  export type Provider = {
    implementation: Constructor
    dependencies: Token[]
  }
}

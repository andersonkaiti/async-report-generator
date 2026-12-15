import { Registry } from '@kernel/di/registry'

export function Injectable(): ClassDecorator {
  return (target: any) => {
    const registry = Registry.getInstance()
    const parent = Object.getPrototypeOf(target)

    registry.register(target, target)

    if (parent.name) {
      registry.register(parent, target)
    }
  }
}

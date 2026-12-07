import { persistentAtom } from '@nanostores/persistent'

export const persistentCount = persistentAtom('persistentCount', 0);

export function increment(mark: string) {
  persistentCount.set(mark);
}


export function reset() {
  persistentCount.set(0)
}

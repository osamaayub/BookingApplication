/** Replaces a method with a stand-in. The stand-in only needs the parts a test uses. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const stub = (target: object, name: string, replacement: (...args: any[]) => unknown): void => {
    Object.defineProperty(target, name, { value: replacement, configurable: true, writable: true })
}

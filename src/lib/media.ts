/** Resolves a path in /public/media against the deployed base URL. */
export function media(path: string) {
  return `${import.meta.env.BASE_URL}media/${path}`
}

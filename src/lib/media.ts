/**
 * A path in /public/media, relative to the page. Deliberately not import.meta.env.BASE_URL: the
 * server (prerender) build resolves a relative base to "/", which would bake root-absolute URLs
 * into the HTML and break hosting under a sub-path such as GitHub Pages' /Portfolio/.
 */
export function media(path: string) {
  return `./media/${path}`
}

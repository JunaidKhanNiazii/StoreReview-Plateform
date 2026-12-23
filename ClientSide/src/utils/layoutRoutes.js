export const LAYOUT_ROUTES = [
  '/tasks/platform/',
  '/tasks/store/',
  '/request-status/',
]

export const isSubPage = (pathname) => LAYOUT_ROUTES.some((route) => pathname.startsWith(route))

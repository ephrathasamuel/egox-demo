// Full URL to a tree profile, used inside QR codes. Built from the current
// address so the same build works on localhost, a LAN IP or any host.
export function treeUrl(id: string): string {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#/trees/${encodeURIComponent(id)}`
}

export function isLocalhost(): boolean {
  return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(window.location.hostname)
}

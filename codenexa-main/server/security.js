// Security headers and deployment switches. Pure functions that read the environment, so they are easy to test.
export const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:", "connect-src 'self'", "worker-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"].join('; ')
// CSP_MODE: enforce | report-only | off. Production defaults to report-only: the browser console lists anything it WOULD block,
// so you can check the site first and then switch to enforce. Development defaults to off.
export function securityHeaders({ production = process.env.NODE_ENV === 'production', cspMode = process.env.CSP_MODE, hsts = process.env.HSTS === 'on' } = {}) {
  const h = { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()' }
  const mode = ['enforce', 'report-only', 'off'].includes(cspMode) ? cspMode : production ? 'report-only' : 'off'
  if (mode === 'enforce') h['Content-Security-Policy'] = CSP
  if (mode === 'report-only') h['Content-Security-Policy-Report-Only'] = CSP
  if (production && hsts) h['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'   // only turn HSTS on once HTTPS works everywhere
  return h
}
// Session cookies are "secure" (HTTPS only) in production. COOKIE_SECURE=false allows testing production mode over plain http.
export const cookieSecure = (env = process.env) => (env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : env.NODE_ENV === 'production')
// TRUST_PROXY=1 when the API sits behind nginx, a load balancer or a platform proxy, so rate limits see each visitor's real address.
export const trustProxy = (env = process.env) => (env.TRUST_PROXY ? (/^\d+$/.test(env.TRUST_PROXY) ? Number(env.TRUST_PROXY) : env.TRUST_PROXY) : false)
export function productionWarnings(env = process.env) {
  const w = []
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) w.push('JWT_SECRET should be a random secret of at least 32 characters.')
  if (!env.DATABASE_URL) w.push('No DATABASE_URL: users are saved in a JSON file, which is only suitable for one server copy. Use PostgreSQL for a real launch.')
  if (!trustProxy(env)) w.push('TRUST_PROXY is not set. Behind a proxy or platform, set TRUST_PROXY=1 so login rate limits work per visitor.')
  if (!env.APP_URL || /localhost/.test(env.APP_URL)) w.push('APP_URL still points at localhost, so password reset links would be wrong.')
  if (!(env.SANDBOX_URL && env.SANDBOX_TOKEN)) w.push('The code runner is not configured, so the Difficult level cannot run code.')
  return w
}

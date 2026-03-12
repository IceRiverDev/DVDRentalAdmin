/**
 * OIDC / PKCE helpers for Keycloak authorization code flow.
 * Works entirely in the browser using the Web Crypto API — no library needed.
 * Token exchange is handled by the backend to keep refresh_token in HttpOnly cookie.
 */

const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL    || 'http://localhost:8090'
const REALM        = import.meta.env.VITE_KEYCLOAK_REALM  || 'dvd-rental'
const CLIENT_ID    = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'dvd-rental-api'
const REDIRECT_URI = `${window.location.origin}/auth/callback`
const AUTH_URL     = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/auth`
const LOGOUT_URL   = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/logout`

// ── PKCE helpers ─────────────────────────────────────────────────────────────

function randomBase64url(length = 64) {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function sha256Base64url(plain) {
  const data = new TextEncoder().encode(plain)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Redirect the browser to the Keycloak login page.
 * Stores PKCE code_verifier + state in sessionStorage for use in the callback.
 */
export async function redirectToLogin() {
  const verifier  = randomBase64url()
  const challenge = await sha256Base64url(verifier)
  const state     = randomBase64url(16)

  sessionStorage.setItem('pkce_verifier', verifier)
  sessionStorage.setItem('pkce_state',    state)

  const params = new URLSearchParams({
    client_id:             CLIENT_ID,
    redirect_uri:          REDIRECT_URI,
    response_type:         'code',
    scope:                 'openid profile email',
    code_challenge:        challenge,
    code_challenge_method: 'S256',
    state,
  })

  window.location.href = `${AUTH_URL}?${params}`
}

/**
 * Send the authorization code + PKCE verifier to the backend.
 * The backend exchanges them with Keycloak, stores refresh_token in
 * an HttpOnly cookie, and returns the access_token.
 */
export async function sendCodeToBackend(code, returnedState) {
  const verifier      = sessionStorage.getItem('pkce_verifier')
  const expectedState = sessionStorage.getItem('pkce_state')

  sessionStorage.removeItem('pkce_verifier')
  sessionStorage.removeItem('pkce_state')

  if (!verifier) throw new Error('Missing PKCE verifier — possible replay attack')
  if (returnedState && returnedState !== expectedState) {
    throw new Error('State mismatch — possible CSRF attack')
  }

  // Import here to avoid circular dependency at module load time
  const { default: request } = await import('@/api/request')
  return request.post('/auth/callback', {
    code,
    code_verifier: verifier,
    redirect_uri:  REDIRECT_URI,
  })
}

/**
 * Redirect to Keycloak logout page.
 * The backend cookie is cleared separately via POST /auth/logout.
 */
export function redirectToLogout() {
  const params = new URLSearchParams({
    client_id:               CLIENT_ID,
    post_logout_redirect_uri: `${window.location.origin}/login`,
  })
  window.location.href = `${LOGOUT_URL}?${params}`
}

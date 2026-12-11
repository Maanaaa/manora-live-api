// Initialisation de GlitchTip / Sentry (doit être importé en premier dans server.ts).

import * as Sentry from '@sentry/node';

const DEFAULT_DSN = 'https://1de32284ecf14143b2e244aa8e23af72@monitor.theo-manya.fr/17';
const ALLOWED_HEADERS = new Set(['host', 'x-forwarded-host', 'user-agent']);

/** Extrait le nom d'hôte (sans port ni crochets IPv6) d'un en-tête Host. */
export function extractHostname(rawHost: string): string {
  const first = rawHost.split(',')[0]?.trim().toLowerCase() ?? '';
  if (!first) return '';
  if (first.startsWith('[')) {
    const end = first.indexOf(']');
    return end === -1 ? first : first.slice(1, end);
  }
  const colonCount = (first.match(/:/g) ?? []).length;
  if (colonCount === 1) return first.slice(0, first.indexOf(':'));
  return first;
}

/** Indique si un hôte est local ou correspond à une adresse IP privée. */
export function isLocalOrPrivateHost(rawHost: string): boolean {
  const host = extractHostname(rawHost);
  if (!host) return false;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host === '::1' || host === '::' || host === '0.0.0.0') {
    return true;
  }

  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 169 && b === 254) return true;
    return false;
  }

  if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) return true;
  if (host.startsWith('::ffff:')) return isLocalOrPrivateHost(host.slice(7));

  return false;
}

/** Détermine l'environnement selon l'hôte de la requête, ou null si l'événement doit être ignoré. */
export function resolveHostEnvironment(rawHost: string | undefined): 'production' | 'prep' | 'demo' | null {
  if (!rawHost) return 'production';
  const host = extractHostname(rawHost);
  if (isLocalOrPrivateHost(host)) return null;
  if (host.startsWith('prep-')) return 'prep';
  if (host.startsWith('demo-')) return 'demo';
  return 'production';
}

function getRequestHost(headers?: Record<string, string>): string | undefined {
  if (!headers) return undefined;
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === 'x-forwarded-host' && value) return value;
  }
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === 'host' && value) return value;
  }
  return undefined;
}

function sanitizeEvent<T extends Sentry.Event>(event: T, explicitEnv: string): T | null {
  delete event.user;

  if (event.request) {
    delete event.request.cookies;
    delete event.request.data;
    delete event.request.query_string;
    delete event.request.env;

    if (event.request.headers) {
      const filtered: Record<string, string> = {};
      for (const [key, value] of Object.entries(event.request.headers)) {
        if (ALLOWED_HEADERS.has(key.toLowerCase())) filtered[key] = value;
      }
      event.request.headers = filtered;
    }
  }

  if (!explicitEnv) {
    const env = resolveHostEnvironment(getRequestHost(event.request?.headers));
    if (env === null) return null;
    event.environment = env;
  }

  return event;
}

export function initSentry(): void {
  const explicitEnv = process.env.SENTRY_ENVIRONMENT?.trim() ?? '';
  const dsn = process.env.SENTRY_DSN?.trim() || DEFAULT_DSN;

  Sentry.init({
    dsn,
    environment: explicitEnv || 'production',
    integrations: [Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] })],
    traceLifecycle: 'static',
    tracesSampleRate: 0.1,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: {
        request: { allow: ['host', 'x-forwarded-host', 'user-agent'] },
        response: false,
      },
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
      databaseQueryData: false,
      queues: false,
    },
    beforeSend: (event) => sanitizeEvent(event, explicitEnv),
    beforeSendTransaction: (event) => sanitizeEvent(event, explicitEnv),
  });
}

// Évite d'initialiser Sentry lors d'imports unitaires sous node --test sauf si explicitement demandé.
if (!process.env.NODE_TEST_CONTEXT) {
  initSentry();
}

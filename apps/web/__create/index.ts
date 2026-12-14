import { AsyncLocalStorage } from 'node:async_hooks';
import nodeConsole from 'node:console';
import Credentials from '@auth/core/providers/credentials';
import Facebook from '@auth/core/providers/facebook';
import GitHub from '@auth/core/providers/github';
import Google from '@auth/core/providers/google';
import { authHandler, initAuthConfig } from '@hono/auth-js';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { hash, verify } from 'argon2';
import { Hono } from 'hono';
import { contextStorage, getContext } from 'hono/context-storage';
import { cors } from 'hono/cors';
import { proxy } from 'hono/proxy';
import { bodyLimit } from 'hono/body-limit';
import { requestId } from 'hono/request-id';
import { createHonoServer } from 'react-router-hono-server/node';
import { serializeError } from 'serialize-error';
import ws from 'ws';
import NeonAdapter from './adapter';
import { getHTMLForErrorPage } from './get-html-for-error-page';
import { isAuthAction } from './is-auth-action';
import { API_BASENAME, api } from './route-builder';
import { getDevAuthUser, saveDevAuthUser } from '../src/app/api/utils/dev-data.js';
neonConfig.webSocketConstructor = ws;

const als = new AsyncLocalStorage<{ requestId: string }>();

for (const method of ['log', 'info', 'warn', 'error', 'debug'] as const) {
  const original = nodeConsole[method].bind(console);

  console[method] = (...args: unknown[]) => {
    const requestId = als.getStore()?.requestId;
    if (requestId) {
      original(`[traceId:${requestId}]`, ...args);
    } else {
      original(...args);
    }
  };
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = NeonAdapter(pool);
const isSecureCookie =
  process.env.NODE_ENV === 'production' || process.env.AUTH_URL?.startsWith('https://') === true;
const sameSitePolicy = isSecureCookie ? 'none' : 'lax';
type DevAuthUser = {
  id: string;
  email: string;
  name?: string;
  image?: string;
  passwordHash: string;
};
const normalizeEmail = (email: string) => email.trim().toLowerCase();
const toAuthUser = (user: Omit<DevAuthUser, 'passwordHash'>) => ({
  id: user.id,
  email: user.email,
  name: user.name ?? null,
  image: user.image ?? null,
  emailVerified: null,
});

const app = new Hono();

app.use('*', requestId());

app.use('*', (c, next) => {
  const traceId = c.req.header('x-request-id') ?? crypto.randomUUID();
  return als.run({ requestId: traceId }, () => next());
});

app.use(contextStorage());

app.onError((err, c) => {
  if (c.req.method !== 'GET') {
    return c.json(
      {
        error: 'An error occurred in your app',
        details: serializeError(err),
      },
      500
    );
  }
  return c.html(getHTMLForErrorPage(err), 200);
});

if (process.env.CORS_ORIGINS) {
  app.use(
    '/*',
    cors({
      origin: process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()),
    })
  );
}
for (const method of ['post', 'put', 'patch'] as const) {
  app[method](
    '*',
    bodyLimit({
      maxSize: 4.5 * 1024 * 1024, // 4.5mb to match vercel limit
      onError: (c) => {
        return c.json({ error: 'Body size limit exceeded' }, 413);
      },
    })
  );
}

if (process.env.AUTH_SECRET) {
  app.use(
    '*',
    initAuthConfig((c) => ({
      secret: process.env.AUTH_SECRET,
      trustHost: true,
      basePath: '/api/auth',
      pages: {
        signIn: '/account/signin',
        signOut: '/account/logout',
      },
      session: {
        strategy: 'jwt',
      },
      callbacks: {
        session({ session, token }) {
          if (token.sub) {
            session.user.id = token.sub;
          }
          return session;
        },
      },
      cookies: {
        csrfToken: {
          options: {
            secure: isSecureCookie,
            sameSite: sameSitePolicy,
          },
        },
        sessionToken: {
          options: {
            secure: isSecureCookie,
            sameSite: sameSitePolicy,
          },
        },
        callbackUrl: {
          options: {
            secure: isSecureCookie,
            sameSite: sameSitePolicy,
          },
        },
      },
      providers: [
        Credentials({
          id: 'credentials-signin',
          name: 'Credentials Sign in',
          credentials: {
            email: {
              label: 'Email',
              type: 'email',
            },
            password: {
              label: 'Password',
              type: 'password',
            },
          },
          authorize: async (credentials) => {
            const { email, password } = credentials;
            if (!email || !password) {
              return null;
            }
            if (typeof email !== 'string' || typeof password !== 'string') {
              return null;
            }
            const normalizedEmail = normalizeEmail(email);
            if (!process.env.DATABASE_URL) {
              const devUser = (await getDevAuthUser(normalizedEmail)) as DevAuthUser | null;
              if (devUser) {
                const isValid = await verify(devUser.passwordHash, password);
                return isValid ? toAuthUser(devUser) : null;
              }

              const fallbackEmail = process.env.DEV_AUTH_EMAIL;
              const fallbackPassword = process.env.DEV_AUTH_PASSWORD;
              if (
                fallbackEmail &&
                fallbackPassword &&
                normalizedEmail === normalizeEmail(fallbackEmail) &&
                password === fallbackPassword
              ) {
                return toAuthUser({
                  id: 'dev-fallback-user',
                  email: normalizeEmail(fallbackEmail),
                  name: 'Dev User',
                  image: undefined,
                });
              }

              return null;
            }

            try {
              // logic to verify if user exists
              const user = await adapter.getUserByEmail(normalizedEmail);
              if (!user) {
                return null;
              }
              const matchingAccount = user.accounts.find(
                (account) => account.provider === 'credentials'
              );
              const accountPassword = matchingAccount?.password;
              if (!accountPassword) {
                return null;
              }

              const isValid = await verify(accountPassword, password);
              if (!isValid) {
                return null;
              }

              // return user object with the their profile data
              return user;
            } catch (error) {
              console.error('Credentials sign-in failed', error);
              return null;
            }
          },
        }),
        Credentials({
          id: 'credentials-signup',
          name: 'Credentials Sign up',
          credentials: {
            email: {
              label: 'Email',
              type: 'email',
            },
            password: {
              label: 'Password',
              type: 'password',
            },
            name: { label: 'Name', type: 'text' },
            image: { label: 'Image', type: 'text', required: false },
          },
          authorize: async (credentials) => {
            const { email, password, name, image } = credentials;
            if (!email || !password) {
              return null;
            }
            if (typeof email !== 'string' || typeof password !== 'string') {
              return null;
            }
            const normalizedEmail = normalizeEmail(email);
            if (!process.env.DATABASE_URL) {
              const existingUser = (await getDevAuthUser(normalizedEmail)) as DevAuthUser | null;
              if (existingUser) {
                return null;
              }
              const passwordHash = await hash(password);
              const devUser: DevAuthUser = {
                id: crypto.randomUUID(),
                email: normalizedEmail,
                name: typeof name === 'string' && name.length > 0 ? name : undefined,
                image: typeof image === 'string' && image.length > 0 ? image : undefined,
                passwordHash,
              };
              await saveDevAuthUser(devUser);
              return toAuthUser(devUser);
            }

            try {
              // logic to verify if user exists
              const user = await adapter.getUserByEmail(normalizedEmail);
              if (!user) {
                const newUser = await adapter.createUser({
                  id: crypto.randomUUID(),
                  emailVerified: null,
                  email: normalizedEmail,
                  name: typeof name === 'string' && name.length > 0 ? name : undefined,
                  image: typeof image === 'string' && image.length > 0 ? image : undefined,
                });
                await adapter.linkAccount({
                  extraData: {
                    password: await hash(password),
                  },
                  type: 'credentials',
                  userId: newUser.id,
                  providerAccountId: newUser.id,
                  provider: 'credentials',
                });
                return newUser;
              }
              return null;
            } catch (error) {
              console.error('Credentials sign-up failed', error);
              return null;
            }
          },
        }),
        ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
          ? [
              Google({
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
              }),
            ]
          : []),
        ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
          ? [
              GitHub({
                clientId: process.env.GITHUB_CLIENT_ID,
                clientSecret: process.env.GITHUB_CLIENT_SECRET,
              }),
            ]
          : []),
        ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
          ? [
              Facebook({
                clientId: process.env.FACEBOOK_CLIENT_ID,
                clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
              }),
            ]
          : []),
      ],
    }))
  );
}
app.all('/integrations/:path{.+}', async (c, next) => {
  const queryParams = c.req.query();
  const url = `${process.env.NEXT_PUBLIC_CREATE_BASE_URL ?? 'https://www.create.xyz'}/integrations/${c.req.param('path')}${Object.keys(queryParams).length > 0 ? `?${new URLSearchParams(queryParams).toString()}` : ''}`;

  return proxy(url, {
    method: c.req.method,
    body: c.req.raw.body ?? null,
    // @ts-ignore - this key is accepted even if types not aware and is
    // required for streaming integrations
    duplex: 'half',
    redirect: 'manual',
    headers: {
      ...c.req.header(),
      'X-Forwarded-For': process.env.NEXT_PUBLIC_CREATE_HOST,
      'x-createxyz-host': process.env.NEXT_PUBLIC_CREATE_HOST,
      Host: process.env.NEXT_PUBLIC_CREATE_HOST,
      'x-createxyz-project-group-id': process.env.NEXT_PUBLIC_PROJECT_GROUP_ID,
    },
  });
});

app.use('/api/auth/*', async (c, next) => {
  if (isAuthAction(c.req.path)) {
    return authHandler()(c, next);
  }
  return next();
});
app.route(API_BASENAME, api);

export default await createHonoServer({
  app,
  defaultLogger: false,
});

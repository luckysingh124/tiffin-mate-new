import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { nextCookies } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins';
import { mongoClient } from './db';

const vercelOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined,
].filter(Boolean);

export const auth = betterAuth({
  ...(vercelOrigins.length > 0 && {
    baseURL: vercelOrigins[0],
    trustedOrigins: [...new Set(vercelOrigins)],
  }),
  // No `client` option: better-auth would wrap writes in transactions, which a standalone mongod (localhost:27017) rejects.
  database: mongodbAdapter(mongoClient.db()),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  user: {
    additionalFields: {
      // What the person picked on the sign-up form. Only this is client-settable; `role` is derived from it below.
      accountType: { type: 'string', required: false, defaultValue: 'student', input: true },
      phone: { type: 'string', required: false, input: true },
      college: { type: 'string', required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Public sign-up can only produce students or vendors; admins are made by the seed script or another admin.
        before: async (user, ctx) => {
          if (ctx?.path !== '/sign-up/email') return;
          const role = user.accountType === 'vendor' ? 'vendor' : 'student';
          return { data: { ...user, accountType: role, role } };
        },
      },
    },
  },
  plugins: [admin({ defaultRole: 'student', adminRoles: ['admin'] }), nextCookies()],
});

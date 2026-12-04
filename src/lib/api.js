import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { connectDB } from './db';
import { getSession, roleOf } from './session';
export class HttpError extends Error {
  status;
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
/**
 * Wraps a route handler: connects to Mongo, checks the caller's role, and turns thrown errors into JSON.
 *   export const POST = route(['vendor'], async ({ req, session }) => { ... return { ok: true } })
 * Pass roles = 'public' for endpoints anyone may call (session may then be null).
 */
export function route(roles, fn) {
  return async (req, { params }) => {
    try {
      await connectDB();
      const session = await getSession();
      if (roles !== 'public') {
        if (!session) throw new HttpError(401, 'Please log in');
        if (session.user.banned) throw new HttpError(403, 'Your account is suspended');
        if (!roles.includes(roleOf(session.user))) throw new HttpError(403, 'Not allowed');
      }
      const result = await fn({ req, params: await params, session });
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (err) {
      if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
      if (err instanceof ZodError)
        return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid input', issues: err.issues }, { status: 400 });
      console.error(err);
      return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
    }
  };
}
/** Mongo documents → plain JSON-safe objects for Server → Client component props. */
export const plain = (doc) => JSON.parse(JSON.stringify(doc));

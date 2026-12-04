import { isValidObjectId } from 'mongoose';
import { headers } from 'next/headers';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { auth } from '@/lib/auth';
import { User } from '@/models';
const body = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('ban'),
    note: z.string({ error: 'Give a reason for the ban' }).trim().min(3, 'Give a reason for the ban').max(500),
  }),
  z.object({ action: z.literal('unban') }),
]);
export const POST = route(['admin'], async ({ req, params, session }) => {
  const input = body.parse(await req.json());
  if (params.id === session.user.id) throw new HttpError(400, "You can't ban yourself");
  const user = isValidObjectId(params.id) ? await User.findById(params.id).lean() : null;
  if (!user) throw new HttpError(404, 'User not found');
  if (user.role === 'admin') throw new HttpError(403, "Admins can't be banned here");
  // Through better-auth so its own checks run and a ban also revokes the user's sessions.
  const reqHeaders = await headers();
  if (input.action === 'ban') await auth.api.banUser({ body: { userId: params.id, banReason: input.note }, headers: reqHeaders });
  else await auth.api.unbanUser({ body: { userId: params.id }, headers: reqHeaders });
  return { ok: true };
});

import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { Kitchen } from '@/models';
// Allowed status moves. The note is shown to the vendor, so rejecting or suspending needs one.
const moves = {
  approve: { from: ['pending', 'rejected'], to: 'approved' },
  reject: { from: ['pending'], to: 'rejected' },
  suspend: { from: ['approved'], to: 'suspended' },
  reinstate: { from: ['suspended'], to: 'approved' },
};
const body = z.discriminatedUnion('action', [
  z.object({ action: z.enum(['approve', 'reinstate']), note: z.string().trim().max(500).optional() }),
  z.object({
    action: z.enum(['reject', 'suspend']),
    note: z.string({ error: 'Add a note for the vendor' }).trim().min(3, 'Add a note for the vendor').max(500),
  }),
]);
export const POST = route(['admin'], async ({ req, params }) => {
  if (!isValidObjectId(params.id)) throw new HttpError(404, 'Not found');
  const { action, note } = body.parse(await req.json());
  const { from, to } = moves[action];
  const kitchen = await Kitchen.findOneAndUpdate(
    { _id: params.id, status: { $in: from } },
    note ? { status: to, statusNote: note } : { status: to, $unset: { statusNote: 1 } },
    { returnDocument: 'after' },
  );
  if (!kitchen) throw new HttpError(409, `Only ${from.join(' or ')} kitchens can be ${to === 'approved' ? 'approved' : to}`);
  return { ok: true, status: kitchen.status };
});

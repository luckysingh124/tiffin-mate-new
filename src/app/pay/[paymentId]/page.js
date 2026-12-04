import { isValidObjectId } from 'mongoose';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { connectDB } from '@/lib/db';
import { isExpired } from '@/lib/payments/expiry';
import { providerName } from '@/lib/payments/provider';
import { requireRole } from '@/lib/session';
import { Kitchen, Payment, Subscription } from '@/models';
import Checkout from './_Checkout/page';
export const metadata = { title: 'Checkout', robots: { index: false } };
export default async function PayPage({ params }) {
  const { user } = await requireRole('student');
  const { paymentId } = await params;
  await connectDB();
  const payment = isValidObjectId(paymentId) ? await Payment.findById(paymentId) : null;
  if (!payment || payment.studentId !== user.id) notFound();
  const [sub, kitchen] = await Promise.all([Subscription.findById(payment.subscriptionId), Kitchen.findById(payment.kitchenId)]);
  if (!sub || !kitchen) notFound();
  const provider = providerName();
  const receipt = `DD-${String(payment._id).slice(-8).toUpperCase()}`;
  // Set PAYEE_UPI_ID in .env.local to your real UPI ID and the QR will pay you; it wins over the seeded (fictional) kitchen IDs.
  const payee = process.env.PAYEE_UPI_ID || kitchen.upiId || 'tiffinmate@upi';
  const payeeName = process.env.PAYEE_NAME || 'TiffinMate';
  const upi = new URLSearchParams({ pa: payee, pn: payeeName, am: (payment.amount / 100).toFixed(2), tn: receipt, cu: 'INR' });
  // URLSearchParams encodes '@' as %40, which some UPI apps reject; the VPA is safe unencoded.
  const upiUrl = `upi://pay?${upi.toString().replace('%40', '@')}`;
  const qrSvg = await QRCode.toString(upiUrl, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' });
  return (
    <Checkout
      payment={{
        id: String(payment._id),
        status: payment.status,
        amount: payment.amount,
        purpose: payment.purpose ?? 'new',
        providerOrderId: payment.providerOrderId,
        failureReason: payment.failureReason ?? undefined,
        expired: isExpired(payment),
        utr: payment.utr ?? undefined,
      }}
      subscriptionId={String(sub._id)}
      kitchen={{ name: kitchen.name, area: kitchen.area }}
      plan={{ name: sub.plan?.name ?? 'Monthly plan', startDate: sub.startDate }}
      receipt={receipt}
      payee={payee}
      upiUrl={upiUrl}
      qrSvg={qrSvg}
      provider={provider}
      razorpayKeyId={provider === 'razorpay' ? process.env.RAZORPAY_KEY_ID : undefined}
      student={{ name: user.name, email: user.email }}
    />
  );
}

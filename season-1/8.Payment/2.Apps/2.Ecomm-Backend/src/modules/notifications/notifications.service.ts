import { query, queryOne } from "../../database/pool.js";

let smsForceFail = false;

/** Test switch: makes the mock SMS provider fail until turned off. */
export function setSmsForceFail(value: boolean) {
  smsForceFail = value;
}

function mockSend(channel: string, recipient: string, text: string) {
  if (channel === "SMS" && smsForceFail) {
    throw new Error("SMS provider timeout");
  }
  console.log(`[notify] ${channel} to ${recipient}: ${text}`);
}

type NotificationRow = {
  id: number;
  channel: string;
  recipient: string;
  template: string;
  retry_count: number;
};

function textFor(row: NotificationRow, paymentId: number, amount: string) {
  if (row.template === "payment_success") {
    return `Payment ${paymentId} of Rs ${amount} is successful. Order is confirmed.`;
  }
  return `Payment ${paymentId} of Rs ${amount} could not be completed.`;
}

async function attemptSend(row: NotificationRow, paymentId: number, amount: string) {
  try {
    mockSend(row.channel, row.recipient, textFor(row, paymentId, amount));
    await query(
      `UPDATE notifications SET status = 'SENT', sent_at = now(), last_error = NULL, updated_at = now()
       WHERE id = $1`,
      [row.id],
    );
    return true;
  } catch (error) {
    await query(
      `UPDATE notifications
       SET status = 'FAILED', retry_count = retry_count + 1, last_error = $2, updated_at = now()
       WHERE id = $1`,
      [row.id, (error as Error).message],
    );
    return false;
  }
}

/** On payment success create SMS and EMAIL rows and try to send them now. */
export async function notifyPaymentSuccess(payment: {
  id: number;
  user_id: number;
  amount: string;
}) {
  const user = await queryOne<{ phone: string; email: string }>(
    "SELECT phone, email FROM users WHERE id = $1",
    [payment.user_id],
  );
  if (!user) return;
  const rows = await query<NotificationRow>(
    `INSERT INTO notifications (user_id, payment_id, channel, template, recipient)
     VALUES ($1,$2,'SMS','payment_success',$3), ($1,$2,'EMAIL','payment_success',$4)
     RETURNING id, channel, recipient, template, retry_count`,
    [payment.user_id, payment.id, user.phone, user.email],
  );
  for (const row of rows) {
    await attemptSend(row, payment.id, payment.amount);
  }
}

export async function retryFailedNotifications(maxRetry = 3) {
  const failed = await query<NotificationRow & { payment_id: number; amount: string }>(
    `SELECT n.id, n.channel, n.recipient, n.template, n.retry_count,
            n.payment_id, p.amount::text AS amount
     FROM notifications n JOIN payments p ON p.id = n.payment_id
     WHERE n.status = 'FAILED' AND n.retry_count < $1
     ORDER BY n.id LIMIT 20`,
    [maxRetry],
  );
  for (const row of failed) {
    await attemptSend(row, row.payment_id, row.amount);
  }
  return failed.length;
}

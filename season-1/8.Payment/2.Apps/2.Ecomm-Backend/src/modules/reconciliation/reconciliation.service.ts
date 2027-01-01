import { rawDb, query, queryOne } from "../../database/pool.js";

export async function queueManual(
  paymentId: number,
  gatewayStatus: string,
  remarks?: string,
) {
  const existing = await queryOne(
    `SELECT id FROM reconciliation_logs WHERE payment_id = $1 AND match_status = 'PENDING_MANUAL'`,
    [paymentId],
  );
  if (existing) return;
  await rawDb.query(
    `INSERT INTO reconciliation_logs (payment_id, gateway_status, bank_status, match_status, remarks)
     VALUES ($1,$2,'UNKNOWN','PENDING_MANUAL',$3)`,
    [paymentId, gatewayStatus, remarks ?? null],
  );
}

export async function resolveReconciliation(paymentId: number, gatewayStatus: string) {
  await rawDb.query(
    `UPDATE reconciliation_logs
     SET match_status = 'MATCH', gateway_status = $2, checked_at = now(), remarks = 'Resolved by status inquiry'
     WHERE payment_id = $1 AND match_status = 'PENDING_MANUAL'`,
    [paymentId, gatewayStatus],
  );
}

export async function pendingManualPayments() {
  return query(
    `SELECT r.id AS log_id, p.*
     FROM reconciliation_logs r JOIN payments p ON p.id = r.payment_id
     WHERE r.match_status = 'PENDING_MANUAL' AND p.status IN ('INITIATED','PENDING')
     ORDER BY r.id LIMIT 20`,
  );
}

export async function markReconciliation(logId: number, gatewayStatus: string, remarks: string) {
  await rawDb.query(
    `UPDATE reconciliation_logs SET gateway_status = $2, checked_at = now(), remarks = $3 WHERE id = $1`,
    [logId, gatewayStatus, remarks],
  );
}

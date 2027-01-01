/**
 * Layer: pages > customer/Dashboard > Parts
 * Purpose: account numbers row, loaded on demand
 * Used by: customer Dashboard.Layout
 */

import { KpiRow } from "@/components/organisms";
import type { KpiSectionProps } from "./KpiSection.Types";
import styles from "./KpiSection.Styles.module.css";

export function KpiSection({ items }: KpiSectionProps) {
  return (
    <div className={styles.root}>
      <KpiRow
        label="Your account at a glance"
        items={items}
        upLabel="Up"
        downLabel="Down"
        flatLabel="No change"
      />
    </div>
  );
}

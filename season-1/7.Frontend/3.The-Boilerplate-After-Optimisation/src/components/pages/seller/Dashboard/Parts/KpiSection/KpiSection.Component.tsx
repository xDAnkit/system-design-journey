/**
 * Layer: pages > seller/Dashboard > Parts
 * Purpose: seller numbers row, loaded on demand
 * Used by: seller Dashboard.Layout
 */

import { KpiRow } from "@/components/organisms";
import type { KpiSectionProps } from "./KpiSection.Types";
import styles from "./KpiSection.Styles.module.css";

export function KpiSection({ items }: KpiSectionProps) {
  return (
    <div className={styles.root}>
      <KpiRow
        label="Seller numbers at a glance"
        items={items}
        upLabel="Up"
        downLabel="Down"
        flatLabel="No change"
      />
    </div>
  );
}

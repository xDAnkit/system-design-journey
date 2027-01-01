/**
 * Layer: pages > admin/Dashboard > Parts
 * Purpose: today numbers row, loaded on demand
 * Used by: admin Dashboard.Layout
 */

import { KpiRow } from "@/components/organisms";
import type { KpiSectionProps } from "./KpiSection.Types";
import styles from "./KpiSection.Styles.module.css";

export function KpiSection({ items }: KpiSectionProps) {
  return (
    <div className={styles.root}>
      <KpiRow
        label="Today at a glance"
        items={items}
        upLabel="Up"
        downLabel="Down"
        flatLabel="No change"
      />
    </div>
  );
}

/**
 * Layer: organisms > Footer
 * Purpose: closing block with brand, link columns and legal line
 * Used by: MainLayout
 * TODO: newsletter slot, social icon row
 */

import { Text } from "@/components/atoms";
import { Menu } from "@/components/molecules";
import type { FooterProps } from "./Footer.Types";
import styles from "./Footer.Styles.module.css";

export function Footer({ brand, tagline, columns, legal }: FooterProps) {
  return (
    <footer className={styles.root}>
      <div className={styles.grid}>
        <div className={styles.intro} aria-label={brand}>
          <span className={styles.logo} aria-hidden="true">
            <span className={styles.logoWord}>
              <span className={styles.logoJal}>Jal</span>
              <span className={styles.logoDi}>di</span>
            </span>
            <span className={styles.logoSub}>THE LATE</span>
          </span>
          <Text size="sm" tone="muted">
            {tagline}
          </Text>
        </div>

        {columns.map((column) => (
          <div key={column.id} className={styles.column}>
            <Text as="p" size="sm" weight="bold">
              {column.title}
            </Text>
            <Menu label={column.title} items={column.items} />
          </div>
        ))}
      </div>

      <div className={styles.legal}>
        <Text size="xs" tone="muted">
          {legal}
        </Text>
      </div>
    </footer>
  );
}

/**
 * Layer: templates > LazyVisible
 * Purpose: loads a section module once it scrolls near the viewport
 * Used by: admin, customer and seller dashboard Layouts, public Home Layout
 */

import { useEffect, useState, type ComponentType } from "react";
import { useInView } from "react-intersection-observer";
import { Spinner, Text } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import type { LazyVisibleProps } from "./LazyVisible.Types";
import styles from "./LazyVisible.Styles.module.css";

export function LazyVisible<P extends object>({
  cached,
  load,
  componentProps,
  loadingLabel,
  variant = "section",
  className,
}: LazyVisibleProps<P>) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: "0px",
    threshold: 0.01,
  });
  const [Loaded, setLoaded] = useState<ComponentType<P> | null>(() =>
    cached(),
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!inView || Loaded || failed) return;

    let active = true;
    load()
      .then((component) => {
        if (active) setLoaded(() => component);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [inView, Loaded, failed, load]);

  if (Loaded) {
    return <Loaded {...componentProps} />;
  }

  return (
    <div
      ref={ref}
      className={cx(styles.root, styles[variant], className)}
      role="status"
      aria-busy="true"
      aria-label={loadingLabel}
    >
      {failed ? (
        <Text size="sm" tone="muted">
          Could not load this section.
        </Text>
      ) : (
        <Spinner size="md" label={loadingLabel} />
      )}
    </div>
  );
}

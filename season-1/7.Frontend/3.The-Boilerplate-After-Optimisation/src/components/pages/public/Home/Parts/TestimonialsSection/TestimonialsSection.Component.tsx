/**
 * Layer: pages > public/Home > Parts
 * Purpose: customer testimonials carousel fetched from the home API on scroll
 * Used by: Home.Layout
 */

import { useEffect, useRef, useState } from "react";
import { Avatar, Heading, Spinner, Text } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import type { HomeTestimonial } from "../../Home.Types";
import type { TestimonialsSectionProps } from "./TestimonialsSection.Types";
import styles from "./TestimonialsSection.Styles.module.css";

export function TestimonialsSection({ load }: TestimonialsSectionProps) {
  const [testimonials, setTestimonials] = useState<HomeTestimonial[] | null>(
    null,
  );
  const [failed, setFailed] = useState(false);
  const [testimonialScroll, setTestimonialScroll] = useState({
    prev: false,
    next: true,
  });
  const testimonialTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    load()
      .then((items) => {
        if (active) setTestimonials(items);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [load]);

  function handleTestimonialScroll() {
    const track = testimonialTrackRef.current;
    if (!track) return;
    const prev = track.scrollLeft > 0;
    const next =
      Math.ceil(track.scrollLeft + track.clientWidth) < track.scrollWidth;
    setTestimonialScroll((current) =>
      current.prev === prev && current.next === next ? current : { prev, next },
    );
  }

  function scrollTestimonials(direction: -1 | 1) {
    const track = testimonialTrackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("[data-testimonial-card]");
    if (!card) return;
    const gap =
      Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: "smooth",
    });
  }

  return (
    <section
      className={cx(styles.section, styles.testimonialSection)}
      aria-label="Customer testimonials"
    >
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitleGroup}>
          <Text
            as="p"
            size="xs"
            tone="brand"
            weight="bold"
            className={styles.eyebrow}
          >
            Customer stories
          </Text>
          <Heading level={2} size="lg">
            Trusted by everyday shoppers
          </Heading>
          <Text size="sm" tone="muted">
            Real feedback from verified buyers across India on products,
            delivery and support.
          </Text>
        </div>

        <div className={styles.testimonialControls}>
          <div className={styles.testimonialScore}>
            <span className={styles.testimonialScoreValue}>4.8</span>
            <span className={styles.testimonialScoreMeta}>
              <span
                className={styles.testimonialScoreStars}
                aria-hidden="true"
              >
                ★★★★★
              </span>
              <span>Verified buyer rating</span>
            </span>
          </div>
          <div className={styles.testimonialArrows}>
            <button
              type="button"
              className={styles.testimonialArrow}
              aria-label="Previous testimonials"
              onClick={() => scrollTestimonials(-1)}
              disabled={!testimonialScroll.prev}
            >
              ←
            </button>
            <button
              type="button"
              className={styles.testimonialArrow}
              aria-label="Next testimonials"
              onClick={() => scrollTestimonials(1)}
              disabled={!testimonialScroll.next}
            >
              →
            </button>
          </div>
        </div>
      </div>

      {testimonials === null ? (
        <div className={styles.state} role="status" aria-busy="true">
          {failed ? (
            <Text size="sm" tone="muted">
              Could not load customer testimonials.
            </Text>
          ) : (
            <Spinner size="md" label="Loading customer testimonials" />
          )}
        </div>
      ) : (
        <div
          ref={testimonialTrackRef}
          className={styles.testimonialTrack}
          role="region"
          aria-label="Customer reviews carousel"
          tabIndex={0}
          onScroll={handleTestimonialScroll}
        >
          {testimonials.map((item) => (
            <article
              key={item.id}
              className={styles.testimonialCard}
              data-testimonial-card
            >
              <div className={styles.testimonialTop}>
                <span
                  className={styles.testimonialQuoteMark}
                  aria-hidden="true"
                >
                  “
                </span>
                <span
                  className={styles.testimonialStars}
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {"★".repeat(item.rating)}
                  <span
                    className={styles.testimonialStarsMuted}
                    aria-hidden="true"
                  >
                    {"★".repeat(5 - item.rating)}
                  </span>
                </span>
              </div>

              <p className={styles.testimonialQuote}>{item.quote}</p>

              <div className={styles.testimonialFooter}>
                <Avatar name={item.name} size="md" />
                <div className={styles.testimonialPerson}>
                  <p className={styles.testimonialName}>{item.name}</p>
                  <p className={styles.testimonialMeta}>
                    {item.role}, {item.location}
                  </p>
                </div>
              </div>

              <div className={styles.testimonialProof}>
                <span className={styles.testimonialVerified}>
                  ✓ Verified buyer
                </span>
                <span className={styles.testimonialPurchase}>
                  Purchased: {item.purchase}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

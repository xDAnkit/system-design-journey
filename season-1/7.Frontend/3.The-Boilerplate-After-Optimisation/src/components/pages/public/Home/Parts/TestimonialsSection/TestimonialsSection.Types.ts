import type { HomeTestimonial } from "../../Home.Types";

export type TestimonialsSectionProps = {
  load: () => Promise<HomeTestimonial[]>;
};

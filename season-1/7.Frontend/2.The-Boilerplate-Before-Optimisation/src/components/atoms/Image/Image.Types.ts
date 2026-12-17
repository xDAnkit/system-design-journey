export type ImageRatio = "square" | "wide" | "portrait";

export interface ImageProps {
  src: string;
  alt: string;
  ratio?: ImageRatio;
  rounded?: boolean;
  loading?: "lazy" | "eager";
  className?: string;
}

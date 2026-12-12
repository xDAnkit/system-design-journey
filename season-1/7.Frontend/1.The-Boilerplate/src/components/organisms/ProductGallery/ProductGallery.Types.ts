export interface GalleryImage {
  id: string
  src: string
  alt: string
}

export interface ProductGalleryProps {
  images: GalleryImage[]
  activeId: string
  label: string
  thumbnailsLabel: string
  onSelect: (id: string) => void
  onPrevious: () => void
  onNext: () => void
}

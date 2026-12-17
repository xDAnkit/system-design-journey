/**
 * Layer: organisms > ImagePreview
 * Purpose: full size view of one product image with a close action
 * Used by: ProductGallery, admin product form
 * TODO: zoom and pan, keyboard escape handled by the template
 */

import { Button, Image } from '@/components/atoms'
import type { ImagePreviewProps } from './ImagePreview.Types'
import styles from './ImagePreview.Styles.module.css'

export function ImagePreview({ src, alt, label, closeLabel, onClose }: ImagePreviewProps) {
  return (
    <div className={styles.root} role="dialog" aria-modal="true" aria-label={label}>
      <div className={styles.frame}>
        <Image src={src} alt={alt} ratio="square" rounded />
      </div>

      <Button variant="secondary" size="sm" ariaLabel={closeLabel} onClick={onClose}>
        {closeLabel}
      </Button>
    </div>
  )
}

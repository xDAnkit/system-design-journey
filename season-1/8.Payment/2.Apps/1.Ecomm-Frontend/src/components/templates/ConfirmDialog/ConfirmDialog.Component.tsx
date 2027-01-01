/**
 * Layer: templates > ConfirmDialog
 * Purpose: yes or no dialog built on the Modal shell
 * Used by: remove from cart, cancel order, delete product
 * TODO: loading state while the action runs
 */

import { Button, Text } from '@/components/atoms'
import { ButtonGroup } from '@/components/molecules'
import { Modal } from '../Modal/Modal.Component'
import type { ConfirmDialogProps } from './ConfirmDialog.Types'

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      title={title}
      closeLabel={cancelLabel}
      onClose={onCancel}
      footer={
        <ButtonGroup label={title}>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </ButtonGroup>
      }
    >
      <Text size="sm" tone="muted">
        {body}
      </Text>
    </Modal>
  )
}

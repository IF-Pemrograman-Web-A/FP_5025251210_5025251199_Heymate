import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm Delete',
    message = 'Are you sure you want to delete this item?',
    confirmText = 'Delete',
    loading = false,
}) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <p className="text-sm text-neutral-700 mb-6">{message}</p>
        <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
            </Button>
            <Button variant="danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmText}
            </Button>
        </div>
        </Modal>
    );
}
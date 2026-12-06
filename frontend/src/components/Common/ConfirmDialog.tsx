import React, { useEffect, useRef } from 'react';

interface ConfirmDialogProps {
    open: boolean;
    judul: string;
    pesan: string;
    labelKonfirmasi?: string;
    labelBatal?: string;
    sedangMemproses?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    judul,
    pesan,
    labelKonfirmasi = 'Ya, Hapus',
    labelBatal = 'Batal',
    sedangMemproses = false,
    onConfirm,
    onCancel,
}) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleClose = () => {
            dialog.returnValue = '';
            onCancel();
        };

        dialog.addEventListener('close', handleClose);
        return () => dialog.removeEventListener('close', handleClose);
    }, [onCancel]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="confirm-dialog-title"
            className="w-[min(92vw,420px)] rounded-xl border border-white-light bg-white p-6 text-black shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white"
        >
            <h1 id="confirm-dialog-title" className="mb-2 text-lg font-bold">
                {judul}
            </h1>
            <p className="mb-6 text-sm text-white-dark">{pesan}</p>
            <div className="flex flex-wrap justify-end gap-2.5">
                <button
                    type="button"
                    autoFocus
                    onClick={onCancel}
                    disabled={sedangMemproses}
                    className="btn btn-outline-dark min-h-[44px]"
                >
                    {labelBatal}
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={sedangMemproses}
                    className="btn btn-danger min-h-[44px]"
                >
                    {sedangMemproses ? 'Memproses...' : labelKonfirmasi}
                </button>
            </div>
        </dialog>
    );
};

export default ConfirmDialog;

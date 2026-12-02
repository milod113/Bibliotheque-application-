import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Shows the success / error flash message sent by the server after an action. */
export function FlashMessages() {
    const { flash } = usePage<SharedData>().props;
    const [visible, setVisible] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        if (flash?.error) setVisible({ type: 'error', text: flash.error });
        else if (flash?.success) setVisible({ type: 'success', text: flash.success });
        else return;

        const timer = setTimeout(() => setVisible(null), 5000);
        return () => clearTimeout(timer);
    }, [flash]);

    if (!visible) return null;

    const isError = visible.type === 'error';

    return (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
            <div
                role={isError ? 'alert' : 'status'}
                className={`pointer-events-auto flex max-w-lg items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
                    isError ? 'border-destructive/20 bg-danger-soft text-destructive' : 'border-success/20 bg-success-soft text-success'
                }`}
            >
                {isError ? <XCircle className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0" />}
                <span className="flex-1">{visible.text}</span>
                <button type="button" onClick={() => setVisible(null)} aria-label="Fermer" className="opacity-70 hover:opacity-100">
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}

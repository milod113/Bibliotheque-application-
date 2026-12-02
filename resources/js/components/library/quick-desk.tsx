import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import { cn } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { ScanBarcode } from 'lucide-react';
import { useState } from 'react';

/** Counter desk: lend a copy to a reader, or record a return, by scanning barcodes. */
export function QuickDesk() {
    const { t } = useTrans();
    const [mode, setMode] = useState<'lend' | 'return'>('lend');
    const lend = useForm({ reader: '', barcode: '' });
    const giveBack = useForm({ barcode: '', condition: 'good' });

    return (
        <section className="bg-card rounded-2xl border p-5">
            <h2 className="flex items-center gap-2 font-semibold">
                <ScanBarcode className="text-primary size-5" /> {t('Comptoir')}
            </h2>
            <div className="bg-muted mt-4 grid grid-cols-2 rounded-xl p-1">
                {(['lend', 'return'] as const).map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={cn('min-h-9 rounded-lg text-sm font-medium', mode === m ? 'bg-background shadow-sm' : 'text-muted-foreground')}
                    >
                        {m === 'lend' ? t('Prêt direct') : t('Retour')}
                    </button>
                ))}
            </div>

            {mode === 'lend' ? (
                <form
                    className="mt-4 space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        lend.post(route('agent.loans.store'), { preserveScroll: true, onSuccess: () => lend.reset() });
                    }}
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="desk-reader">{t('Matricule ou email du lecteur')}</Label>
                        <Input id="desk-reader" value={lend.data.reader} onChange={(e) => lend.setData('reader', e.target.value)} placeholder="LEC001" required />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="desk-barcode">{t("Code-barres de l'exemplaire")}</Label>
                        <Input id="desk-barcode" dir="ltr" value={lend.data.barcode} onChange={(e) => lend.setData('barcode', e.target.value)} placeholder="CHU-000001" required />
                    </div>
                    <Button className="w-full" disabled={lend.processing}>
                        {t('Enregistrer le prêt')}
                    </Button>
                </form>
            ) : (
                <form
                    className="mt-4 space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        giveBack.post(route('agent.loans.return-barcode'), { preserveScroll: true, onSuccess: () => giveBack.reset() });
                    }}
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="ret-barcode">{t("Code-barres de l'exemplaire")}</Label>
                        <Input id="ret-barcode" dir="ltr" value={giveBack.data.barcode} onChange={(e) => giveBack.setData('barcode', e.target.value)} placeholder="CHU-000001" required />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="ret-condition">{t('État au retour')}</Label>
                        <select
                            id="ret-condition"
                            value={giveBack.data.condition}
                            onChange={(e) => giveBack.setData('condition', e.target.value)}
                            className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                        >
                            <option value="good">{t('Bon état')}</option>
                            <option value="worn">{t('Usé')}</option>
                            <option value="damaged">{t('Abîmé')}</option>
                        </select>
                    </div>
                    <Button className="w-full" variant="secondary" disabled={giveBack.processing}>
                        {t('Enregistrer le retour')}
                    </Button>
                </form>
            )}
        </section>
    );
}

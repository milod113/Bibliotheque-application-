import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import { type Book } from '@/types';
import { useForm } from '@inertiajs/react';
import { CalendarDays, Clock, LoaderCircle, MapPin } from 'lucide-react';
import { BookCover } from './book-cover';

interface Props {
    book: Book | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rules?: { loan_days: number; pickup_hours: number };
}

export function ReserveDialog({ book, open, onOpenChange, rules = { loan_days: 15, pickup_hours: 48 } }: Props) {
    const { t } = useTrans();
    const { data, setData, post, processing, reset, transform } = useForm({ note: '' });

    if (!book) return null;

    const submit = () => {
        transform((d) => ({ ...d, book_id: book.id }));
        post(route('reservations.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('Confirmer la réservation')}</DialogTitle>
                    <DialogDescription>{t("L'agent de bibliothèque validera votre demande et mettra un exemplaire de côté.")}</DialogDescription>
                </DialogHeader>

                <div className="flex gap-4">
                    <BookCover book={book} size="sm" className="w-20 shrink-0" />
                    <div className="min-w-0">
                        <p className="leading-snug font-semibold">{book.title}</p>
                        <p className="text-muted-foreground mt-1 text-sm">{book.authors}</p>
                        {book.shelf_location && (
                            <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-xs">
                                <MapPin className="size-3.5" /> {book.shelf_location}
                            </p>
                        )}
                    </div>
                </div>

                <ul className="bg-muted/60 space-y-2 rounded-xl p-4 text-sm">
                    <li className="flex items-center gap-2">
                        <Clock className="text-primary size-4 shrink-0" />
                        {t('Retrait au comptoir sous :h h après validation', { h: rules.pickup_hours })}
                    </li>
                    <li className="flex items-center gap-2">
                        <CalendarDays className="text-primary size-4 shrink-0" />
                        {t('Durée du prêt : :d jours', { d: rules.loan_days })}
                    </li>
                </ul>

                <div className="grid gap-2">
                    <Label htmlFor="note">{t('Message pour l’agent (facultatif)')}</Label>
                    <textarea
                        id="note"
                        rows={2}
                        value={data.note}
                        onChange={(e) => setData('note', e.target.value)}
                        className="border-input bg-background focus-visible:ring-ring rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    />
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {t('Annuler')}
                    </Button>
                    <Button onClick={submit} disabled={processing}>
                        {processing && <LoaderCircle className="animate-spin" />}
                        {t('Réserver ce livre')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

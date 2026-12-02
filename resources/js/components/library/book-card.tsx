import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import { type Book } from '@/types';
import { Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { AvailabilityBadge } from './availability-badge';
import { BookCover } from './book-cover';

interface Props {
    book: Book;
    mine?: boolean;
    blocked?: boolean;
    onReserve?: (book: Book) => void;
}

export function BookCard({ book, mine = false, blocked = false, onReserve }: Props) {
    const { t } = useTrans();
    const available = book.available_copies_count ?? 0;

    return (
        <article className="group bg-card flex flex-col overflow-hidden rounded-2xl border transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <Link href={route('catalog.show', book.id)} className="bg-muted/50 block p-4 pb-0" tabIndex={-1} aria-hidden>
                <BookCover book={book} className="mx-auto max-w-[150px] transition-transform group-hover:scale-[1.02]" />
            </Link>
            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 leading-snug font-semibold">
                        <Link href={route('catalog.show', book.id)} className="hover:text-primary">
                            {book.title}
                        </Link>
                    </h3>
                    <p className="text-muted-foreground mt-1 line-clamp-1 text-sm">{book.authors}</p>
                    {(book.edition || book.year) && (
                        <p className="text-muted-foreground/80 mt-0.5 text-xs">{[book.edition, book.year].filter(Boolean).join(' · ')}</p>
                    )}
                </div>
                <AvailabilityBadge available={available} total={book.total_copies_count} className="self-start" />
                {mine ? (
                    <Button variant="secondary" className="w-full" asChild>
                        <Link href={route('space.index')}>
                            <Check /> {t('Dans mon espace')}
                        </Link>
                    </Button>
                ) : (
                    <Button className="w-full" disabled={available === 0 || blocked} onClick={() => onReserve?.(book)}>
                        {available === 0 ? t('Indisponible') : t('Réserver')}
                    </Button>
                )}
            </div>
        </article>
    );
}

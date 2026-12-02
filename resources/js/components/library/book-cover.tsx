import { useTrans } from '@/hooks/use-trans';
import { cn } from '@/lib/utils';
import { type Book } from '@/types';
import { BookOpen } from 'lucide-react';

/** Uses the uploaded cover when there is one, otherwise draws a clean cover in the specialty's color. */
export function BookCover({ book, className, size = 'md' }: { book: Book; className?: string; size?: 'sm' | 'md' | 'lg' }) {
    const { nameOf } = useTrans();
    const color = book.category?.color ?? '#0B5FA5';

    if (book.cover_url) {
        return <img src={book.cover_url} alt="" className={cn('aspect-[3/4] w-full rounded-lg object-cover shadow-sm', className)} />;
    }

    const shortTitle = book.title.split(/[.:]/)[0];

    // Thumbnails are too small for text: show the specialty color and an icon only.
    if (size === 'sm') {
        return (
            <div className={cn('relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-md text-white shadow-sm', className)} style={{ backgroundColor: color }} aria-hidden>
                <div className="absolute inset-y-0 start-0 w-1.5 bg-black/15" />
                <BookOpen className="size-4 text-white/85" />
            </div>
        );
    }

    return (
        <div
            className={cn('relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-lg p-3 text-white shadow-sm', className)}
            style={{ backgroundColor: color }}
            aria-hidden
        >
            <div className="absolute inset-y-0 start-0 w-2 bg-black/15" />
            <div className="absolute -end-6 -bottom-6 size-24 rounded-full bg-white/10" />
            <span className={cn('ms-1 font-medium tracking-wide text-white/85 uppercase', 'text-[10px]')}>
                {nameOf(book.category)}
            </span>
            <div className="ms-1">
                <p className={cn('leading-tight font-semibold', size === 'lg' ? 'text-xl' : 'line-clamp-4 text-sm')}>
                    {shortTitle}
                </p>
                {book.edition && <p className="mt-1 text-[11px] text-white/80">{book.edition}</p>}
            </div>
            <BookOpen className={cn('ms-1 text-white/70', 'size-4')} />
        </div>
    );
}

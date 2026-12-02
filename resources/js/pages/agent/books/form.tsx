import { BookCover } from '@/components/library/book-cover';
import { PageHeader } from '@/components/library/page-header';
import { StatusPill } from '@/components/library/status-pill';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { conditionLabel, copyStatusLabel, copyTone } from '@/lib/library';
import { type Book, type Category, type Copy } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Props {
    book: Book | null;
    copies: Copy[];
    categories: Category[];
}

export default function BookForm({ book, copies, categories }: Props) {
    const { t, nameOf } = useTrans();
    const [newCopies, setNewCopies] = useState(1);

    const { data, setData, post, processing, errors } = useForm({
        category_id: book?.category_id ?? categories[0]?.id ?? '',
        title: book?.title ?? '',
        subtitle: book?.subtitle ?? '',
        authors: book?.authors ?? '',
        isbn: book?.isbn ?? '',
        publisher: book?.publisher ?? '',
        edition: book?.edition ?? '',
        year: book?.year ?? '',
        language: book?.language ?? 'fr',
        pages: book?.pages ?? '',
        description: book?.description ?? '',
        shelf_location: book?.shelf_location ?? '',
        cover: null as File | null,
        copies_count: 1,
        _method: book ? 'put' : 'post',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        // Files need multipart: Laravel reads _method=put to route the update.
        post(book ? route('agent.books.update', book.id) : route('agent.books.store'), { forceFormData: true, preserveScroll: true });
    };

    const field = (name: keyof typeof data, label: string, props: React.ComponentProps<typeof Input> = {}) => (
        <div className="grid gap-1.5">
            <Label htmlFor={name}>{label}</Label>
            <Input id={name} value={(data[name] as string | number) ?? ''} onChange={(e) => setData(name, e.target.value as never)} {...props} />
            <InputError message={errors[name as keyof typeof errors]} />
        </div>
    );

    const preview = { ...(book ?? {}), ...data, category: categories.find((c) => c.id === Number(data.category_id)), cover_url: book?.cover_url ?? null } as unknown as Book;

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('Catalogue'), href: route('agent.books.index') },
                { title: book ? book.title : t('Nouveau livre'), href: '#' },
            ]}
        >
            <Head title={book ? book.title : t('Nouveau livre')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={book ? t('Modifier le livre') : t('Nouveau livre')}
                    actions={
                        book && (
                            <Button
                                variant="ghost"
                                className="text-destructive"
                                onClick={() => confirm(t('Supprimer ce livre du catalogue ?')) && router.delete(route('agent.books.destroy', book.id))}
                            >
                                <Trash2 /> {t('Supprimer')}
                            </Button>
                        )
                    }
                />

                <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
                    <form onSubmit={submit} className="bg-card space-y-5 rounded-2xl border p-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">{field('title', t('Titre'), { required: true })}</div>
                            {field('subtitle', t('Sous-titre'))}
                            {field('authors', t('Auteur(s)'), { required: true })}
                            <div className="grid gap-1.5">
                                <Label htmlFor="category_id">{t('Spécialité')}</Label>
                                <select
                                    id="category_id"
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', Number(e.target.value))}
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {nameOf(c)}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.category_id} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="language">{t('Langue')}</Label>
                                <select
                                    id="language"
                                    value={data.language}
                                    onChange={(e) => setData('language', e.target.value as Book['language'])}
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                >
                                    <option value="fr">{t('Français')}</option>
                                    <option value="en">{t('Anglais')}</option>
                                    <option value="ar">{t('Arabe')}</option>
                                </select>
                            </div>
                            {field('edition', t('Édition'))}
                            {field('year', t('Année'), { type: 'number' })}
                            {field('publisher', t('Éditeur'))}
                            {field('isbn', 'ISBN', { dir: 'ltr' })}
                            {field('pages', t('Pages'), { type: 'number' })}
                            {field('shelf_location', t('Emplacement (rayon)'), { placeholder: 'Rayon A-01' })}
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="description">{t('Résumé')}</Label>
                                <textarea
                                    id="description"
                                    rows={4}
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="cover">{t('Couverture (image)')}</Label>
                                <Input id="cover" type="file" accept="image/*" onChange={(e) => setData('cover', e.target.files?.[0] ?? null)} />
                                <InputError message={errors.cover} />
                            </div>
                            {!book && field('copies_count', t("Nombre d'exemplaires"), { type: 'number', min: 0, max: 50 })}
                        </div>
                        <div className="flex justify-end gap-2 border-t pt-5">
                            <Button type="submit" disabled={processing}>
                                {book ? t('Enregistrer') : t('Ajouter au catalogue')}
                            </Button>
                        </div>
                    </form>

                    <div className="space-y-6">
                        <div className="bg-muted/50 rounded-2xl p-6">
                            <BookCover book={preview} className="mx-auto max-w-[180px]" />
                        </div>

                        {book && (
                            <section className="bg-card rounded-2xl border p-5">
                                <h2 className="font-semibold">{t('Exemplaires')}</h2>
                                <ul className="mt-4 space-y-2">
                                    {copies.map((c) => (
                                        <li key={c.id} className="rounded-xl border p-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-mono text-sm" dir="ltr">
                                                    {c.barcode}
                                                </span>
                                                <StatusPill tone={copyTone[c.status]}>{t(copyStatusLabel[c.status])}</StatusPill>
                                            </div>
                                            {c.active_loan?.user && <p className="text-muted-foreground mt-1 text-xs">{t('Chez :name', { name: c.active_loan.user.name })}</p>}
                                            {!['loaned', 'reserved'].includes(c.status) && (
                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <select
                                                        aria-label={t('Statut')}
                                                        value={c.status}
                                                        onChange={(e) => router.patch(route('agent.copies.update', c.id), { status: e.target.value }, { preserveScroll: true })}
                                                        className="border-input bg-background h-8 rounded-md border px-2 text-xs"
                                                    >
                                                        {(['available', 'maintenance', 'lost'] as const).map((s) => (
                                                            <option key={s} value={s}>
                                                                {t(copyStatusLabel[s])}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        aria-label={t('État')}
                                                        value={c.condition}
                                                        onChange={(e) => router.patch(route('agent.copies.update', c.id), { condition: e.target.value }, { preserveScroll: true })}
                                                        className="border-input bg-background h-8 rounded-md border px-2 text-xs"
                                                    >
                                                        {Object.entries(conditionLabel).map(([k, v]) => (
                                                            <option key={k} value={k}>
                                                                {t(v)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive ms-auto h-8"
                                                        aria-label={t('Supprimer')}
                                                        onClick={() => confirm(t('Supprimer cet exemplaire ?')) && router.delete(route('agent.copies.destroy', c.id), { preserveScroll: true })}
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-4 flex gap-2">
                                    <Input type="number" min={1} max={50} value={newCopies} onChange={(e) => setNewCopies(Number(e.target.value))} className="w-20" aria-label={t("Nombre d'exemplaires")} />
                                    <Button
                                        variant="secondary"
                                        className="flex-1"
                                        onClick={() => router.post(route('agent.books.copies.store', book.id), { count: newCopies }, { preserveScroll: true })}
                                    >
                                        <Plus /> {t('Ajouter des exemplaires')}
                                    </Button>
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

import InputError from '@/components/input-error';
import { PageHeader } from '@/components/library/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { type Category } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Categories({ categories }: { categories: Category[] }) {
    const { t } = useTrans();
    const [editing, setEditing] = useState<Category | null>(null);
    const form = useForm({ name_fr: '', name_ar: '', color: '#0B5FA5', icon: '' });

    const edit = (c: Category) => {
        setEditing(c);
        form.setData({ name_fr: c.name_fr, name_ar: c.name_ar, color: c.color, icon: c.icon ?? '' });
    };

    const reset = () => {
        setEditing(null);
        form.reset();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) form.put(route('admin.categories.update', editing.id), { onSuccess: reset, preserveScroll: true });
        else form.post(route('admin.categories.store'), { onSuccess: reset, preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: t('Spécialités'), href: route('admin.categories.index') }]}>
            <Head title={t('Spécialités')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader title={t('Spécialités')} description={t('Les rubriques du catalogue, en français et en arabe.')} />
                <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                    <ul className="bg-card divide-y rounded-2xl border">
                        {categories.map((c) => (
                            <li key={c.id} className="flex items-center gap-4 px-5 py-3">
                                <span className="size-8 shrink-0 rounded-lg" style={{ backgroundColor: c.color }} />
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium">{c.name_fr}</p>
                                    <p className="text-muted-foreground text-sm" dir="rtl">
                                        {c.name_ar}
                                    </p>
                                </div>
                                <span className="text-muted-foreground text-sm">{t(':n livre(s)', { n: c.books_count ?? 0 })}</span>
                                <Button size="icon" variant="ghost" aria-label={t('Modifier')} onClick={() => edit(c)}>
                                    <Pencil />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-destructive"
                                    aria-label={t('Supprimer')}
                                    onClick={() => confirm(t('Supprimer cette spécialité ?')) && router.delete(route('admin.categories.destroy', c.id), { preserveScroll: true })}
                                >
                                    <Trash2 />
                                </Button>
                            </li>
                        ))}
                    </ul>
                    <form onSubmit={submit} className="bg-card space-y-4 self-start rounded-2xl border p-5">
                        <h2 className="font-semibold">{editing ? t('Modifier la spécialité') : t('Nouvelle spécialité')}</h2>
                        <div className="grid gap-1.5">
                            <Label htmlFor="name_fr">{t('Nom en français')}</Label>
                            <Input id="name_fr" value={form.data.name_fr} onChange={(e) => form.setData('name_fr', e.target.value)} required />
                            <InputError message={form.errors.name_fr ?? (form.errors as Record<string, string>).slug} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="name_ar">{t('Nom en arabe')}</Label>
                            <Input id="name_ar" dir="rtl" value={form.data.name_ar} onChange={(e) => form.setData('name_ar', e.target.value)} required />
                            <InputError message={form.errors.name_ar} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="color">{t('Couleur')}</Label>
                            <Input id="color" type="color" value={form.data.color} onChange={(e) => form.setData('color', e.target.value)} className="h-10 w-24 p-1" />
                        </div>
                        <div className="flex gap-2">
                            <Button disabled={form.processing}>{editing ? t('Enregistrer') : t('Ajouter')}</Button>
                            {editing && (
                                <Button type="button" variant="ghost" onClick={reset}>
                                    {t('Annuler')}
                                </Button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}

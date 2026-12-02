import { type CopyStatus, type ReservationStatus } from '@/types';

export const reservationStatusLabel: Record<ReservationStatus, string> = {
    pending: 'En attente',
    validated: 'Validée · à retirer',
    loaned: 'Prêtée',
    returned: 'Rendue',
    cancelled: 'Annulée',
    rejected: 'Refusée',
    expired: 'Expirée',
};

export const copyStatusLabel: Record<CopyStatus, string> = {
    available: 'Disponible',
    reserved: 'Réservé',
    loaned: 'Prêté',
    maintenance: 'En réparation',
    lost: 'Perdu',
};

export const conditionLabel: Record<string, string> = {
    new: 'Neuf',
    good: 'Bon état',
    worn: 'Usé',
    damaged: 'Abîmé',
};

export const readerTypeLabel: Record<string, string> = {
    doctor: 'Médecin',
    resident: 'Résident',
    nurse: 'Infirmier(ère)',
    student: 'Étudiant(e)',
    staff: 'Personnel',
};

export const languageLabel: Record<string, string> = {
    fr: 'Français',
    ar: 'Arabe',
    en: 'Anglais',
};

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const toneClasses: Record<Tone, string> = {
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-destructive',
    info: 'bg-accent text-accent-foreground',
    neutral: 'bg-muted text-muted-foreground',
};

export const reservationTone: Record<ReservationStatus, Tone> = {
    pending: 'warning',
    validated: 'info',
    loaned: 'success',
    returned: 'neutral',
    cancelled: 'neutral',
    rejected: 'danger',
    expired: 'neutral',
};

export const copyTone: Record<CopyStatus, Tone> = {
    available: 'success',
    reserved: 'info',
    loaned: 'warning',
    maintenance: 'neutral',
    lost: 'danger',
};

import { LucideIcon } from 'lucide-react';

export type Locale = 'fr' | 'ar';
export type Role = 'reader' | 'agent' | 'admin';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    badge?: number | null;
    badgeTone?: 'default' | 'danger';
}

export interface LibraryInfo {
    max_books: number;
    active_count: number;
    unread_notifications: number;
    pending_reservations: number | null;
    overdue_loans: number | null;
}

export interface SharedData {
    name: string;
    locale: Locale;
    dir: 'ltr' | 'rtl';
    translations: Record<string, string>;
    auth: Auth;
    library: LibraryInfo | null;
    flash: { success: string | null; error: string | null };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    matricule?: string | null;
    role: Role;
    locale?: Locale;
    avatar?: string;
    email_verified_at?: string | null;
    created_at?: string;
    updated_at?: string;
    [key: string]: unknown;
}

export interface Service {
    id: number;
    name_fr: string;
    name_ar: string;
    users_count?: number;
}

export interface Category {
    id: number;
    name_fr: string;
    name_ar: string;
    slug: string;
    color: string;
    icon: string | null;
    books_count?: number;
}

export type CopyStatus = 'available' | 'reserved' | 'loaned' | 'maintenance' | 'lost';
export type ReservationStatus = 'pending' | 'validated' | 'loaned' | 'returned' | 'cancelled' | 'rejected' | 'expired';

export interface Book {
    id: number;
    category_id: number;
    category?: Category;
    title: string;
    subtitle: string | null;
    authors: string;
    isbn: string | null;
    publisher: string | null;
    edition: string | null;
    year: number | null;
    language: 'fr' | 'ar' | 'en';
    pages: number | null;
    description: string | null;
    cover_url: string | null;
    shelf_location: string | null;
    available_copies_count?: number;
    total_copies_count?: number;
}

export interface Copy {
    id: number;
    book_id: number;
    book?: Book;
    barcode: string;
    status: CopyStatus;
    condition: 'new' | 'good' | 'worn' | 'damaged';
    acquired_at?: string | null;
    active_loan?: (Loan & { user?: Pick<User, 'id' | 'name'> }) | null;
}

export interface Reader extends User {
    phone: string | null;
    reader_type: 'doctor' | 'resident' | 'nurse' | 'student' | 'staff' | null;
    service_id: number | null;
    service?: Service | null;
    is_active: boolean;
    active_loans_count?: number;
    overdue_loans_count?: number;
}

export interface Reservation {
    id: number;
    user_id: number;
    user?: Reader;
    book_id: number;
    book?: Book;
    copy_id: number | null;
    copy?: Copy | null;
    status: ReservationStatus;
    reader_note: string | null;
    reject_reason: string | null;
    validated_at: string | null;
    pickup_deadline: string | null;
    validator?: Pick<User, 'id' | 'name'> | null;
    created_at: string;
}

export interface Loan {
    id: number;
    user_id: number;
    user?: Reader;
    copy_id: number;
    copy?: Copy;
    loaned_at: string;
    due_at: string;
    renewed_count: number;
    returned_at: string | null;
    return_condition: string | null;
    is_overdue: boolean;
    days_left: number | null;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

export interface AppNotification {
    id: string;
    read: boolean;
    created_at: string;
    data: {
        status: ReservationStatus;
        book_id: number;
        book_title: string;
        pickup_deadline: string | null;
        reason: string | null;
    };
}

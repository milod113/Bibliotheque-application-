import { Search } from 'lucide-react';
import { useState } from 'react';

export function SearchInput({ value, placeholder, onSearch, label }: { value: string; placeholder: string; label: string; onSearch: (q: string) => void }) {
    const [q, setQ] = useState(value);

    return (
        <form
            role="search"
            className="relative w-full max-w-xs"
            onSubmit={(e) => {
                e.preventDefault();
                onSearch(q);
            }}
        >
            <Search className="text-muted-foreground absolute start-3 top-1/2 size-4 -translate-y-1/2" />
            <input
                aria-label={label}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={placeholder}
                className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-lg border ps-9 pe-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
            />
        </form>
    );
}

import { SVGAttributes } from 'react';

/** Open book with a medical cross. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4 7.5c3.5-1.5 8-1.5 12 1v17c-4-2.5-8.5-2.5-12-1z" />
            <path d="M28 7.5c-3.5-1.5-8-1.5-12 1v17c4-2.5 8.5-2.5 12-1z" />
            <path d="M22 11.5v5M19.5 14h5" />
        </svg>
    );
}

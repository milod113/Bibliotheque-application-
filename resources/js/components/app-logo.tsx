import { useTrans } from '@/hooks/use-trans';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    const { t } = useTrans();

    return (
        <>
            <div className="from-primary to-chart-2 flex aspect-square size-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm">
                <AppLogoIcon className="size-5" />
            </div>
            <div className="ms-1 grid flex-1 text-start leading-tight">
                <span className="truncate text-sm font-bold">{t('Bibliothèque CHU')}</span>
                <span className="text-muted-foreground truncate text-[11px]">{t('Bibliothèque médicale')}</span>
            </div>
        </>
    );
}

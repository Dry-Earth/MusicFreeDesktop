// ============================================================================
// MobileTabBar — 竖屏（手机布局）底部标签栏
// ============================================================================

import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { Home, FolderOpen, History, Settings, type LucideIcon } from 'lucide-react';
import { cn } from '@common/cn';
import { RoutePaths } from '../../../routes';
import './index.scss';

interface TabItem {
    key: string;
    label: string;
    icon: LucideIcon;
    path: string;
    match: (pathname: string) => boolean;
}

export default function MobileTabBar() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const tabs: TabItem[] = [
        {
            key: 'home',
            label: t('app.nav_home'),
            icon: Home,
            path: `/${RoutePaths.Home}`,
            match: (p) => p === '/' || p.startsWith(`/${RoutePaths.Home}`),
        },
        {
            key: 'local',
            label: t('app.nav_local'),
            icon: FolderOpen,
            path: `/${RoutePaths.LocalMusic}`,
            match: (p) => p.startsWith(`/${RoutePaths.LocalMusic}`),
        },
        {
            key: 'recent',
            label: t('history.title'),
            icon: History,
            path: `/${RoutePaths.RecentlyPlayed}`,
            match: (p) => p.startsWith(`/${RoutePaths.RecentlyPlayed}`),
        },
        {
            key: 'setting',
            label: t('settings.title'),
            icon: Settings,
            path: `/${RoutePaths.Setting}`,
            match: (p) => p.startsWith(`/${RoutePaths.Setting}`),
        },
    ];

    return (
        <nav className="l-mobile-tabbar">
            {tabs.map(({ key, label, icon: Icon, path, match }) => {
                const isActive = match(pathname);
                return (
                    <button
                        key={key}
                        type="button"
                        className={cn('l-mobile-tabbar__item', isActive && 'is-active')}
                        onClick={() => {
                            if (!isActive) navigate(path);
                        }}
                    >
                        <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                        <span className="l-mobile-tabbar__label">{label}</span>
                    </button>
                );
            })}
        </nav>
    );
}

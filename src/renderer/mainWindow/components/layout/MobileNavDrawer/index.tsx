import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAtomValue } from 'jotai/react';
import { useTranslation } from 'react-i18next';
import {
    Blocks,
    Clock,
    Download,
    Flame,
    FolderOpen,
    Palette,
    Settings,
    SlidersHorizontal,
    Trophy,
    X,
    type LucideIcon,
} from 'lucide-react';
import { cn } from '@common/cn';
import { RoutePaths } from '../../../routes';
import type { RoutePath } from '../../../routes';
import { closeMobileDrawer, mobileDrawerOpenAtom } from './mobileDrawerState';
import './index.scss';

interface DrawerItem {
    key: RoutePath;
    icon: LucideIcon;
    labelKey: string;
}

const DRAWER_GROUPS: Array<{ titleKey: string; items: DrawerItem[] }> = [
    {
        titleKey: 'app.nav_online',
        items: [
            { key: RoutePaths.Toplist, icon: Trophy, labelKey: 'toplist.title' },
            { key: RoutePaths.RecommendPlaylists, icon: Flame, labelKey: 'playlist.recommend' },
        ],
    },
    {
        titleKey: 'app.nav_local',
        items: [
            { key: RoutePaths.LocalMusic, icon: FolderOpen, labelKey: 'local_music.title' },
            { key: RoutePaths.Download, icon: Download, labelKey: 'download.title' },
            { key: RoutePaths.RecentlyPlayed, icon: Clock, labelKey: 'history.title' },
        ],
    },
    {
        titleKey: 'app.nav_main',
        items: [
            { key: RoutePaths.PluginManager, icon: Blocks, labelKey: 'plugin.plugin_management' },
            { key: RoutePaths.Theme, icon: Palette, labelKey: 'theme.title' },
            {
                key: RoutePaths.AudioEffect,
                icon: SlidersHorizontal,
                labelKey: 'audio_effect.title',
            },
            { key: RoutePaths.Setting, icon: Settings, labelKey: 'settings.title' },
        ],
    },
];

export default function MobileNavDrawer() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const open = useAtomValue(mobileDrawerOpenAtom);
    const activeSegment = pathname.split('/')[1] ?? '';

    useEffect(() => {
        closeMobileDrawer();
    }, [pathname]);

    useEffect(() => {
        return () => closeMobileDrawer();
    }, []);

    useEffect(() => {
        if (!open) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeMobileDrawer();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open]);

    return (
        <div className={cn('l-mobile-drawer', open && 'is-open')} aria-hidden={!open}>
            <div className="l-mobile-drawer__backdrop" onClick={closeMobileDrawer} />
            <aside className="l-mobile-drawer__panel">
                <div className="l-mobile-drawer__header">
                    <span className="l-mobile-drawer__brand">MusicFree</span>
                    <button
                        type="button"
                        className="l-mobile-drawer__close"
                        title={t('common.close')}
                        aria-label={t('common.close')}
                        onClick={closeMobileDrawer}
                    >
                        <X size={20} />
                    </button>
                </div>
                <nav className="l-mobile-drawer__nav">
                    {DRAWER_GROUPS.map((group) => (
                        <div key={group.titleKey} className="l-mobile-drawer__group">
                            <div className="l-mobile-drawer__group-title">{t(group.titleKey)}</div>
                            {group.items.map(({ key, icon: Icon, labelKey }) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={cn(
                                        'l-mobile-drawer__item',
                                        activeSegment === key && 'is-active',
                                    )}
                                    onClick={() => {
                                        if (activeSegment !== key) navigate(`/${key}`);
                                    }}
                                >
                                    <Icon size={18} />
                                    <span>{t(labelKey)}</span>
                                </button>
                            ))}
                        </div>
                    ))}
                </nav>
            </aside>
        </div>
    );
}

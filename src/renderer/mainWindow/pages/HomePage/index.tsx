import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
    Clock,
    Flame,
    FolderOpen,
    Heart,
    Plus,
    Trash2,
    Trophy,
    type LucideIcon,
} from 'lucide-react';
import { cn } from '@common/cn';
import { sourceLabel } from '@common/sourceLabel';
import { safeParse } from '@common/safeSerialize';
import playlistManager, { usePlaylistList, useStarredPlaylists } from '@infra/playlist/renderer';
import { DEFAULT_FAVORITE_PLAYLIST_ID } from '@infra/playlist/common/constant';
import type { ILocalPlaylistMeta, IStarredPlaylistItem } from '@appTypes/infra/playlist';
import { localPlaylistRoute, playlistRoute, RoutePaths } from '../../routes';
import { useIsPortrait } from '../../hooks/useIsPortrait';
import { Artwork } from '../../components/ui/Artwork';
import { showModal } from '../../components/ui/Modal/modalManager';
import './index.scss';

const QUICK_ACTIONS: Array<{ icon: LucideIcon; labelKey: string; path: string }> = [
    { icon: Flame, labelKey: 'playlist.recommend', path: `/${RoutePaths.RecommendPlaylists}` },
    { icon: Trophy, labelKey: 'toplist.title', path: `/${RoutePaths.Toplist}` },
    { icon: Clock, labelKey: 'history.title', path: `/${RoutePaths.RecentlyPlayed}` },
    { icon: FolderOpen, labelKey: 'local_music.title', path: `/${RoutePaths.LocalMusic}` },
];

export default function HomePage() {
    const isPortrait = useIsPortrait();
    if (!isPortrait) {
        return <Navigate to={localPlaylistRoute(DEFAULT_FAVORITE_PLAYLIST_ID)} replace />;
    }
    return <MobileHome />;
}

function MobileHome() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const playlists = usePlaylistList();
    const starredPlaylists = useStarredPlaylists();
    const [sheetTab, setSheetTab] = useState<'local' | 'starred'>('local');

    const visiblePlaylists = useMemo(() => {
        if (sheetTab === 'local') {
            return playlists;
        }
        return starredPlaylists;
    }, [sheetTab, playlists, starredPlaylists]);

    const handleCreatePlaylist = () => showModal('CreatePlaylistModal');

    const handleDeletePlaylist = (playlist: ILocalPlaylistMeta) => {
        showModal('ConfirmModal', {
            title: t('playlist.delete_sheet'),
            message: `${t('playlist.delete_sheet')}: ${playlist.title}?`,
            confirmDanger: true,
            onConfirm: () => playlistManager.removePlaylist(playlist.id),
        });
    };

    const handleUnstarPlaylist = (playlist: IStarredPlaylistItem) => {
        const title = playlist.title ?? '';
        showModal('ConfirmModal', {
            title: t('playlist.unstar'),
            message: `${t('playlist.unstar')}: ${title}?`,
            confirmDanger: true,
            onConfirm: () => playlistManager.unstarPlaylist(playlist),
        });
    };

    return (
        <div className="p-home">
            <div className="p-home__actions">
                {QUICK_ACTIONS.map(({ icon: Icon, labelKey, path }) => (
                    <button
                        key={labelKey}
                        type="button"
                        className="p-home__action"
                        onClick={() => navigate(path)}
                    >
                        <span className="p-home__action-icon">
                            <Icon size={22} />
                        </span>
                        <span className="p-home__action-label">{t(labelKey)}</span>
                    </button>
                ))}
            </div>

            <div className="p-home__sheet-header">
                <div className="p-home__sheet-tabs">
                    <button
                        type="button"
                        className={cn('p-home__sheet-tab', sheetTab === 'local' && 'is-active')}
                        onClick={() => setSheetTab('local')}
                    >
                        {t('playlist.created_sheets')}
                        <span className="p-home__sheet-count"> ({playlists.length})</span>
                    </button>
                    <button
                        type="button"
                        className={cn('p-home__sheet-tab', sheetTab === 'starred' && 'is-active')}
                        onClick={() => setSheetTab('starred')}
                    >
                        {t('playlist.starred_sheets')}
                        <span className="p-home__sheet-count"> ({starredPlaylists.length})</span>
                    </button>
                </div>
                <button
                    type="button"
                    className="p-home__sheet-add"
                    title={t('playlist.create_sheet')}
                    aria-label={t('playlist.create_sheet')}
                    onClick={handleCreatePlaylist}
                >
                    <Plus size={20} />
                </button>
            </div>

            {sheetTab === 'local' ? (
                <div className="p-home__sheet-list">
                    {playlists.map((playlist) => {
                        const isFavorite = playlist.id === DEFAULT_FAVORITE_PLAYLIST_ID;
                        const title = isFavorite
                            ? t('media.default_favorite_sheet_name')
                            : playlist.title;
                        return (
                            <div
                                key={playlist.id}
                                className="p-home__sheet-row"
                                onClick={() => navigate(localPlaylistRoute(playlist.id))}
                            >
                                <div className="p-home__sheet-cover">
                                    <Artwork
                                        src={
                                            playlist.artwork ?? playlist.latestArtwork ?? undefined
                                        }
                                        alt={title}
                                        size="sm"
                                        rounded="sm"
                                        className="p-home__sheet-artwork"
                                    />
                                    {isFavorite && (
                                        <span className="p-home__sheet-mask">
                                            <Heart size={14} fill="currentColor" />
                                        </span>
                                    )}
                                </div>
                                <div className="p-home__sheet-info">
                                    <span className="p-home__sheet-title">{title}</span>
                                    <span className="p-home__sheet-desc">
                                        {t('media.works_count', { count: playlist.worksNum })}
                                    </span>
                                </div>
                                {!isFavorite && (
                                    <button
                                        type="button"
                                        className="p-home__sheet-action"
                                        title={t('playlist.delete_sheet')}
                                        aria-label={t('playlist.delete_sheet')}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeletePlaylist(playlist);
                                        }}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="p-home__sheet-list">
                    {starredPlaylists.map((playlist) => {
                        const title = playlist.title ?? '';
                        return (
                            <div
                                key={`${playlist.platform}\0${playlist.id}`}
                                className="p-home__sheet-row"
                                onClick={() => {
                                    const fullItem = safeParse<IMusic.IPlaylistItem>(
                                        playlist.raw,
                                    ) ?? {
                                        platform: playlist.platform,
                                        id: playlist.id,
                                        title: title,
                                    };
                                    navigate(playlistRoute(playlist.platform, playlist.id), {
                                        state: { sheetItem: fullItem },
                                    });
                                }}
                            >
                                <div className="p-home__sheet-cover">
                                    <Artwork
                                        src={playlist.artwork ?? undefined}
                                        alt={title}
                                        size="sm"
                                        rounded="sm"
                                        className="p-home__sheet-artwork"
                                    />
                                </div>
                                <div className="p-home__sheet-info">
                                    <span className="p-home__sheet-title">{title}</span>
                                    <span className="p-home__sheet-desc">
                                        {sourceLabel(playlist.platform, t)}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="p-home__sheet-action"
                                    title={t('playlist.unstar')}
                                    aria-label={t('playlist.unstar')}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleUnstarPlaylist(playlist);
                                    }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {visiblePlaylists.length === 0 && (
                <div className="p-home__sheet-empty">
                    {sheetTab === 'local' ? t('playlist.no_sheets') : t('playlist.no_starred')}
                </div>
            )}
        </div>
    );
}

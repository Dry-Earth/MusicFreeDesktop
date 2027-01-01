import { useCallback, useMemo, useRef, type MouseEvent as ReactMouseEvent } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { AudioLines, MoreHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@common/cn';
import { RequestStatus } from '@common/constant';
import { sourceLabel } from '@common/sourceLabel';
import { isSameMedia } from '@common/mediaKey';
import appConfig from '@infra/appConfig/renderer';
import { useCurrentMusic } from '../../../core/trackPlayer/hooks';
import trackPlayer from '../../../core/trackPlayer';
import { ListFooter } from '../../ui/ListFooter';
import type { RowInteractionDetail } from './index';
import './mobileSongList.scss';

const ROW_HEIGHT = 60;
const SCROLL_CONTAINER_SELECTOR = '.l-app-shell__content';

export interface MobileSongListProps {
    data: IMusic.IMusicItemBase[];
    enableLoadMore?: boolean;
    loadMoreStatus?: RequestStatus;
    onLoadMore?: () => void;
    onLoadMoreRetry?: () => void;
    doubleClickBehavior?: 'normal' | 'replace';
    onRowDoubleClick?: (detail: RowInteractionDetail, e: ReactMouseEvent) => void;
    onRowContextMenu?: (detail: RowInteractionDetail, e: ReactMouseEvent) => void;
    showActiveIndicator?: boolean;
    className?: string;
}

/**
 * MobileSongList — 竖屏（手机布局）歌曲列表
 *
 * 单行两栏：歌名 + 歌手/时长，右侧「⋯」打开右键菜单；点按整行即播放。
 * 竖屏不提供多选、拖拽排序和状态列，收藏、下载等操作从「⋯」菜单里用。
 */
export function MobileSongList({
    data,
    enableLoadMore = false,
    loadMoreStatus,
    onLoadMore,
    onLoadMoreRetry,
    doubleClickBehavior,
    onRowDoubleClick,
    onRowContextMenu,
    showActiveIndicator = true,
    className,
}: MobileSongListProps) {
    const { t } = useTranslation();
    const currentMusic = useCurrentMusic();

    const dataRef = useRef(data);
    dataRef.current = data;
    const currentMusicRef = useRef(currentMusic);
    currentMusicRef.current = currentMusic;
    const onRowDoubleClickRef = useRef(onRowDoubleClick);
    onRowDoubleClickRef.current = onRowDoubleClick;
    const doubleClickBehaviorRef = useRef(doubleClickBehavior);
    doubleClickBehaviorRef.current = doubleClickBehavior;
    const onRowContextMenuRef = useRef(onRowContextMenu);
    onRowContextMenuRef.current = onRowContextMenu;
    const showActiveRef = useRef(showActiveIndicator);
    showActiveRef.current = showActiveIndicator;
    const loadMoreStatusRef = useRef(loadMoreStatus);
    loadMoreStatusRef.current = loadMoreStatus;

    const scrollParent = useMemo(() => {
        const el = document.querySelector(SCROLL_CONTAINER_SELECTOR) as HTMLElement | null;
        return el ?? undefined;
    }, []);

    const handleTap = useCallback((index: number) => {
        const item = dataRef.current[index];
        if (!item) return;
        const fakeEvent = {
            clientX: 0,
            clientY: 0,
            preventDefault: () => {},
            stopPropagation: () => {},
        } as unknown as ReactMouseEvent;
        const detail: RowInteractionDetail = { item, index, selectedItems: [item] };
        if (onRowDoubleClickRef.current) {
            onRowDoubleClickRef.current(detail, fakeEvent);
            return;
        }
        const behavior =
            doubleClickBehaviorRef.current ?? appConfig.getConfigByKey('playMusic.clickMusicList');
        if (behavior === 'replace') {
            trackPlayer.playMusicWithReplaceQueue(dataRef.current, { startItem: item });
        } else {
            trackPlayer.playMusic(item as IMusic.IMusicItem);
        }
    }, []);

    const handleMenu = useCallback((index: number, e: ReactMouseEvent) => {
        const item = dataRef.current[index];
        if (!item) return;
        onRowContextMenuRef.current?.({ item, index, selectedItems: [item] }, e);
    }, []);

    const handleMoreClick = useCallback(
        (index: number, e: ReactMouseEvent) => {
            e.stopPropagation();
            handleMenu(index, e);
        },
        [handleMenu],
    );

    const handleEndReached = useCallback(() => {
        if (loadMoreStatusRef.current === RequestStatus.Pending) return;
        onLoadMore?.();
    }, [onLoadMore]);

    const hasContextMenu = !!onRowContextMenu;

    const itemContent = useCallback(
        (index: number, item: IMusic.IMusicItemBase) => {
            const isActive = showActiveRef.current
                ? isSameMedia(item, currentMusicRef.current)
                : false;
            const meta = [item.artist || t('media.unknown_artist')];
            if (item.album) {
                meta.push(item.album);
            }
            return (
                <div
                    className={cn('mobile-song-list__item', isActive && 'is-active')}
                    onClick={() => handleTap(index)}
                    onContextMenu={(e) => handleMenu(index, e)}
                >
                    <span className="mobile-song-list__index">
                        {isActive ? <AudioLines size={16} /> : index + 1}
                    </span>
                    <div className="mobile-song-list__main">
                        <div className="mobile-song-list__title-row">
                            <span className="mobile-song-list__title">
                                {item.title || t('media.unknown_title')}
                            </span>
                            {item.platform && (
                                <span className="mobile-song-list__source">
                                    {sourceLabel(item.platform, t)}
                                </span>
                            )}
                        </div>
                        <span className="mobile-song-list__meta">{meta.join(' - ')}</span>
                    </div>
                    {hasContextMenu && (
                        <button
                            type="button"
                            className="mobile-song-list__more"
                            aria-label={t('common.operation')}
                            onClick={(e) => handleMoreClick(index, e)}
                        >
                            <MoreHorizontal size={18} />
                        </button>
                    )}
                </div>
            );
        },
        [t, hasContextMenu, handleTap, handleMenu, handleMoreClick],
    );

    const Footer = useMemo(() => {
        if (!enableLoadMore || !onLoadMore) return undefined;
        return function MobileListFooter() {
            return (
                <ListFooter
                    status={loadMoreStatus ?? RequestStatus.Done}
                    onRetry={onLoadMoreRetry}
                />
            );
        };
    }, [enableLoadMore, onLoadMore, loadMoreStatus, onLoadMoreRetry]);

    return (
        <div className={cn('mobile-song-list', className)}>
            <Virtuoso
                data={data}
                customScrollParent={scrollParent}
                useWindowScroll={!scrollParent}
                fixedItemHeight={ROW_HEIGHT}
                increaseViewportBy={240}
                itemContent={itemContent}
                endReached={enableLoadMore && onLoadMore ? handleEndReached : undefined}
                components={Footer ? { Footer } : undefined}
            />
        </div>
    );
}

export default MobileSongList;

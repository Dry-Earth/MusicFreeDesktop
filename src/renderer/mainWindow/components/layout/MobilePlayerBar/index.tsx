// ============================================================================
// MobilePlayerBar — 竖屏（手机布局）底部迷你播放栏
// ============================================================================

import { memo, type CSSProperties } from 'react';
import { Play, Pause, ListMusic } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PlayerState } from '@common/constant';
import trackPlayer from '@renderer/mainWindow/core/trackPlayer';
import {
    useCurrentMusic,
    usePlayerState,
    useProgress,
} from '@renderer/mainWindow/core/trackPlayer/hooks';
import { useProgressDrag } from '@renderer/mainWindow/hooks/useProgressDrag';
import { Artwork } from '../../ui/Artwork';
import { ProgressBar } from '../../ui/ProgressBar';
import { toggleQueueDrawer } from '../QueueDrawer/queueDrawerState';
import { openFullscreenPlayer } from '../FullscreenPlayer/fullscreenPlayerState';
import './index.scss';

/** 进度条单独订阅 progress，避免每秒多次触发整个播放栏重渲染 */
const MobileProgress = memo(function MobileProgress() {
    const { t } = useTranslation();
    const progress = useProgress();
    const {
        displayValue,
        keyboardStep,
        keyboardLargeStep,
        valueText,
        handleChange,
        handleDragStart,
        handleDragEnd,
    } = useProgressDrag(progress);

    return (
        <ProgressBar
            className="l-mobile-player-bar__progress"
            value={displayValue}
            variant="slim"
            interactive
            aria-label={t('playback.progress')}
            step={keyboardStep}
            largeStep={keyboardLargeStep}
            valueText={valueText}
            onChange={handleChange}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        />
    );
});

/** 环绕播放键的进度环，单独订阅 progress */
const MobilePlayButton = memo(function MobilePlayButton() {
    const { t } = useTranslation();
    const playerState = usePlayerState();
    const progress = useProgress();
    const isPlaying = playerState === PlayerState.Playing;
    const percent = progress.duration
        ? Math.min(100, Math.max(0, (progress.currentTime / progress.duration) * 100))
        : 0;

    return (
        <button
            className="l-mobile-player-bar__btn l-mobile-player-bar__btn--play"
            type="button"
            title={isPlaying ? t('playback.pause') : t('playback.play')}
            aria-label={isPlaying ? t('playback.pause') : t('playback.play')}
            style={{ '--mobile-play-progress': `${percent}%` } as CSSProperties}
            onClick={() => trackPlayer.togglePlayPause()}
        >
            <span className="l-mobile-player-bar__play-inner">
                {isPlaying ? (
                    <Pause size={16} fill="currentColor" />
                ) : (
                    <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />
                )}
            </span>
        </button>
    );
});

export default function MobilePlayerBar() {
    const { t } = useTranslation();
    const currentMusic = useCurrentMusic();
    const hasMusic = currentMusic != null;

    return (
        <footer className="l-mobile-player-bar">
            <MobileProgress />
            <div className="l-mobile-player-bar__body">
                <Artwork
                    src={currentMusic?.artwork ?? undefined}
                    size="sm"
                    rounded="sm"
                    className="l-mobile-player-bar__cover"
                    onClick={hasMusic ? openFullscreenPlayer : undefined}
                />
                {hasMusic ? (
                    <div className="l-mobile-player-bar__info" onClick={openFullscreenPlayer}>
                        <span className="l-mobile-player-bar__title">{currentMusic.title}</span>
                        <span className="l-mobile-player-bar__artist">{currentMusic.artist}</span>
                    </div>
                ) : (
                    <div className="l-mobile-player-bar__info">
                        <span className="l-mobile-player-bar__empty">
                            {t('playback.not_playing')}
                        </span>
                    </div>
                )}
                <MobilePlayButton />
                <button
                    className="l-mobile-player-bar__btn"
                    type="button"
                    title={t('playback.show_queue')}
                    onClick={toggleQueueDrawer}
                >
                    <ListMusic size={18} />
                </button>
            </div>
        </footer>
    );
}

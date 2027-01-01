// ============================================================================
// App — 应用根布局
// ============================================================================
//
// 横屏（桌面布局）:
//   ┌────────────┬──────────────────────────────────┐
//   │  Sidebar   │  TopBar (nav + search)  [winctrls]│
//   │  260px     ├──────────────────────────────────┤
//   │  全高       │  Content / <Outlet />            │
//   │            │  (flex-1, scrollable)            │
//   │            ├──────────────────────────────────┤
//   │            │  PlayerBar (72px, fixed 底部)     │
//   └────────────┴──────────────────────────────────┘
//   PlayerBar 从 sidebar 右侧开始，不覆盖 sidebar
//
// 竖屏（手机布局，窗口高 > 宽）:
//   ┌────────────────────────────────────────────────┐
//   │  MobileTopBar (back + search)                  │
//   ├────────────────────────────────────────────────┤
//   │  Content / <Outlet />                          │
//   ├────────────────────────────────────────────────┤
//   │  MobilePlayerBar (60px, fixed)                 │
//   │  MobileTabBar (56px, fixed)                    │
//   └────────────────────────────────────────────────┘

import { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import { useAtomValue } from 'jotai/react';
import { cn } from '@common/cn';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import PlayerBar from './components/layout/PlayerBar';
import MobileTopBar from './components/layout/MobileTopBar';
import MobilePlayerBar from './components/layout/MobilePlayerBar';
import MobileTabBar from './components/layout/MobileTabBar';
import MobileNavDrawer from './components/layout/MobileNavDrawer';
import { fullscreenPlayerOpenAtom } from './components/layout/FullscreenPlayer/fullscreenPlayerState';
import { queueDrawerOpenAtom } from './components/layout/QueueDrawer/queueDrawerState';
import { ToastContainer } from './components/ui/Toast';
import { ModalContainer } from './components/ui/Modal/ModalContainer';
import { ContextMenuContainer } from './components/ui/ContextMenu/ContextMenuContainer';
import { useFileDrop } from './hooks/useFileDrop';
import { useEffectPackImportPrompt } from './hooks/useEffectPackImportPrompt';
import { useIsPortrait } from './hooks/useIsPortrait';

// 注册业务弹窗 & 右键菜单模板
import './components/business/modals';
import './components/business/contextMenus';

import './App.scss';
import './portrait.scss';

// 播放队列抽屉、全屏播放器（含 framer-motion/歌词面板）体积大，首次打开时再加载
const QueueDrawer = lazy(() => import('./components/layout/QueueDrawer'));
const FullscreenPlayer = lazy(() => import('./components/layout/FullscreenPlayer'));

/** 懒加载浮层：首次打开后保持挂载，关闭动画和内部状态不受影响 */
function LazyOverlays() {
    const fullscreenOpen = useAtomValue(fullscreenPlayerOpenAtom);
    const queueOpen = useAtomValue(queueDrawerOpenAtom);
    const [fullscreenLoaded, setFullscreenLoaded] = useState(false);
    const [queueLoaded, setQueueLoaded] = useState(false);

    useEffect(() => {
        if (fullscreenOpen) setFullscreenLoaded(true);
    }, [fullscreenOpen]);
    useEffect(() => {
        if (queueOpen) setQueueLoaded(true);
    }, [queueOpen]);

    return (
        <>
            {queueLoaded && (
                <Suspense fallback={null}>
                    <QueueDrawer />
                </Suspense>
            )}
            {fullscreenLoaded && (
                <Suspense fallback={null}>
                    <FullscreenPlayer />
                </Suspense>
            )}
        </>
    );
}

export default function App() {
    useFileDrop();
    useEffectPackImportPrompt();
    const isPortrait = useIsPortrait();

    return (
        <div className={cn('l-app-shell', isPortrait && 'l-app-shell--portrait')}>
            {isPortrait ? (
                <>
                    <MobileTopBar />
                    <main className="l-app-shell__main">
                        <div className="l-app-shell__content l-app-shell__content--portrait">
                            <Outlet />
                        </div>
                    </main>
                    <MobilePlayerBar />
                    <MobileTabBar />
                    <MobileNavDrawer />
                </>
            ) : (
                <>
                    <Sidebar />
                    <main className="l-app-shell__main">
                        <TopBar />
                        <div className="l-app-shell__content">
                            <Outlet />
                        </div>
                    </main>
                    <PlayerBar />
                </>
            )}
            <LazyOverlays />
            <ToastContainer />
            <ModalContainer />
            <ContextMenuContainer />
        </div>
    );
}

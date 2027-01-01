import type { ComponentType } from 'react';
import { createHashRouter, Navigate } from 'react-router';
import App from './App';
import NotFoundPage from './pages/NotFoundPage';
import { RoutePaths } from './routes';

// 页面按路由懒加载，首屏只加载当前页面和布局，减少启动时的脚本解析和内存占用
function lazyPage(loader: () => Promise<{ default: ComponentType }>) {
    return async () => ({ Component: (await loader()).default });
}

const router = createHashRouter([
    {
        path: '/',
        Component: App,
        children: [
            // ── 首屏：竖屏进首页，横屏由首页跳转到「我喜欢」歌单 ──
            {
                index: true,
                element: <Navigate to={`/${RoutePaths.Home}`} replace />,
            },
            {
                path: RoutePaths.Home,
                lazy: lazyPage(() => import('./pages/HomePage')),
            },

            // ── 搜索 ──
            {
                path: `${RoutePaths.Search}/:query`,
                lazy: lazyPage(() => import('./pages/SearchPage')),
            },

            // ── 在线 ──
            {
                path: RoutePaths.Toplist,
                lazy: lazyPage(() => import('./pages/ToplistPage')),
            },
            {
                path: `${RoutePaths.ToplistDetail}/:platform`,
                lazy: lazyPage(() => import('./pages/ToplistDetailPage')),
            },
            {
                path: RoutePaths.RecommendPlaylists,
                lazy: lazyPage(() => import('./pages/RecommendPlaylistsPage')),
            },

            // ── 详情页 ──
            {
                path: `${RoutePaths.LocalPlaylist}/:id`,
                lazy: lazyPage(() => import('./pages/LocalPlaylistPage')),
            },
            {
                path: `${RoutePaths.Playlist}/:platform/:id`,
                lazy: lazyPage(() => import('./pages/PlaylistPage')),
            },
            {
                path: `${RoutePaths.Album}/:platform/:id`,
                lazy: lazyPage(() => import('./pages/AlbumPage')),
            },
            {
                path: `${RoutePaths.Artist}/:platform/:id`,
                lazy: lazyPage(() => import('./pages/ArtistPage')),
            },

            // ── 本地 ──
            {
                path: RoutePaths.LocalMusic,
                lazy: lazyPage(() => import('./pages/LocalMusicPage')),
            },
            {
                path: RoutePaths.Download,
                lazy: lazyPage(() => import('./pages/DownloadPage')),
            },
            {
                path: RoutePaths.RecentlyPlayed,
                lazy: lazyPage(() => import('./pages/RecentlyPlayedPage')),
            },

            // ── 工具 ──
            {
                path: RoutePaths.PluginManager,
                lazy: lazyPage(() => import('./pages/PluginManagerPage')),
            },
            {
                path: RoutePaths.Setting,
                lazy: lazyPage(() => import('./pages/SettingPage')),
            },
            {
                path: RoutePaths.Theme,
                lazy: lazyPage(() => import('./pages/ThemePage')),
            },
            {
                path: RoutePaths.AudioEffect,
                lazy: lazyPage(() => import('./pages/AudioEffectPage')),
            },
            // ── 开发工具（仅 dev 模式） ──
            ...(__DEV__
                ? [
                      {
                          path: RoutePaths.ComponentShowcase,
                          lazy: () =>
                              import('./pages/ComponentShowcasePage').then((m) => ({
                                  Component: m.default,
                              })),
                      },
                  ]
                : []),

            // ── 兜底 ──
            {
                path: '*',
                Component: NotFoundPage,
            },
        ],
    },
]);

export default router;

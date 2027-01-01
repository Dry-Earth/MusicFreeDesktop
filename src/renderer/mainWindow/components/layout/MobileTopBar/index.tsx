// ============================================================================
// MobileTopBar — 竖屏（手机布局）顶部栏
// ============================================================================
//
// 返回 + 搜索框 + 窗口按钮（仅 Windows），高度比桌面 TopBar 矮一档。

import { useState, useCallback, useEffect, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useMatch, useLocation } from 'react-router';
import { ChevronLeft, Menu, Search, X } from 'lucide-react';
import { cn } from '@common/cn';
import { searchRoute, RoutePaths } from '../../../routes';
import { addSearchHistory } from '../../../common/searchHistory';
import { WindowControls } from '../WindowControls';
import { openMobileDrawer } from '../MobileNavDrawer/mobileDrawerState';
import './index.scss';

const IS_WIN = window.globalContext.platform === 'win32';

export default function MobileTopBar() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const isHome = pathname === '/' || pathname === `/${RoutePaths.Home}`;
    const [searchValue, setSearchValue] = useState('');
    const [canGoBack, setCanGoBack] = useState(false);

    // 路由同步：导航到搜索页时同步搜索框文本
    const searchMatch = useMatch(`/${RoutePaths.Search}/:query`);
    useEffect(() => {
        if (searchMatch?.params.query) {
            setSearchValue(searchMatch.params.query);
        }
    }, [searchMatch?.params.query]);

    useEffect(() => {
        if (typeof navigation === 'undefined') return;
        const update = () => setCanGoBack(navigation.canGoBack);
        update();
        navigation.addEventListener('navigatesuccess', update);
        return () => {
            navigation.removeEventListener('navigatesuccess', update);
        };
    }, []);

    const commitSearch = useCallback(() => {
        const trimmed = searchValue.trim();
        if (!trimmed) return;
        addSearchHistory(trimmed);
        navigate(searchRoute(trimmed));
    }, [searchValue, navigate]);

    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
                commitSearch();
                e.currentTarget.blur();
            }
        },
        [commitSearch],
    );

    return (
        <header className={cn('l-mobile-topbar', IS_WIN && 'l-mobile-topbar--win')}>
            <div className="l-mobile-topbar__drag-region" />

            {isHome ? (
                <button
                    className="l-mobile-topbar__menu"
                    type="button"
                    title={t('app.nav_main')}
                    aria-label={t('app.nav_main')}
                    onClick={openMobileDrawer}
                >
                    <Menu size={20} />
                </button>
            ) : (
                <button
                    className="l-mobile-topbar__back"
                    type="button"
                    title={t('app.nav_back')}
                    disabled={!canGoBack}
                    onClick={() => navigation.back()}
                >
                    <ChevronLeft size={20} />
                </button>
            )}

            <div className="l-mobile-topbar__search">
                <Search size={16} className="l-mobile-topbar__search-icon" />
                <input
                    className="l-mobile-topbar__search-input"
                    type="text"
                    placeholder={t('search.placeholder')}
                    aria-label={t('common.search')}
                    value={searchValue}
                    spellCheck={false}
                    enterKeyHint="search"
                    onChange={(e) => setSearchValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                {searchValue && (
                    <button
                        className="l-mobile-topbar__search-clear"
                        type="button"
                        title={t('common.clear')}
                        onClick={() => setSearchValue('')}
                    >
                        <X size={14} strokeWidth={1.5} />
                    </button>
                )}
            </div>

            <WindowControls />
        </header>
    );
}

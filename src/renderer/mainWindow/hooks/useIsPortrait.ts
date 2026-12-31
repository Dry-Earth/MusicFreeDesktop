import { useEffect, useState } from 'react';

function getIsPortrait(): boolean {
    return window.innerHeight > window.innerWidth;
}

/**
 * 按窗口宽高比判断是否竖屏（高 > 宽）：竖屏用手机布局，横屏用桌面布局。
 */
export function useIsPortrait(): boolean {
    const [isPortrait, setIsPortrait] = useState(getIsPortrait);

    useEffect(() => {
        const handleChange = () => setIsPortrait(getIsPortrait());
        handleChange();
        window.addEventListener('resize', handleChange);
        return () => window.removeEventListener('resize', handleChange);
    }, []);

    return isPortrait;
}

import { useState, useEffect } from 'react';

export default function ThemeToggle() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <button
            onClick={toggleTheme}
            title="Toggle Theme"
            className="fixed bottom-6 right-6 w-14 h-14 rounded-xl bg-white/5 border border-white/10 text-white text-2xl flex items-center justify-center cursor-pointer shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 z-[1200] backdrop-blur-md hover:bg-white/10"
        >
            {theme === 'dark' ? '☀️' : '🌙'}
        </button>
    );
}

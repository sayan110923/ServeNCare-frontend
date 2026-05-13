import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);

const THEME_KEY = "theme";

const getInitialTheme = () => {
	const saved = localStorage.getItem(THEME_KEY);
	if (saved === "dark" || saved === "light") return saved;
	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const ThemeProvider = ({ children }) => {
	const [theme, setTheme] = useState(getInitialTheme);

	useEffect(() => {
		const root = document.documentElement;
		const isDarkMode = theme === "dark";
		root.classList.toggle("dark", isDarkMode);
		root.setAttribute("data-theme", theme);
		root.style.colorScheme = isDarkMode ? "dark" : "light";
		localStorage.setItem(THEME_KEY, theme);
	}, [theme]);

	const value = useMemo(
		() => ({
			theme,
			isDark: theme === "dark",
			toggleTheme: () =>
				setTheme((prev) => (prev === "dark" ? "light" : "dark")),
		}),
		[theme]
	);

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
	const ctx = useContext(ThemeContext);
	if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
	return ctx;
};

import React from "react";
import cn from "classnames";
import { useThemeContext } from "@/app/components/Contexts/AppThemeProvider";
import styles from "./Theme.module.sass";

const ThemeToggle = ({ className }) => {
  const { theme, toggleTheme } = useThemeContext();

  return (
    <label className={cn(styles.theme, { [styles.theme]: className === "theme" }, { [styles.themeBig]: className === "theme-big" })}>
      <input id="theme-switch" className={styles.input} checked={theme === "dark"} onChange={toggleTheme} type="checkbox" />
      <span className={styles.inner}>
        <span className={styles.box}></span>
      </span>
    </label>
  );
};

export default ThemeToggle;

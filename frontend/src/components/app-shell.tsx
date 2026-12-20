import type { ReactNode } from "react";

import LocaleSwitcher from "../i18n/components/locale-switcher";
import { useAppTranslation } from "../i18n/hooks/use-app-translation";
import ThemeToggle from "../theme-toggle";

type NavItem = {
  label: string;
  href: string;
  current?: boolean;
  onSelect?: () => void;
};

type AppShellProps = {
  children: ReactNode;
};

type AppNavbarProps = {
  navItems: NavItem[];
  userName?: string;
  enterprise?: string;
  onLogout?: () => void;
};

export function AppNavbar({
  navItems,
  userName = "",
  enterprise = "",
  onLogout,
}: Readonly<AppNavbarProps>) {
  const { t } = useAppTranslation("common");

  return (
    <header className="app-navbar">
      <div className="app-navbar-inner">
        <a className="brand" href="#overview">
          <span className="brand-mark" aria-hidden="true">
            RC
          </span>
          <span className="brand-copy">
            <strong>{t("brand.name")}</strong>
            <span>{t("brand.tagline")}</span>
          </span>
        </a>

        <nav aria-label={t("nav.ariaPrimary")} className="app-nav-links">
          {navItems.map((item) => (
            <a
              aria-current={item.current ? "page" : undefined}
              href={item.href}
              key={item.href}
              onClick={(event) => {
                if (item.onSelect !== undefined) {
                  event.preventDefault();
                  item.onSelect();
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="app-navbar-actions">
          <LocaleSwitcher />
          <ThemeToggle />
          {onLogout === undefined ? null : (
            <button className="logout-button" onClick={onLogout} type="button">
              {t("actions.logout")}
            </button>
          )}
          {userName === "" ? null : (
            <div className="app-user-menu">
              <span className="app-user-name">{userName}</span>
              {enterprise === "" ? null : (
                <span className="app-user-enterprise">{enterprise}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function AppFooter() {
  const { t } = useAppTranslation("common");

  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <p>{t("footer.version")}</p>
        <p>{t("footer.description")}</p>
      </div>
    </footer>
  );
}

export default function AppShell({ children }: Readonly<AppShellProps>) {
  return <div className="app-shell">{children}</div>;
}

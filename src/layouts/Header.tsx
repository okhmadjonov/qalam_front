import clsx from "clsx";
import { Inbox, LogOut, Menu, Moon, Search, Sun, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";

import { Logo } from "@/components/Logo";
import { Avatar, Button, ButtonLink, Drawer, Dropdown, IconButton, Skeleton } from "@/components/ui";
import { useAuth } from "@/features/auth/useAuth";
import { useTheme } from "@/features/theme/useTheme";
import { ROLE_LABELS } from "@/utils/constants";
import { getDisplayName, getInitials } from "@/utils/format";

import styles from "./Header.module.scss";
import { MAIN_NAV } from "./navigation";

export function Header() {
  const { status, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // login sahifasiga o'tganda qaytish manzilini saqlaymiz
  const loginState = { from: `${location.pathname}${location.search}` };

  return (
    <header className={clsx(styles.header, scrolled && styles.scrolled)}>
      <div className={clsx("container", styles.inner)}>
        <IconButton label="Menyu" className={styles.menuButton} onClick={() => setMenuOpen(true)}>
          <Menu />
        </IconButton>

        <Link to="/" className={styles.logo} aria-label="Bosh sahifa">
          <Logo />
        </Link>

        <nav className={styles.nav} aria-label="Asosiy menyu">
          {MAIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => clsx(styles.navLink, isActive && styles.active)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <IconButton label="Qidirish" onClick={() => navigate("/catalog?focus=1")} className={styles.searchButton}>
            <Search />
          </IconButton>
          <IconButton label={theme === "dark" ? "Yorug' rejim" : "Qorong'i rejim"} onClick={toggleTheme}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </IconButton>

          {status === "loading" ? (
            <Skeleton width={36} height={36} className={styles.authSkeleton} />
          ) : user ? (
            <Dropdown
              trigger={({ open, toggle, id }) => (
                <button
                  type="button"
                  className={styles.userButton}
                  onClick={toggle}
                  aria-haspopup="menu"
                  aria-expanded={open}
                  aria-controls={open ? id : undefined}
                  aria-label="Hisob menyusi"
                >
                  <Avatar initials={getInitials(user)} size={36} />
                </button>
              )}
              header={
                <div className={styles.menuHeader}>
                  <p className={styles.menuName}>{getDisplayName(user)}</p>
                  <p className={styles.menuMeta}>
                    @{user.username} · {ROLE_LABELS[user.role]}
                  </p>
                </div>
              }
              items={[
                { key: "requests", label: "Mening so'rovlarim", icon: <Inbox />, onSelect: () => navigate("/me/requests") },
                { key: "profile", label: "Profil", icon: <UserRound />, onSelect: () => navigate("/me/profile") },
                { key: "logout", label: "Chiqish", icon: <LogOut />, danger: true, onSelect: () => void logout() },
              ]}
            />
          ) : (
            <div className={styles.guest}>
              <ButtonLink to="/login" state={loginState} variant="ghost" size="sm" className={styles.loginLink}>
                Kirish
              </ButtonLink>
              <ButtonLink to="/register" state={loginState} size="sm">
                Ro'yxatdan o'tish
              </ButtonLink>
            </div>
          )}
        </div>
      </div>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="Menyu" side="left">
        <nav className={styles.mobileNav} aria-label="Mobil menyu">
          {MAIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => clsx(styles.mobileLink, isActive && styles.mobileActive)}
            >
              {item.label}
            </NavLink>
          ))}
          {user && (
            <>
              <span className={styles.mobileDivider} />
              <NavLink to="/me/requests" onClick={() => setMenuOpen(false)} className={styles.mobileLink}>
                Mening so'rovlarim
              </NavLink>
              <NavLink to="/me/profile" onClick={() => setMenuOpen(false)} className={styles.mobileLink}>
                Profil
              </NavLink>
            </>
          )}
        </nav>
        <div className={styles.mobileAuth}>
          {user ? (
            <Button
              variant="secondary"
              fullWidth
              icon={<LogOut />}
              onClick={() => {
                setMenuOpen(false);
                void logout();
              }}
            >
              Chiqish
            </Button>
          ) : (
            <>
              <ButtonLink to="/login" state={loginState} variant="secondary" fullWidth onClick={() => setMenuOpen(false)}>
                Kirish
              </ButtonLink>
              <ButtonLink to="/register" state={loginState} fullWidth onClick={() => setMenuOpen(false)}>
                Ro'yxatdan o'tish
              </ButtonLink>
            </>
          )}
        </div>
      </Drawer>
    </header>
  );
}

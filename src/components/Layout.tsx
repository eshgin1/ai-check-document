import { NavLink, Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink to="/" className="brand" end>
            <span className="brand__text">AI-агент для автоматизации проверки документов</span>
          </NavLink>
          <nav className="nav" aria-label="Основная навигация">
            <NavLink to="/" className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`} end>
              Новая проверка
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
            >
              История
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main" className="site-main">
        <Outlet />
      </main>
    </div>
  )
}

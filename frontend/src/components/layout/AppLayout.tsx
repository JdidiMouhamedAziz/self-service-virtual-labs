import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Button, Offcanvas } from 'react-bootstrap'
import { Outlet } from 'react-router'
import SidebarNav from '../navigation/SidebarNav'
import AccountMenu from './AccountMenu'
import Brand from './Brand'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="app-shell">
      <aside className="app-sidebar d-none d-lg-block">
        <div className="app-brand">
          <Brand />
        </div>
        <SidebarNav />
        <AccountMenu />
      </aside>

      <Offcanvas show={menuOpen} onHide={closeMenu} aria-labelledby="mobile-menu-title">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="mobile-menu-title">
            <Brand />
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <SidebarNav onNavigate={closeMenu} />
          <AccountMenu />
        </Offcanvas.Body>
      </Offcanvas>

      <div className="app-main">
        <header className="app-topbar d-lg-none">
          <span className="fw-semibold">
            <Brand />
          </span>
          <Button variant="outline-secondary" size="sm" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={18} aria-hidden="true" />
          </Button>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

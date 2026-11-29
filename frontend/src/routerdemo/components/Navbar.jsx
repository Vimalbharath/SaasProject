import { NavLink, Link } from 'react-router-dom';

const navStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 24px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
};

const linksWrapStyle = {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
};

const getLinkStyle = ({ isActive }) => ({
    color: isActive ? '#38bdf8' : '#e2e8f0',
    textDecoration: 'none',
    fontWeight: isActive ? '700' : '500',
    padding: '6px 10px',
    borderRadius: '6px',
    backgroundColor: isActive ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
});

export default function Navbar() {
    return (
        <header style={navStyle}>
            <Link
                to="/"
                style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '700', fontSize: '18px' }}
            >
                TaskCRUD
            </Link>

            <nav style={linksWrapStyle}>
                <NavLink to="/" end style={getLinkStyle}>
                    Items
                </NavLink>
                <NavLink to="/create" style={getLinkStyle}>
                    + New Item
                </NavLink>
            </nav>
        </header>
    );
}
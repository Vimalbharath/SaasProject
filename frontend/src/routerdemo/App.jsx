import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ItemsListPage from './pages/ItemsListPage';
import ItemFormPage from './pages/ItemFormPage';
import ItemDetailPage from './pages/ItemDetailPage';

function Layout() {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
            <Navbar />
            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<ItemsListPage />} />
                    <Route path="/create" element={<ItemFormPage mode="create" />} />
                    <Route path="/items/:id" element={<ItemDetailPage />} />
                    <Route path="/items/:id/edit" element={<ItemFormPage mode="edit" />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
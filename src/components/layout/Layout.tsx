import { Outlet } from 'react-router-dom';
import { Layout as AntLayout } from 'antd';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import './Layout.css';

const { Content } = AntLayout;

export const Layout = () => {
    return (
        <AntLayout style={{ minHeight: '100vh' }}>
            <Sidebar />
            <AntLayout>
                <Header />
                <Content className="main-content">
                    <Outlet />
                </Content>
            </AntLayout>
        </AntLayout>
    );
};

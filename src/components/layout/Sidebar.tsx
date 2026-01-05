import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
    DashboardOutlined,
    MedicineBoxOutlined,
    ShopOutlined,
    DollarOutlined,
    BarChartOutlined,
    TeamOutlined,
    SettingOutlined,
    DatabaseOutlined,
    SwapOutlined,
    HeartOutlined,
    BellOutlined,
    ToolOutlined,
} from '@ant-design/icons';

const { Sider } = Layout;

export const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);

    const menuItems = [
        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: 'Dashboard',
        },
        {
            key: 'master',
            icon: <DatabaseOutlined />,
            label: 'Master Data',
            children: [
                { key: '/master/drugs', label: 'Drugs' },
                { key: '/master/products', label: 'Products' },
                { key: '/master/suppliers', label: 'Suppliers' },
                { key: '/master/companies', label: 'Companies' },
                { key: '/master/doctors', label: 'Doctors' },
                { key: '/master/categories', label: 'Categories' },
                { key: '/master/customers', label: 'Customers' },
                { key: '/master/hsn-codes', label: 'HSN Codes' },
            ],
        },
        {
            key: 'inventory',
            icon: <MedicineBoxOutlined />,
            label: 'Inventory',
            children: [
                { key: '/inventory', label: 'Stock' },
                { key: '/inventory/batches', label: 'Batches' },
                { key: '/inventory/warehouses', label: 'Warehouses' },
                { key: '/inventory/expiry', label: 'Expiry Management' },
            ],
        },
        {
            key: 'operations',
            icon: <SwapOutlined />,
            label: 'Operations',
            children: [
                { key: '/operations/purchase', label: 'Purchase' },
                { key: '/operations/stock-adjustment', label: 'Stock Adjustment' },
                { key: '/operations/sales', label: 'Sales' },
                { key: '/operations/returns', label: 'Returns' },
            ],
        },
        {
            key: '/pos',
            icon: <ShopOutlined />,
            label: 'Point of Sale',
        },
        {
            key: 'finance',
            icon: <DollarOutlined />,
            label: 'Finance',
            children: [
                { key: '/finance/gst', label: 'GST Reports' },
                { key: '/finance/payments', label: 'Payments' },
                { key: '/finance/insurance', label: 'Insurance' },
            ],
        },
        {
            key: 'clinical',
            icon: <HeartOutlined />,
            label: 'Clinical',
            children: [
                { key: '/clinical/eprescription', label: 'E-Prescription' },
                { key: '/clinical/support', label: 'Clinical Support' },
            ],
        },
        {
            key: '/reports/analytics',
            icon: <BarChartOutlined />,
            label: 'Analytics',
        },
        {
            key: '/customer/loyalty',
            icon: <TeamOutlined />,
            label: 'Loyalty Program',
        },
        {
            key: '/tools/barcode',
            icon: <ToolOutlined />,
            label: 'Barcode Tools',
        },
        {
            key: '/notifications',
            icon: <BellOutlined />,
            label: 'Notifications',
        },
        {
            key: 'admin',
            icon: <SettingOutlined />,
            label: 'Administration',
            children: [
                { key: '/admin/users', label: 'Users' },
                { key: '/admin/settings', label: 'Settings' },
            ],
        },
    ];

    const handleMenuClick = ({ key }: { key: string }) => {
        navigate(key);
    };

    return (
        <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={240}
            style={{
                overflow: 'auto',
                height: '100vh',
                position: 'sticky',
                top: 0,
                left: 0,
            }}
        >
            <div className="logo">
                <MedicineBoxOutlined style={{ fontSize: 32, color: '#60a5fa' }} />
                {!collapsed && (
                    <span style={{
                        marginLeft: 12,
                        fontWeight: 700,
                        fontSize: 14,
                        color: 'white',
                        letterSpacing: '0.5px',
                        textTransform: 'uppercase'
                    }}>
                        Pharmacy<br />Management
                    </span>
                )}
            </div>

            <Menu
                theme="dark"
                mode="inline"
                selectedKeys={[location.pathname]}
                defaultOpenKeys={['master', 'inventory', 'operations', 'finance', 'clinical', 'admin']}
                items={menuItems}
                onClick={handleMenuClick}
                style={{ borderRight: 'none' }}
            />
        </Sider>
    );
};

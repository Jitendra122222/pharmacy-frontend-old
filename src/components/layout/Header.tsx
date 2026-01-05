import { Layout, Avatar, Dropdown, Space, Typography, Badge } from 'antd';
import {
    UserOutlined,
    LogoutOutlined,
    SettingOutlined,
    BellOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

export const Header = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems: MenuProps['items'] = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: 'Profile',
        },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'Settings',
            onClick: () => navigate('/admin/settings'),
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Logout',
            danger: true,
            onClick: handleLogout,
        },
    ];

    return (
        <AntHeader className="header">
            <div className="header-content">
                <div className="header-left">
                    <Text strong>
                        Pharmacy Management System
                    </Text>
                </div>

                <div className="header-right">
                    <Badge count={3} size="small">
                        <BellOutlined
                            onClick={() => navigate('/notifications')}
                        />
                    </Badge>

                    <Dropdown menu={{ items: menuItems }} placement="bottomRight">
                        <Space style={{ cursor: 'pointer' }}>
                            <Avatar icon={<UserOutlined />} />
                            <Text style={{ fontWeight: 500, color: '#1f2937' }}>
                                {user?.username || 'User'}
                            </Text>
                        </Space>
                    </Dropdown>
                </div>
            </div>
        </AntHeader>
    );
};

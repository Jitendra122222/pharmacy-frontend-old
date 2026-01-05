import { Row, Col, Card, Typography, Table, Tag, Space } from 'antd';
import {
    DollarOutlined,
    ShoppingCartOutlined,
    MedicineBoxOutlined,
    WarningOutlined,
    ArrowUpOutlined,
} from '@ant-design/icons';
import './Dashboard.css';

const { Title, Text } = Typography;

export const Dashboard = () => {
    // Sample data - replace with actual API calls
    const stats = {
        todaySales: 45650.75,
        totalOrders: 156,
        lowStock: 23,
        expiringItems: 12,
    };

    const lowStockColumns = [
        {
            title: 'Product',
            dataIndex: 'productName',
            key: 'productName',
            render: (text: string) => <Text strong>{text}</Text>,
        },
        {
            title: 'Current Stock',
            dataIndex: 'currentStock',
            key: 'currentStock',
            render: (val: number) => (
                <Text type="danger" strong>{val}</Text>
            ),
        },
        {
            title: 'Reorder Level',
            dataIndex: 'reorderLevel',
            key: 'reorderLevel',
        },
        {
            title: 'Status',
            key: 'status',
            render: () => <Tag color="error">Low Stock</Tag>,
        },
    ];

    const lowStockData = [
        {
            key: '1',
            productName: 'Paracetamol 500mg',
            currentStock: 45,
            reorderLevel: 50,
        },
        {
            key: '2',
            productName: 'Amoxicillin 250mg',
            currentStock: 28,
            reorderLevel: 30,
        },
        {
            key: '3',
            productName: 'Ibuprofen 400mg',
            currentStock: 15,
            reorderLevel: 40,
        },
    ];

    return (
        <div className="dashboard-container">
            <div className="page-header">
                <Title level={2}>Dashboard</Title>
            </div>

            <Row gutter={[16, 16]} className="stats-section">
                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card" bordered={false}>
                        <div className="stat-content">
                            <div className="stat-icon success">
                                <DollarOutlined />
                            </div>
                            <div className="stat-details">
                                <Text className="stat-label">Today's Sales</Text>
                                <div className="stat-value">₹{stats.todaySales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                                <Space size={4} className="stat-trend">
                                    <ArrowUpOutlined style={{ fontSize: 12, color: '#10b981' }} />
                                    <Text style={{ fontSize: 12, color: '#10b981' }}>+12.5%</Text>
                                </Space>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card" bordered={false}>
                        <div className="stat-content">
                            <div className="stat-icon primary">
                                <ShoppingCartOutlined />
                            </div>
                            <div className="stat-details">
                                <Text className="stat-label">Total Orders</Text>
                                <div className="stat-value">{stats.totalOrders}</div>
                                <Space size={4} className="stat-trend">
                                    <ArrowUpOutlined style={{ fontSize: 12, color: '#3b82f6' }} />
                                    <Text style={{ fontSize: 12, color: '#3b82f6' }}>+8.2%</Text>
                                </Space>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card" bordered={false}>
                        <div className="stat-content">
                            <div className="stat-icon warning">
                                <WarningOutlined />
                            </div>
                            <div className="stat-details">
                                <Text className="stat-label">Low Stock Items</Text>
                                <div className="stat-value">{stats.lowStock}</div>
                                <Text style={{ fontSize: 12, color: '#6b7280' }}>Requires attention</Text>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card" bordered={false}>
                        <div className="stat-content">
                            <div className="stat-icon error">
                                <MedicineBoxOutlined />
                            </div>
                            <div className="stat-details">
                                <Text className="stat-label">Expiring Soon</Text>
                                <div className="stat-value">{stats.expiringItems}</div>
                                <Text style={{ fontSize: 12, color: '#6b7280' }}>Next 30 days</Text>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col span={24}>
                    <Card
                        title={<Text strong style={{ fontSize: 16, color: '#1f2937' }}>Low Stock Alert</Text>}
                        extra={<a href="/inventory" style={{ color: '#3b82f6' }}>View All →</a>}
                        className="data-card"
                        bordered={true}
                        style={{
                            border: '1px solid #e5e7eb',
                            borderRadius: 8,
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                        }}
                    >
                        <Table
                            columns={lowStockColumns}
                            dataSource={lowStockData}
                            pagination={false}
                            size="middle"
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

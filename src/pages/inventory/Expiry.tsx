import { useState } from 'react';
import { Table, Card, Input, Tag, Space, Statistic, Row, Col, Select, notification } from 'antd';
import { SearchOutlined, WarningOutlined, ClockCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { inventoryAPI, Batch } from '../../api/inventory';
import './Expiry.css';

const { Option } = Select;

export const Expiry = () => {
    const [searchText, setSearchText] = useState('');
    const [daysFilter, setDaysFilter] = useState<number>(90);

    // Fetch near expiry batches
    const { data: batches = [], isLoading, error } = useQuery({
        queryKey: ['near-expiry-batches', daysFilter],
        queryFn: () => inventoryAPI.getNearExpiryBatches(daysFilter),
    });

    // Show error notification if API fails
    if (error) {
        notification.error({
            message: 'Failed to Load Expiry Data',
            description: 'Unable to fetch expiry tracking data. Please check if the inventory service is running.',
            placement: 'topRight',
        });
    }

    const getDaysToExpiry = (expiryDate: string): number => {
        return Math.floor(
            (new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
        );
    };

    const getExpiryStatus = (daysToExpiry: number): { status: string; color: string; level: string } => {
        if (daysToExpiry <= 30) {
            return { status: 'Critical', color: 'red', level: 'CRITICAL' };
        } else if (daysToExpiry <= 60) {
            return { status: 'Warning', color: 'orange', level: 'WARNING' };
        } else {
            return { status: 'Attention', color: 'gold', level: 'ATTENTION' };
        }
    };

    const columns = [
        {
            title: 'Product Name',
            dataIndex: 'productName',
            key: 'productName',
            render: (name: string, record: Batch) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Batch: {record.batchNumber}
                    </div>
                </div>
            ),
        },
        {
            title: 'Expiry Date',
            dataIndex: 'expiryDate',
            key: 'expiryDate',
            render: (date: string) => {
                const daysToExpiry = getDaysToExpiry(date);
                const { color } = getExpiryStatus(daysToExpiry);

                return (
                    <div>
                        <div style={{ color: color === 'red' ? '#ef4444' : color === 'orange' ? '#f97316' : '#eab308' }}>
                            {new Date(date).toLocaleDateString('en-IN')}
                        </div>
                        <div style={{ fontSize: '11px', color: color === 'red' ? '#ef4444' : color === 'orange' ? '#f97316' : '#eab308', fontWeight: 600 }}>
                            {daysToExpiry} days remaining
                        </div>
                    </div>
                );
            },
            sorter: (a: Batch, b: Batch) => getDaysToExpiry(a.expiryDate) - getDaysToExpiry(b.expiryDate),
            defaultSortOrder: 'ascend' as const,
        },
        {
            title: 'Available Quantity',
            dataIndex: 'availableQuantity',
            key: 'availableQuantity',
            render: (qty: number, record: Batch) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{qty} units</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                        Total: {record.quantity}
                    </div>
                </div>
            ),
        },
        {
            title: 'Pricing',
            key: 'pricing',
            render: (_: any, record: Batch) => (
                <div>
                    <div>MRP: ₹{record.mrp.toFixed(2)}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Purchase: ₹{record.purchaseRate.toFixed(2)}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                        Selling: ₹{record.sellingRate.toFixed(2)}
                    </div>
                </div>
            ),
        },
        {
            title: 'Manufacturing Date',
            dataIndex: 'manufacturingDate',
            key: 'manufacturingDate',
            render: (date: string) => date ? new Date(date).toLocaleDateString('en-IN') : 'N/A',
        },
        {
            title: 'Warehouse',
            dataIndex: 'warehouseName',
            key: 'warehouseName',
        },
        {
            title: 'Alert Level',
            key: 'alertLevel',
            render: (_: any, record: Batch) => {
                const daysToExpiry = getDaysToExpiry(record.expiryDate);
                const { status, color, level } = getExpiryStatus(daysToExpiry);

                let icon = <ClockCircleOutlined />;
                if (level === 'CRITICAL') icon = <ExclamationCircleOutlined />;
                if (level === 'WARNING') icon = <WarningOutlined />;

                return (
                    <Tag color={color} icon={icon}>
                        {status}
                    </Tag>
                );
            },
        },
    ];

    const filteredBatches = batches.filter((batch: Batch) => {
        return batch.productName.toLowerCase().includes(searchText.toLowerCase()) ||
            batch.batchNumber.toLowerCase().includes(searchText.toLowerCase());
    });

    // Calculate statistics
    const criticalCount = batches.filter((b: Batch) => getDaysToExpiry(b.expiryDate) <= 30).length;
    const warningCount = batches.filter((b: Batch) => {
        const days = getDaysToExpiry(b.expiryDate);
        return days > 30 && days <= 60;
    }).length;
    const attentionCount = batches.filter((b: Batch) => {
        const days = getDaysToExpiry(b.expiryDate);
        return days > 60 && days <= 90;
    }).length;
    const totalValue = batches.reduce((sum: number, batch: Batch) =>
        sum + (batch.availableQuantity * batch.purchaseRate), 0
    );

    return (
        <div className="expiry-container">
            <div className="expiry-header">
                <div className="header-title">
                    <h1>Expiry Tracking</h1>
                    <p>Monitor expiring drugs with color-coded alerts (30/60/90 days)</p>
                </div>
            </div>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Critical (≤30 days)"
                            value={criticalCount}
                            prefix={<ExclamationCircleOutlined />}
                            valueStyle={{ color: '#ef4444' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Warning (31-60 days)"
                            value={warningCount}
                            prefix={<WarningOutlined />}
                            valueStyle={{ color: '#f97316' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Attention (61-90 days)"
                            value={attentionCount}
                            prefix={<ClockCircleOutlined />}
                            valueStyle={{ color: '#eab308' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="At-Risk Value"
                            value={totalValue}
                            prefix="₹"
                            precision={2}
                            valueStyle={{ color: '#6366f1' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card className="expiry-card">
                <div className="table-actions">
                    <Space>
                        <Input
                            placeholder="Search by product or batch..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 300 }}
                            allowClear
                        />
                        <Select
                            value={daysFilter}
                            onChange={setDaysFilter}
                            style={{ width: 200 }}
                        >
                            <Option value={30}>Expiring in 30 days</Option>
                            <Option value={60}>Expiring in 60 days</Option>
                            <Option value={90}>Expiring in 90 days</Option>
                            <Option value={180}>Expiring in 6 months</Option>
                        </Select>
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredBatches}
                    rowKey="id"
                    loading={isLoading}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} batches expiring soon`,
                    }}
                    className="expiry-table"
                />
            </Card>
        </div>
    );
};

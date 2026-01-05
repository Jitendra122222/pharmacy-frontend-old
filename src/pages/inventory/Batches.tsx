import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Table, Card, Input, Tag, Select, Space, Statistic, Row, Col, notification } from 'antd';
import { SearchOutlined, InboxOutlined, ClockCircleOutlined, CheckCircleOutlined, StopOutlined } from '@ant-design/icons';
import { inventoryAPI, Batch, Warehouse } from '@/api/inventory';
import './Batches.css';

const { Option } = Select;

export const Batches = () => {
    const [searchText, setSearchText] = useState('');
    const [warehouseFilter, setWarehouseFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 20;

    // Fetch batches with pagination
    const { data: batchesData, isLoading, error } = useQuery({
        queryKey: ['batches', currentPage, pageSize],
        queryFn: () => inventoryAPI.getBatches(currentPage, pageSize),
    });

    // Fetch warehouses for filter dropdown
    const { data: warehouses = [] } = useQuery({
        queryKey: ['warehouses'],
        queryFn: inventoryAPI.getWarehouses,
    });

    // Show error notification if API fails
    if (error) {
        notification.error({
            message: 'Failed to Load Batches',
            description: 'Unable to fetch batch data. Please check if the inventory service is running.',
            placement: 'topRight',
        });
    }

    const batches = batchesData?.content || [];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return 'green';
            case 'EXPIRED':
                return 'red';
            case 'NEAR_EXPIRY':
                return 'orange';
            case 'BLOCKED':
                return 'default';
            default:
                return 'blue';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return <CheckCircleOutlined />;
            case 'EXPIRED':
                return <StopOutlined />;
            case 'NEAR_EXPIRY':
                return <ClockCircleOutlined />;
            case 'BLOCKED':
                return <StopOutlined />;
            default:
                return <InboxOutlined />;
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
            title: 'Manufacturing Date',
            dataIndex: 'manufacturingDate',
            key: 'manufacturingDate',
            render: (date: string) => date ? new Date(date).toLocaleDateString('en-IN') : 'N/A',
        },
        {
            title: 'Expiry Date',
            dataIndex: 'expiryDate',
            key: 'expiryDate',
            render: (date: string) => {
                if (!date) return 'N/A';
                const expiryDate = new Date(date);
                const daysToExpiry = Math.floor((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                const isNearExpiry = daysToExpiry < 90 && daysToExpiry > 0;
                const isExpired = daysToExpiry <= 0;

                return (
                    <div>
                        <div style={{ color: isExpired ? '#ef4444' : isNearExpiry ? '#f97316' : '#334155' }}>
                            {expiryDate.toLocaleDateString('en-IN')}
                        </div>
                        <div style={{ fontSize: '11px', color: isExpired ? '#ef4444' : isNearExpiry ? '#f97316' : '#94a3b8' }}>
                            {isExpired ? 'Expired' : `${daysToExpiry} days`}
                        </div>
                    </div>
                );
            },
            sorter: (a: Batch, b: Batch) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime(),
        },
        {
            title: 'Quantity',
            key: 'quantity',
            render: (_: any, record: Batch) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{record.availableQuantity} units</div>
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
            title: 'Warehouse',
            dataIndex: 'warehouseName',
            key: 'warehouseName',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
                    {status.replace('_', ' ')}
                </Tag>
            ),
        },
    ];

    const filteredBatches = batches.filter((batch: Batch) => {
        const matchesSearch = batch.productName.toLowerCase().includes(searchText.toLowerCase()) ||
            batch.batchNumber.toLowerCase().includes(searchText.toLowerCase());

        const matchesWarehouse = warehouseFilter === 'all' || batch.warehouseId === warehouseFilter;
        const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;

        return matchesSearch && matchesWarehouse && matchesStatus;
    });

    // Calculate statistics
    const totalBatches = batches.length;
    const activeBatches = batches.filter((b: Batch) => b.status === 'ACTIVE').length;
    const nearExpiryBatches = batches.filter((b: Batch) => b.status === 'NEAR_EXPIRY').length;
    const expiredBatches = batches.filter((b: Batch) => b.status === 'EXPIRED').length;

    return (
        <div className="batches-container">
            <div className="batches-header">
                <div className="header-title">
                    <h1>Batch Management</h1>
                    <p>Comprehensive batch tracking and inventory control</p>
                </div>
            </div>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Total Batches"
                            value={totalBatches}
                            prefix={<InboxOutlined />}
                            valueStyle={{ color: '#3b82f6' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Active Batches"
                            value={activeBatches}
                            prefix={<CheckCircleOutlined />}
                            valueStyle={{ color: '#10b981' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Near Expiry"
                            value={nearExpiryBatches}
                            prefix={<ClockCircleOutlined />}
                            valueStyle={{ color: '#f97316' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Expired"
                            value={expiredBatches}
                            prefix={<StopOutlined />}
                            valueStyle={{ color: '#ef4444' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card className="batches-card">
                <div className="table-actions">
                    <Space>
                        <Input
                            placeholder="Search by product or batch number..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 300 }}
                            allowClear
                        />
                        <Select
                            value={warehouseFilter}
                            onChange={setWarehouseFilter}
                            style={{ width: 200 }}
                        >
                            <Option value="all">All Warehouses</Option>
                            {warehouses.map((wh: Warehouse) => (
                                <Option key={wh.id} value={wh.id}>
                                    {wh.warehouseName}
                                </Option>
                            ))}
                        </Select>
                        <Select
                            value={statusFilter}
                            onChange={setStatusFilter}
                            style={{ width: 150 }}
                        >
                            <Option value="all">All Status</Option>
                            <Option value="ACTIVE">Active</Option>
                            <Option value="NEAR_EXPIRY">Near Expiry</Option>
                            <Option value="EXPIRED">Expired</Option>
                            <Option value="BLOCKED">Blocked</Option>
                        </Select>
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredBatches}
                    rowKey="id"
                    loading={isLoading}
                    pagination={{
                        current: currentPage + 1,
                        pageSize: pageSize,
                        total: batchesData?.totalElements || 0,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} batches`,
                        onChange: (page) => setCurrentPage(page - 1),
                    }}
                    className="batches-table"
                />
            </Card>
        </div>
    );
};

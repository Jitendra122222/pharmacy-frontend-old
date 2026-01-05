import { useState } from 'react';
import { Table, Card, Input, Tag, Space, Progress, Statistic, Row, Col, Select, notification } from 'antd';
import { SearchOutlined, WarningOutlined, CheckCircleOutlined, StockOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { inventoryAPI, Stock, Batch } from '../../api/inventory';
import './Inventory.css';

const { Option } = Select;

interface InventoryItem {
    id: string;
    productId: string;
    productName: string;
    batchNumber: string;
    currentQuantity: number;
    availableQuantity: number;
    minimumStock: number;
    reorderPoint: number;
    expiryDate: string;
    mrp: number;
    purchaseRate: number;
    warehouseName: string;
    status: string;
}

export const Inventory = () => {
    const [searchText, setSearchText] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');

    // Fetch stocks
    const { data: stocks = [], isLoading: loadingStocks, error: stocksError } = useQuery({
        queryKey: ['stocks'],
        queryFn: inventoryAPI.getStocks,
    });

    // Fetch batches to get expiry information
    const { data: batchesData, isLoading: loadingBatches } = useQuery({
        queryKey: ['batches'],
        queryFn: () => inventoryAPI.getBatches(0, 1000),
    });

    // Fetch low stock items for statistics
    const { data: lowStockItems = [] } = useQuery({
        queryKey: ['low-stock'],
        queryFn: inventoryAPI.getLowStockItems,
    });

    // Fetch near expiry batches for statistics
    const { data: nearExpiryBatches = [] } = useQuery({
        queryKey: ['near-expiry'],
        queryFn: () => inventoryAPI.getNearExpiryBatches(90),
    });

    // Show error notification if API fails
    if (stocksError) {
        notification.error({
            message: 'Failed to Load Inventory',
            description: 'Unable to fetch inventory data. Please check if the inventory service is running.',
            placement: 'topRight',
        });
    }

    const loading = loadingStocks || loadingBatches;
    const batches = batchesData?.content || [];

    // Combine stock and batch data to create inventory items
    const inventory: InventoryItem[] = stocks.map((stock: Stock) => {
        // Find the first batch for this product to get expiry and pricing info
        const batch = batches.find((b: Batch) => b.productId === stock.productId);

        return {
            id: stock.id,
            productId: stock.productId,
            productName: stock.productName,
            batchNumber: batch?.batchNumber || 'N/A',
            currentQuantity: stock.currentQuantity,
            availableQuantity: stock.availableQuantity,
            minimumStock: stock.minimumStock,
            reorderPoint: stock.reorderPoint,
            expiryDate: batch?.expiryDate || '',
            mrp: batch?.mrp || 0,
            purchaseRate: batch?.purchaseRate || stock.averageRate || 0,
            warehouseName: stock.warehouseName,
            status: getStockStatus(stock, batch),
        };
    });

    function getStockStatus(stock: Stock, batch?: Batch): string {
        if (stock.currentQuantity === 0) return 'Out of Stock';
        if (stock.currentQuantity < stock.reorderPoint) return 'Low Stock';

        if (batch?.expiryDate) {
            const daysToExpiry = Math.floor(
                (new Date(batch.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
            );
            if (daysToExpiry < 90) return 'Near Expiry';
        }

        return 'In Stock';
    }

    const columns = [
        {
            title: 'Product Name',
            dataIndex: 'productName',
            key: 'productName',
            render: (name: string, record: InventoryItem) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Batch: {record.batchNumber}
                    </div>
                </div>
            ),
        },
        {
            title: 'Stock Level',
            key: 'stockLevel',
            render: (_: any, record: InventoryItem) => {
                const percentage = (record.currentQuantity / (record.reorderPoint * 2)) * 100;

                return (
                    <div>
                        <div style={{ marginBottom: 4 }}>{record.currentQuantity} units</div>
                        <Progress
                            percent={Math.min(percentage, 100)}
                            status={record.status === 'In Stock' ? 'success' : record.status === 'Low Stock' ? 'exception' : 'normal'}
                            showInfo={false}
                            size="small"
                        />
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            Reorder: {record.reorderPoint} | Min: {record.minimumStock}
                        </div>
                    </div>
                );
            },
        },
        {
            title: 'Expiry Date',
            dataIndex: 'expiryDate',
            key: 'expiryDate',
            render: (date: string) => {
                if (!date) return <span style={{ color: '#94a3b8' }}>N/A</span>;

                const daysToExpiry = Math.floor(
                    (new Date(date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                const isNearExpiry = daysToExpiry < 90;

                return (
                    <div>
                        <div style={{ color: isNearExpiry ? '#ef4444' : '#334155' }}>
                            {new Date(date).toLocaleDateString('en-IN')}
                        </div>
                        <div style={{ fontSize: '11px', color: isNearExpiry ? '#ef4444' : '#94a3b8' }}>
                            {daysToExpiry} days
                        </div>
                    </div>
                );
            },
        },
        {
            title: 'Pricing',
            key: 'pricing',
            render: (_: any, record: InventoryItem) => (
                <div>
                    <div>MRP: ₹{record.mrp.toFixed(2)}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Cost: ₹{record.purchaseRate.toFixed(2)}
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
            key: 'status',
            render: (_: any, record: InventoryItem) => {
                const status = record.status;
                let color = 'green';
                let icon = <CheckCircleOutlined />;

                if (status === 'Low Stock' || status === 'Near Expiry') {
                    color = 'orange';
                    icon = <WarningOutlined />;
                } else if (status === 'Out of Stock') {
                    color = 'red';
                    icon = <WarningOutlined />;
                }

                return (
                    <Tag color={color} icon={icon}>
                        {status}
                    </Tag>
                );
            },
        },
    ];

    const filteredInventory = inventory.filter(item => {
        const matchesSearch = item.productName.toLowerCase().includes(searchText.toLowerCase()) ||
            item.batchNumber.toLowerCase().includes(searchText.toLowerCase());

        if (filterStatus === 'all') return matchesSearch;
        return matchesSearch && item.status === filterStatus;
    });

    const totalItems = inventory.length;
    const lowStockCount = lowStockItems.length;
    const nearExpiryCount = nearExpiryBatches.length;
    const totalValue = stocks.reduce((sum: number, stock: Stock) => sum + (stock.totalValue || 0), 0);

    return (
        <div className="inventory-container">
            <div className="inventory-header">
                <div className="header-title">
                    <h1>Inventory Management</h1>
                    <p>Real-time stock monitoring with FEFO tracking</p>
                </div>
            </div>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Total Products"
                            value={totalItems}
                            prefix={<StockOutlined />}
                            valueStyle={{ color: '#3b82f6' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Low Stock Alerts"
                            value={lowStockCount}
                            prefix={<WarningOutlined />}
                            valueStyle={{ color: '#f97316' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Near Expiry"
                            value={nearExpiryCount}
                            prefix={<WarningOutlined />}
                            valueStyle={{ color: '#ef4444' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card className="stat-card">
                        <Statistic
                            title="Inventory Value"
                            value={totalValue}
                            prefix="₹"
                            precision={2}
                            valueStyle={{ color: '#10b981' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card className="inventory-card">
                <div className="table-actions">
                    <Space>
                        <Input
                            placeholder="Search inventory..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 300 }}
                            allowClear
                        />
                        <Select
                            value={filterStatus}
                            onChange={setFilterStatus}
                            style={{ width: 150 }}
                        >
                            <Option value="all">All Status</Option>
                            <Option value="In Stock">In Stock</Option>
                            <Option value="Low Stock">Low Stock</Option>
                            <Option value="Near Expiry">Near Expiry</Option>
                            <Option value="Out of Stock">Out of Stock</Option>
                        </Select>
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredInventory}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} items`,
                    }}
                    className="inventory-table"
                />
            </Card>
        </div>
    );
};

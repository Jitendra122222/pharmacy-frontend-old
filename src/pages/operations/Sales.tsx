import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Table, Card, Input, Tag, Select, Space, Statistic, Row, Col, notification } from 'antd';
import { SearchOutlined, DollarOutlined, FileTextOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { salesAPI, SalesInvoice } from '@/api/sales';
import './Sales.css';

const { Option } = Select;

export const Sales = () => {
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 20;

    // Fetch sales invoices with pagination
    const { data: invoicesData, isLoading, error } = useQuery({
        queryKey: ['sales-invoices', currentPage, pageSize],
        queryFn: () => salesAPI.getSalesInvoices(currentPage, pageSize),
    });

    // Show error notification if API fails
    if (error) {
        notification.error({
            message: 'Failed to Load Sales Invoices',
            description: 'Unable to fetch sales data. Please check if the sales service is running.',
            placement: 'topRight',
        });
    }

    const invoices = invoicesData?.content || [];

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'PAID':
                return 'success';
            case 'PENDING':
                return 'warning';
            case 'PARTIALLY_PAID':
                return 'processing';
            case 'CANCELLED':
                return 'error';
            default:
                return 'default';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'PAID':
                return <CheckCircleOutlined />;
            case 'PENDING':
            case 'PARTIALLY_PAID':
                return <ClockCircleOutlined />;
            default:
                return null;
        }
    };

    const columns = [
        {
            title: 'Invoice Number',
            dataIndex: 'invoiceNumber',
            key: 'invoiceNumber',
            render: (num: string, record: SalesInvoice) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{num}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                        {new Date(record.invoiceDate).toLocaleDateString('en-IN')}
                    </div>
                </div>
            ),
        },
        {
            title: 'Customer',
            key: 'customer',
            render: (_: any, record: SalesInvoice) => (
                <div>
                    <div style={{ fontWeight: 500 }}>{record.customerName || 'Walk-in Customer'}</div>
                    {record.customerPhone && (
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                            {record.customerPhone}
                        </div>
                    )}
                </div>
            ),
        },
        {
            title: 'Subtotal',
            dataIndex: 'subtotal',
            key: 'subtotal',
            align: 'right' as const,
            render: (amount: number) => `₹${amount.toFixed(2)}`,
        },
        {
            title: 'Tax',
            dataIndex: 'taxAmount',
            key: 'taxAmount',
            align: 'right' as const,
            render: (amount: number) => `₹${amount.toFixed(2)}`,
        },
        {
            title: 'Discount',
            dataIndex: 'discountAmount',
            key: 'discountAmount',
            align: 'right' as const,
            render: (amount: number) => amount > 0 ? `₹${amount.toFixed(2)}` : '-',
        },
        {
            title: 'Total Amount',
            dataIndex: 'totalAmount',
            key: 'totalAmount',
            align: 'right' as const,
            render: (amount: number) => (
                <div style={{ fontWeight: 600, color: '#1e293b' }}>
                    ₹{amount.toFixed(2)}
                </div>
            ),
        },
        {
            title: 'Balance',
            dataIndex: 'balanceAmount',
            key: 'balanceAmount',
            align: 'right' as const,
            render: (amount: number) => (
                <div style={{ color: amount > 0 ? '#ef4444' : '#10b981', fontWeight: 500 }}>
                    {amount > 0 ? `₹${amount.toFixed(2)}` : 'Paid'}
                </div>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
                    {status?.replace('_', ' ')}
                </Tag>
            ),
        },
    ];

    const filteredInvoices = invoices.filter((invoice: SalesInvoice) => {
        const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchText.toLowerCase()) ||
            invoice.customerName?.toLowerCase().includes(searchText.toLowerCase()) ||
            invoice.customerPhone?.toLowerCase().includes(searchText.toLowerCase());

        const matchesStatus = statusFilter === 'all' || invoice.status?.toUpperCase() === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Calculate statistics
    const totalSales = invoices.reduce((sum: number, inv: SalesInvoice) => sum + inv.totalAmount, 0);
    const totalPending = invoices.reduce((sum: number, inv: SalesInvoice) => sum + inv.balanceAmount, 0);
    const todayInvoices = invoices.filter((inv: SalesInvoice) => {
        const today = new Date().toDateString();
        const invDate = new Date(inv.invoiceDate).toDateString();
        return today === invDate;
    }).length;

    return (
        <div className="sales-container">
            <div className="sales-header">
                <div className="header-title">
                    <h1>Sales Management</h1>
                    <p>View and manage sales orders, invoices, and transactions</p>
                </div>
            </div>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={8}>
                    <Card className="stat-card">
                        <Statistic
                            title="Total Sales"
                            value={totalSales}
                            prefix="₹"
                            precision={2}
                            valueStyle={{ color: '#3b82f6' }}
                            suffix={<DollarOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={8}>
                    <Card className="stat-card">
                        <Statistic
                            title="Pending Amount"
                            value={totalPending}
                            prefix="₹"
                            precision={2}
                            valueStyle={{ color: totalPending > 0 ? '#ef4444' : '#10b981' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={8}>
                    <Card className="stat-card">
                        <Statistic
                            title="Invoices Today"
                            value={todayInvoices}
                            prefix={<FileTextOutlined />}
                            valueStyle={{ color: '#10b981' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card className="sales-card">
                <div className="table-actions">
                    <Space>
                        <Input
                            placeholder="Search by invoice number, customer name, or phone..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 350 }}
                            allowClear
                        />
                        <Select
                            value={statusFilter}
                            onChange={setStatusFilter}
                            style={{ width: 150 }}
                        >
                            <Option value="all">All Status</Option>
                            <Option value="PAID">Paid</Option>
                            <Option value="PENDING">Pending</Option>
                            <Option value="PARTIALLY_PAID">Partially Paid</Option>
                            <Option value="CANCELLED">Cancelled</Option>
                        </Select>
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredInvoices}
                    rowKey="id"
                    loading={isLoading}
                    pagination={{
                        current: currentPage + 1,
                        pageSize: pageSize,
                        total: invoicesData?.totalElements || 0,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} invoices`,
                        onChange: (page) => setCurrentPage(page - 1),
                    }}
                    className="sales-table"
                />
            </Card>
        </div>
    );
};

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, Typography, App, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { masterDataAPI, Supplier } from '@/api/masterData';
import './Suppliers.css';

const { Title } = Typography;

export const Suppliers = () => {
    const { message } = App.useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: suppliers, isLoading } = useQuery({
        queryKey: ['suppliers'],
        queryFn: () => masterDataAPI.getSuppliers(),
    });

    const createMutation = useMutation({
        mutationFn: masterDataAPI.createSupplier,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            message.success('Supplier created successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to create supplier');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Supplier> }) =>
            masterDataAPI.updateSupplier(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            message.success('Supplier updated successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to update supplier');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteSupplier,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            message.success('Supplier deleted successfully');
        },
        onError: () => {
            message.error('Failed to delete supplier');
        },
    });

    const columns = [
        {
            title: 'Supplier Name',
            dataIndex: 'supplierName',
            key: 'supplierName',
            width: 200,
            sorter: (a: Supplier, b: Supplier) => a.supplierName.localeCompare(b.supplierName),
            ellipsis: true,
        },
        {
            title: 'Type',
            dataIndex: 'supplierType',
            key: 'supplierType',
            width: 120,
            ellipsis: true,
        },
        {
            title: 'Contact Person',
            dataIndex: 'contactPerson',
            key: 'contactPerson',
            width: 150,
            ellipsis: true,
        },
        {
            title: 'Phone',
            dataIndex: 'phone',
            key: 'phone',
            width: 140,
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            width: 200,
            ellipsis: true,
        },
        {
            title: 'City',
            dataIndex: 'city',
            key: 'city',
            width: 120,
            ellipsis: true,
        },
        {
            title: 'GST Number',
            dataIndex: 'gstNumber',
            key: 'gstNumber',
            width: 160,
        },
        {
            title: 'Credit Days',
            dataIndex: 'creditDays',
            key: 'creditDays',
            width: 100,
            align: 'center' as const,
        },
        {
            title: 'Credit Limit',
            dataIndex: 'creditLimit',
            key: 'creditLimit',
            width: 130,
            align: 'right' as const,
            render: (val: number) => val ? `₹${val.toLocaleString()}` : '-',
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 100,
            align: 'center' as const,
            render: (isActive: boolean) => (
                <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                    {isActive ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            fixed: 'right' as const,
            width: 160,
            render: (_: any, record: Supplier) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ fontSize: 16, color: '#3b82f6' }} />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '4px 8px' }}
                    />
                    <Popconfirm
                        title="Delete supplier"
                        description="Are you sure to delete this supplier?"
                        onConfirm={() => deleteMutation.mutate(record.id)}
                    >
                        <Button
                            type="text"
                            icon={<DeleteOutlined style={{ fontSize: 16, color: '#ef4444' }} />}
                            style={{ padding: '4px 8px' }}
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const handleEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);
        form.setFieldsValue(supplier);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingSupplier(null);
        form.resetFields();
    };

    const handleSubmit = (values: any) => {
        if (editingSupplier) {
            updateMutation.mutate({ id: editingSupplier.id, data: values });
        } else {
            createMutation.mutate(values);
        }
    };

    // Filter suppliers based on search text
    const filteredSuppliers = Array.isArray(suppliers)
        ? suppliers.filter(
            (supplier) =>
                supplier.supplierName?.toLowerCase().includes(searchText.toLowerCase()) ||
                supplier.contactPerson?.toLowerCase().includes(searchText.toLowerCase()) ||
                supplier.email?.toLowerCase().includes(searchText.toLowerCase()) ||
                supplier.phone?.toLowerCase().includes(searchText.toLowerCase()) ||
                supplier.city?.toLowerCase().includes(searchText.toLowerCase()) ||
                supplier.type?.toLowerCase().includes(searchText.toLowerCase())
        )
        : [];


    return (
        <div className="suppliers-container">
            <Card className="suppliers-card">
                <div className="suppliers-header">
                    <div className="header-title">
                        <Title level={2}>Suppliers</Title>
                    </div>
                    <div className="header-actions">
                        <Input
                            placeholder="Search..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="search-input"
                            allowClear
                            style={{ width: 300 }}
                        />
                        <Button
                            icon={<SearchOutlined />}
                            style={{
                                borderRadius: 6,
                                background: 'white',
                                border: '1px solid #d1d5db',
                                color: '#6b7280'
                            }}
                        >
                            Filter
                        </Button>
                        <Button
                            type="primary"
                            onClick={() => setIsModalOpen(true)}
                            style={{
                                borderRadius: 6,
                                background: '#1f2937',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Add Supplier
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredSuppliers}
                    loading={isLoading}
                    rowKey="id"
                    scroll={{ x: 1500 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} suppliers`,
                    }}
                    className="suppliers-table"
                />
            </Card>

            <Modal
                title={editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={800}
            >
                <Form form={form} onFinish={handleSubmit} layout="vertical">
                    <Form.Item
                        name="supplierName"
                        label="Supplier Name"
                        rules={[{ required: true, message: 'Please enter supplier name' }]}
                    >
                        <Input placeholder="Enter supplier name" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="supplierType" label="Supplier Type">
                            <Select placeholder="Select type">
                                <Select.Option value="Wholesaler">Wholesaler</Select.Option>
                                <Select.Option value="Distributor">Distributor</Select.Option>
                                <Select.Option value="Manufacturer">Manufacturer</Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="gstNumber"
                            label="GST Number"
                            rules={[
                                {
                                    pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                                    message: 'Invalid GST format',
                                },
                            ]}
                        >
                            <Input placeholder="27AABCU9603R1ZV" />
                        </Form.Item>
                    </div>

                    <Form.Item name="contactPerson" label="Contact Person">
                        <Input placeholder="Enter contact person name" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="phone" label="Phone">
                            <Input placeholder="+91 XXXXX XXXXX" />
                        </Form.Item>

                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[{ type: 'email', message: 'Please enter valid email' }]}
                        >
                            <Input placeholder="email@example.com" />
                        </Form.Item>
                    </div>

                    <Form.Item name="address" label="Address">
                        <Input.TextArea rows={2} placeholder="Enter complete address" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Form.Item name="city" label="City">
                            <Input placeholder="City" />
                        </Form.Item>

                        <Form.Item name="state" label="State">
                            <Input placeholder="State" />
                        </Form.Item>

                        <Form.Item name="pincode" label="Pincode">
                            <Input placeholder="400001" maxLength={6} />
                        </Form.Item>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="creditDays" label="Credit Days">
                            <InputNumber min={0} placeholder="30" style={{ width: '100%' }} />
                        </Form.Item>

                        <Form.Item name="creditLimit" label="Credit Limit (₹)">
                            <InputNumber min={0} placeholder="500000" style={{ width: '100%' }} />
                        </Form.Item>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Form.Item name="bankAccountNumber" label="Account Number">
                            <Input placeholder="Bank account number" />
                        </Form.Item>

                        <Form.Item name="ifscCode" label="IFSC Code">
                            <Input placeholder="SBIN0001234" maxLength={11} />
                        </Form.Item>

                        <Form.Item name="bankName" label="Bank Name">
                            <Input placeholder="Bank name" />
                        </Form.Item>
                    </div>

                    <Form.Item>
                        <Space>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={createMutation.isPending || updateMutation.isPending}
                            >
                                {editingSupplier ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

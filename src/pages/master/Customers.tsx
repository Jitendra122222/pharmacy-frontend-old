import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, message, Space, Popconfirm, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { masterDataAPI, Customer } from '../../api/masterData';
import './Customers.css';

export const Customers = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    // Fetch customers using React Query
    const { data: customers = [], isLoading } = useQuery({
        queryKey: ['customers'],
        queryFn: masterDataAPI.getCustomers,
    });

    // Create customer mutation
    const createMutation = useMutation({
        mutationFn: masterDataAPI.createCustomer,
        onSuccess: () => {
            message.success('Customer created successfully');
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            setIsModalOpen(false);
            form.resetFields();
        },
        onError: () => {
            message.error('Failed to create customer');
        },
    });

    // Update customer mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Customer> }) =>
            masterDataAPI.updateCustomer(id, data),
        onSuccess: () => {
            message.success('Customer updated successfully');
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            setIsModalOpen(false);
            form.resetFields();
        },
        onError: () => {
            message.error('Failed to update customer');
        },
    });

    // Delete customer mutation
    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteCustomer,
        onSuccess: () => {
            message.success('Customer deleted successfully');
            queryClient.invalidateQueries({ queryKey: ['customers'] });
        },
        onError: () => {
            message.error('Failed to delete customer');
        },
    });

    const handleAdd = () => {
        setEditingCustomer(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record: Customer) => {
        setEditingCustomer(record);
        form.setFieldsValue({
            name: record.name,
            phone: record.phone,
            email: record.email,
            address: record.address,
            city: record.city,
            state: record.state,
            pincode: record.pincode,
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        deleteMutation.mutate(id);
    };

    const handleSubmit = async (values: any) => {
        if (editingCustomer) {
            updateMutation.mutate({
                id: editingCustomer.id,
                data: values,
            });
        } else {
            createMutation.mutate(values);
        }
    };

    const columns = [
        {
            title: 'Customer Name',
            dataIndex: 'name',
            key: 'name',
            render: (name: string, record: Customer) => (
                <div>
                    <UserOutlined style={{ marginRight: 8, color: '#8b5cf6' }} />
                    <span style={{ fontWeight: 600 }}>{name}</span>
                    {record.phone && (
                        <div style={{ fontSize: '12px', color: '#64748b', marginLeft: 24 }}>
                            {record.phone}
                        </div>
                    )}
                </div>
            ),
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            render: (email: string) => email || '-',
        },
        {
            title: 'City',
            dataIndex: 'city',
            key: 'city',
            render: (city: string) => city || '-',
        },
        {
            title: 'State',
            dataIndex: 'state',
            key: 'state',
            render: (state: string) => state || '-',
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive: boolean) => (
                <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                    {isActive ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, record: Customer) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ fontSize: 16, color: '#3b82f6' }} />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '4px 8px' }}
                    />
                    <Popconfirm
                        title="Delete Customer"
                        description="Are you sure you want to delete this customer?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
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

    const filteredCustomers = customers.filter(
        (customer: Customer) =>
            customer.name?.toLowerCase().includes(searchText.toLowerCase()) ||
            customer.phone?.includes(searchText) ||
            customer.email?.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <div className="customers-container">
            <Card className="customers-card">
                <div className="customers-header">
                    <h1>Customers</h1>
                    <div className="header-actions">
                        <Input
                            placeholder="Search customers..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="search-input"
                            allowClear
                            style={{ width: 300 }}
                        />
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={handleAdd}
                            style={{
                                borderRadius: 6,
                                background: '#1f2937',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Add Customer
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredCustomers}
                    rowKey="id"
                    loading={isLoading || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
                    scroll={{ x: 1000 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} customers`,
                    }}
                    className="customers-table"
                />
            </Card>

            <Modal
                title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
                open={isModalOpen}
                onCancel={() => {
                    setIsModalOpen(false);
                    form.resetFields();
                }}
                onOk={() => form.submit()}
                width={700}
                className="customer-modal"
                confirmLoading={createMutation.isPending || updateMutation.isPending}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    autoComplete="off"
                >
                    <Form.Item
                        label="Customer Name"
                        name="name"
                        rules={[{ required: true, message: 'Please enter customer name' }]}
                    >
                        <Input placeholder="Enter full name" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item
                            label="Phone"
                            name="phone"
                        >
                            <Input placeholder="+91 XXXXX XXXXX" />
                        </Form.Item>

                        <Form.Item
                            label="Email"
                            name="email"
                            rules={[
                                { type: 'email', message: 'Please enter valid email' }
                            ]}
                        >
                            <Input placeholder="email@example.com" />
                        </Form.Item>
                    </div>

                    <Form.Item
                        label="Address"
                        name="address"
                    >
                        <Input.TextArea rows={2} placeholder="Enter complete address" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Form.Item label="City" name="city">
                            <Input placeholder="City" />
                        </Form.Item>

                        <Form.Item label="State" name="state">
                            <Input placeholder="State" />
                        </Form.Item>

                        <Form.Item label="Pincode" name="pincode">
                            <Input placeholder="400001" maxLength={6} />
                        </Form.Item>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, Switch, Space, Typography, App, Tag } from 'antd';
import { PlusOutlined, EditOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { inventoryAPI, Warehouse, WarehouseRequest } from '@/api/inventory';
import './Warehouses.css';

const { Title } = Typography;

export const Warehouses = () => {
    const { message } = App.useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: warehouses = [], isLoading } = useQuery({
        queryKey: ['warehouses'],
        queryFn: () => inventoryAPI.getWarehouses(),
    });

    const createMutation = useMutation({
        mutationFn: inventoryAPI.createWarehouse,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['warehouses'] });
            message.success('Warehouse created successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to create warehouse');
        },
    });

    const columns = [
        {
            title: 'Code',
            dataIndex: 'code',
            key: 'code',
            width: 120,
            render: (code: string, record: Warehouse) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{code}</div>
                    {record.isDefault && (
                        <Tag color="blue" style={{ marginTop: 4 }}>
                            Default
                        </Tag>
                    )}
                </div>
            ),
        },
        {
            title: 'Warehouse Name',
            dataIndex: 'warehouseName',
            key: 'warehouseName',
            sorter: (a: Warehouse, b: Warehouse) => a.warehouseName.localeCompare(b.warehouseName),
        },
        {
            title: 'Location',
            dataIndex: 'location',
            key: 'location',
            render: (location: string) => location || '-',
        },
        {
            title: 'Contact Person',
            dataIndex: 'contactPerson',
            key: 'contactPerson',
            render: (contact: string) => contact || '-',
        },
        {
            title: 'Phone',
            dataIndex: 'phone',
            key: 'phone',
            render: (phone: string) => phone || '-',
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 100,
            render: (isActive: boolean) => (
                <Tag
                    icon={isActive ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
                    color={isActive ? 'success' : 'default'}
                >
                    {isActive ? 'Active' : 'Inactive'}
                </Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            fixed: 'right' as const,
            width: 100,
            render: (_: any, record: Warehouse) => (
                <Space>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    >
                        Edit
                    </Button>
                </Space>
            ),
        },
    ];

    const handleEdit = (warehouse: Warehouse) => {
        setEditingWarehouse(warehouse);
        form.setFieldsValue(warehouse);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingWarehouse(null);
        form.resetFields();
    };

    const handleSubmit = (values: WarehouseRequest) => {
        if (editingWarehouse) {
            // Note: Backend doesn't have update endpoint yet, show message
            message.info('Warehouse update endpoint not yet implemented in backend');
            handleCancel();
        } else {
            createMutation.mutate(values);
        }
    };

    return (
        <div className="warehouses-page">
            <div className="page-header">
                <Title level={2} className="page-title">Warehouse Management</Title>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setIsModalOpen(true)}
                    size="large"
                >
                    Add Warehouse
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={warehouses}
                loading={isLoading}
                rowKey="id"
                scroll={{ x: 1000 }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Total ${total} warehouses`,
                }}
            />

            <Modal
                title={editingWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={600}
            >
                <Form form={form} onFinish={handleSubmit} layout="vertical">
                    <Form.Item
                        name="code"
                        label="Warehouse Code"
                        rules={[{ required: true, message: 'Please enter warehouse code' }]}
                    >
                        <Input placeholder="e.g., WH-001" />
                    </Form.Item>

                    <Form.Item
                        name="warehouseName"
                        label="Warehouse Name"
                        rules={[{ required: true, message: 'Please enter warehouse name' }]}
                    >
                        <Input placeholder="e.g., Main Warehouse" />
                    </Form.Item>

                    <Form.Item name="location" label="Location">
                        <Input placeholder="Full address" />
                    </Form.Item>

                    <Form.Item name="contactPerson" label="Contact Person">
                        <Input placeholder="Contact name" />
                    </Form.Item>

                    <Form.Item name="phone" label="Phone">
                        <Input placeholder="Phone number" />
                    </Form.Item>

                    <Form.Item name="isDefault" label="Set as Default Warehouse" valuePropName="checked">
                        <Switch />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                                {editingWarehouse ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

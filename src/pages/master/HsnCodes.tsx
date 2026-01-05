import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, InputNumber, Space, Popconfirm, Typography, App, Card } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { masterDataAPI, HsnCode } from '@/api/masterData';
import './HsnCodes.css';

const { Title } = Typography;

export const HsnCodes = () => {
    const { message } = App.useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingHsn, setEditingHsn] = useState<HsnCode | null>(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: hsnCodes, isLoading } = useQuery({
        queryKey: ['hsnCodes'],
        queryFn: () => masterDataAPI.getHsnCodes(),
    });

    const createMutation = useMutation({
        mutationFn: masterDataAPI.createHsnCode,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hsnCodes'] });
            message.success('HSN Code created successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to create HSN Code');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<HsnCode> }) =>
            masterDataAPI.updateHsnCode(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hsnCodes'] });
            message.success('HSN Code updated successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to update HSN Code');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteHsnCode,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hsnCodes'] });
            message.success('HSN Code deleted successfully');
        },
        onError: () => {
            message.error('Failed to delete HSN Code');
        },
    });

    const columns = [
        {
            title: 'HSN Code',
            dataIndex: 'hsnCode',
            key: 'hsnCode',
            width: 150,
            sorter: (a: HsnCode, b: HsnCode) => a.hsnCode.localeCompare(b.hsnCode),
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
        },
        {
            title: 'CGST (%)',
            dataIndex: 'cgstRate',
            key: 'cgstRate',
            width: 120,
            render: (val: number) => val ? `${val}%` : '-',
        },
        {
            title: 'SGST (%)',
            dataIndex: 'sgstRate',
            key: 'sgstRate',
            width: 120,
            render: (val: number) => val ? `${val}%` : '-',
        },
        {
            title: 'IGST (%)',
            dataIndex: 'igstRate',
            key: 'igstRate',
            width: 120,
            render: (val: number) => val ? `${val}%` : '-',
        },
        {
            title: 'CESS (%)',
            dataIndex: 'cessRate',
            key: 'cessRate',
            width: 120,
            render: (val: number) => val ? `${val}%` : '-',
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            key: 'isActive',
            width: 100,
            render: (isActive: boolean) => (
                <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                    {isActive ? 'Active' : 'Inactive'}
                </span>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right' as const,
            width: 120,
            render: (_: any, record: HsnCode) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ fontSize: 16, color: '#3b82f6' }} />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '4px 8px' }}
                    />
                    <Popconfirm
                        title="Delete HSN Code"
                        description="Are you sure you want to delete this HSN Code?"
                        onConfirm={() => deleteMutation.mutate(record.id)}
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

    const handleEdit = (hsn: HsnCode) => {
        setEditingHsn(hsn);
        form.setFieldsValue(hsn);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingHsn(null);
        form.resetFields();
    };

    const handleSubmit = (values: any) => {
        if (editingHsn) {
            updateMutation.mutate({ id: editingHsn.id, data: values });
        } else {
            createMutation.mutate(values);
        }
    };

    // Filter HSN codes based on search text
    const filteredHsnCodes = Array.isArray(hsnCodes)
        ? hsnCodes.filter(
            (hsn) =>
                hsn.hsnCode?.toLowerCase().includes(searchText.toLowerCase()) ||
                hsn.description?.toLowerCase().includes(searchText.toLowerCase())
        )
        : [];

    return (
        <div className="hsn-codes-container">
            <Card className="hsn-codes-card">
                <div className="hsn-codes-header">
                    <Title level={2}>HSN Codes</Title>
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
                            Add Item
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredHsnCodes}
                    loading={isLoading}
                    rowKey="id"
                    scroll={{ x: 1200 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} HSN codes`,
                    }}
                    className="hsn-codes-table"
                />
            </Card>

            <Modal
                title={editingHsn ? 'Edit HSN Code' : 'Add HSN Code'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={600}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ isActive: true }}
                >
                    <Form.Item name="hsnCode" label="HSN Code" rules={[{ required: true }]}>
                        <Input placeholder="e.g., 3004" maxLength={8} />
                    </Form.Item>

                    <Form.Item name="description" label="Description">
                        <Input.TextArea rows={3} placeholder="Description of the HSN code" />
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <Form.Item name="cgstRate" label="CGST Rate (%)" rules={[{ required: true }]}>
                            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="0.00" />
                        </Form.Item>

                        <Form.Item name="sgstRate" label="SGST Rate (%)" rules={[{ required: true }]}>
                            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="0.00" />
                        </Form.Item>

                        <Form.Item name="igstRate" label="IGST Rate (%)" rules={[{ required: true }]}>
                            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="0.00" />
                        </Form.Item>

                        <Form.Item name="cessRate" label="CESS Rate (%)">
                            <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="0.00" />
                        </Form.Item>
                    </div>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                                {editingHsn ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

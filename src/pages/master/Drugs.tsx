import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, Typography, App } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { masterDataAPI, Drug } from '@/api/masterData';
import './Drugs.css';

const { Title } = Typography;

export const Drugs = () => {
    const { message } = App.useApp(); // Use App context for message notifications
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDrug, setEditingDrug] = useState<Drug | null>(null);
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: drugs, isLoading } = useQuery({
        queryKey: ['drugs'],
        queryFn: () => masterDataAPI.getDrugs(),
    });

    const createMutation = useMutation({
        mutationFn: masterDataAPI.createDrug,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['drugs'] });
            message.success('Drug created successfully');
            handleCancel();
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Drug> }) =>
            masterDataAPI.updateDrug(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['drugs'] });
            message.success('Drug updated successfully');
            handleCancel();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteDrug,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['drugs'] });
            message.success('Drug deleted successfully');
        },
    });

    const columns = [
        { title: 'Name', dataIndex: 'name', key: 'name', sorter: (a: Drug, b: Drug) => a.name.localeCompare(b.name) },
        { title: 'Generic Name', dataIndex: 'genericName', key: 'genericName' },
        { title: 'Manufacturer', dataIndex: 'manufacturer', key: 'manufacturer' },
        { title: 'Strength', dataIndex: 'strength', key: 'strength' },
        { title: 'MRP', dataIndex: 'mrp', key: 'mrp', render: (val: number) => `₹${val.toFixed(2)}` },
        { title: 'GST %', dataIndex: 'gstRate', key: 'gstRate' },
        {
            title: 'Action',
            key: 'action',
            fixed: 'right' as const,
            width: 150,
            render: (_: any, record: Drug) => (
                <Space>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    >
                        Edit
                    </Button>
                    <Popconfirm
                        title="Delete drug"
                        description="Are you sure to delete this drug?"
                        onConfirm={() => deleteMutation.mutate(record.id)}
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>
                            Delete
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const handleEdit = (drug: Drug) => {
        setEditingDrug(drug);
        form.setFieldsValue(drug);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingDrug(null);
        form.resetFields();
    };

    const handleSubmit = (values: any) => {
        if (editingDrug) {
            updateMutation.mutate({ id: editingDrug.id, data: values });
        } else {
            createMutation.mutate(values);
        }
    };

    return (
        <div className="drugs-page">
            <div className="page-header">
                <Title level={2} className="page-title">Drugs Management</Title>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setIsModalOpen(true)}
                    size="large"
                >
                    Add Drug
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={Array.isArray(drugs) ? drugs : []}
                loading={isLoading}
                rowKey="id"
                scroll={{ x: 1200 }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Total ${total} drugs`,
                }}
            />

            <Modal
                title={editingDrug ? 'Edit Drug' : 'Add Drug'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={600}
            >
                <Form form={form} onFinish={handleSubmit} layout="vertical">
                    <Form.Item name="name" label="Drug Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item name="genericName" label="Generic Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item name="manufacturer" label="Manufacturer">
                        <Input />
                    </Form.Item>

                    <Form.Item name="category" label="Category">
                        <Input />
                    </Form.Item>

                    <Form.Item name="dosageForm" label="Dosage Form">
                        <Select>
                            <Select.Option value="Tablet">Tablet</Select.Option>
                            <Select.Option value="Capsule">Capsule</Select.Option>
                            <Select.Option value="Syrup">Syrup</Select.Option>
                            <Select.Option value="Injection">Injection</Select.Option>
                            <Select.Option value="Ointment">Ointment</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item name="strength" label="Strength">
                        <Input placeholder="e.g., 500mg" />
                    </Form.Item>

                    <Form.Item name="mrp" label="MRP" rules={[{ required: true }]}>
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item name="gstRate" label="GST Rate (%)" rules={[{ required: true }]}>
                        <InputNumber min={0} max={100} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item name="reorderLevel" label="Reorder Level">
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                                {editingDrug ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

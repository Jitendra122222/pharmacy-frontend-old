import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, Form, Input, Space, Popconfirm, Typography, App, Card } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { masterDataAPI, Doctor } from '@/api/masterData';
import './Doctors.css';

const { Title } = Typography;

export const Doctors = () => {
    const { message } = App.useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: doctors, isLoading } = useQuery({
        queryKey: ['doctors'],
        queryFn: () => masterDataAPI.getDoctors(),
    });

    const createMutation = useMutation({
        mutationFn: masterDataAPI.createDoctor,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'] });
            message.success('Doctor created successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to create doctor');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Doctor> }) =>
            masterDataAPI.updateDoctor(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'] });
            message.success('Doctor updated successfully');
            handleCancel();
        },
        onError: () => {
            message.error('Failed to update doctor');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: masterDataAPI.deleteDoctor,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'] });
            message.success('Doctor deleted successfully');
        },
        onError: () => {
            message.error('Failed to delete doctor');
        },
    });

    const columns = [
        {
            title: 'Doctor Name',
            dataIndex: 'name',
            key: 'name',
            width: 200,
            sorter: (a: Doctor, b: Doctor) => a.name.localeCompare(b.name),
        },
        {
            title: 'Qualification',
            dataIndex: 'qualifications',
            key: 'qualifications',
            width: 150,
        },
        {
            title: 'Specialty',
            dataIndex: 'specialization',
            key: 'specialization',
            width: 150,
        },
        {
            title: 'License Number',
            dataIndex: 'registrationNumber',
            key: 'registrationNumber',
            width: 150,
        },
        {
            title: 'Phone',
            dataIndex: 'phoneNumber',
            key: 'phoneNumber',
            width: 140,
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            width: 200,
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
            render: (_: any, record: Doctor) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined style={{ fontSize: 16, color: '#3b82f6' }} />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '4px 8px' }}
                    />
                    <Popconfirm
                        title="Delete Doctor"
                        description="Are you sure you want to delete this doctor?"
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

    const handleEdit = (doctor: Doctor) => {
        setEditingDoctor(doctor);
        form.setFieldsValue(doctor);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingDoctor(null);
        form.resetFields();
    };

    const handleSubmit = (values: any) => {
        if (editingDoctor) {
            updateMutation.mutate({ id: editingDoctor.id, data: values });
        } else {
            createMutation.mutate(values);
        }
    };

    // Filter doctors based on search text
    const filteredDoctors = Array.isArray(doctors)
        ? doctors.filter(
            (doctor) =>
                doctor.name?.toLowerCase().includes(searchText.toLowerCase()) ||
                doctor.qualifications?.toLowerCase().includes(searchText.toLowerCase()) ||
                doctor.specialization?.toLowerCase().includes(searchText.toLowerCase()) ||
                doctor.phoneNumber?.toLowerCase().includes(searchText.toLowerCase()) ||
                doctor.email?.toLowerCase().includes(searchText.toLowerCase())
        )
        : [];

    return (
        <div className="doctors-page">
            <Card className="doctors-card">
                <div className="doctors-header">
                    <Title level={2}>Doctors</Title>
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
                            Add Doctor
                        </Button>
                    </div>
                </div>

                <Table
                    columns={columns}
                    dataSource={filteredDoctors}
                    loading={isLoading}
                    rowKey="id"
                    scroll={{ x: 1400 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} doctors`,
                    }}
                    className="doctors-table"
                />
            </Card>

            <Modal
                title={editingDoctor ? 'Edit Doctor' : 'Add Doctor'}
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={700}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ isActive: true }}
                >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <Form.Item name="name" label="Doctor Name" rules={[{ required: true }]}>
                            <Input placeholder="Enter doctor name" />
                        </Form.Item>

                        <Form.Item name="qualifications" label="Qualification">
                            <Input placeholder="e.g., MBBS, MD" />
                        </Form.Item>

                        <Form.Item name="specialization" label="Specialty">
                            <Input placeholder="e.g., Cardiology" />
                        </Form.Item>

                        <Form.Item name="registrationNumber" label="License Number">
                            <Input placeholder="Medical license number" />
                        </Form.Item>

                        <Form.Item name="phoneNumber" label="Phone">
                            <Input placeholder="Phone number" />
                        </Form.Item>

                        <Form.Item name="email" label="Email">
                            <Input type="email" placeholder="email@example.com" />
                        </Form.Item>
                    </div>

                    <Form.Item name="clinicName" label="Clinic Name">
                        <Input placeholder="Clinic or hospital name" />
                    </Form.Item>

                    <Form.Item name="address" label="Address">
                        <Input.TextArea rows={3} placeholder="Clinic address" />
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                                {editingDoctor ? 'Update' : 'Create'}
                            </Button>
                            <Button onClick={handleCancel}>Cancel</Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

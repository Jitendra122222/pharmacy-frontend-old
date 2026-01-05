import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, App } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import './Login.css';

const { Title } = Typography;

export const Login = () => {
    const navigate = useNavigate();
    const { message } = App.useApp(); // Use the App context hook
    const { login, isLoading, error } = useAuthStore();
    const [form] = Form.useForm();

    const onFinish = async (values: { username: string; password: string }) => {
        try {
            await login(values);
            message.success('Login successful!');
            navigate('/dashboard');
        } catch (err) {
            message.error(error || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="login-container">
            <Card className="login-card" bordered={false}>
                <div className="login-header">
                    <Title level={2}>Pharmacy Management System</Title>
                    <p>Sign in to your account</p>
                </div>

                <Form
                    form={form}
                    name="login"
                    onFinish={onFinish}
                    size="large"
                    autoComplete="off"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: 'Please input your username!' }]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Username"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: 'Please input your password!' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Password"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isLoading}
                            block
                        >
                            Sign In
                        </Button>
                    </Form.Item>
                </Form>

                <div className="login-footer">
                    <p>Default credentials: admin / admin123</p>
                </div>
            </Card>
        </div>
    );
};

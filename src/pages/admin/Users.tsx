import { Card } from 'antd';
import './Users.css';

export const Users = () => {
    return (
        <div className="users-container">
            <Card>
                <h1>User Management</h1>
                <p>Manage users, roles, and permissions</p>
            </Card>
        </div>
    );
};

import { Card } from 'antd';
import './Notifications.css';

export const Notifications = () => {
    return (
        <div className="notifications-container">
            <Card>
                <h1>Notifications Center</h1>
                <p>View and manage email, SMS, and in-app notifications</p>
            </Card>
        </div>
    );
};

import { useState } from 'react';
import { Card, Form, Input, Button, App, Tabs } from 'antd';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/auth';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { message } = App.useApp();

  const onLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const { data } = await authApi.login(values.username, values.password);
      setAuth(data.token, data.username, data.role);
      navigate('/platform/applications');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      message.error(error.response?.data?.message || 'Неверный логин или пароль');
    } finally { setLoading(false); }
  };

  const onRegister = async (values: { username: string; password: string; fullName: string }) => {
    setLoading(true);
    try {
      const { data } = await authApi.register(values.username, values.password, values.fullName);
      setAuth(data.token, data.username, data.role);
      navigate('/platform/applications');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      message.error(error.response?.data?.message || 'Ошибка регистрации');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <Card className="login-card">
        <div className="login-brand">
          <h3>retker</h3>
          <span>платформа скоринга субсидий</span>
        </div>
        <Tabs centered items={[
          { key: 'login', label: 'Вход', children: (
            <Form onFinish={onLogin} layout="vertical" size="large" style={{ textAlign: 'left' }}>
              <Form.Item name="username" rules={[{ required: true, message: 'Введите логин' }]}><Input placeholder="Логин" /></Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: 'Введите пароль' }]}><Input.Password placeholder="Пароль" /></Form.Item>
              <Form.Item style={{ marginBottom: 0 }}><Button type="primary" htmlType="submit" block loading={loading} size="large">Войти &rarr;</Button></Form.Item>
            </Form>
          )},
          { key: 'register', label: 'Регистрация', children: (
            <Form onFinish={onRegister} layout="vertical" size="large" style={{ textAlign: 'left' }}>
              <Form.Item name="username" rules={[{ required: true, message: 'Введите логин' }]}><Input placeholder="Логин" /></Form.Item>
              <Form.Item name="fullName" rules={[{ required: true, message: 'Введите ФИО' }]}><Input placeholder="ФИО" /></Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: 'Введите пароль' }, { min: 4, message: 'Минимум 4 символа' }]}><Input.Password placeholder="Пароль" /></Form.Item>
              <Form.Item style={{ marginBottom: 0 }}><Button type="primary" htmlType="submit" block loading={loading} size="large">Создать аккаунт &rarr;</Button></Form.Item>
            </Form>
          )},
        ]} />

      </Card>
      <div className="login-footer">retker v0.1.0</div>
    </div>
  );
}

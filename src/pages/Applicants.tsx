import { useState } from 'react';
import { Card, Table, Button, Typography, Modal, Form, Input, InputNumber, Select, App, Popconfirm, Row, Col, Skeleton } from 'antd';
import { PlusOutlined, DeleteOutlined, TeamOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicantsApi } from '../api/applicants';
import type { Applicant } from '../types';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';

const { Title } = Typography;

export default function ApplicantsPage() {
  const { message } = App.useApp();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ['applicants', page, size], queryFn: () => applicantsApi.list({ page, size }).then((r) => r.data) });
  const { data: regions } = useQuery({ queryKey: ['regions'], queryFn: () => applicantsApi.getRegions().then((r) => r.data) });

  const createMut = useMutation({ mutationFn: applicantsApi.create, onSuccess: () => { message.success('Добавлен'); setModalOpen(false); form.resetFields(); qc.invalidateQueries({ queryKey: ['applicants'] }); }, onError: () => message.error('Ошибка') });
  const deleteMut = useMutation({ mutationFn: applicantsApi.delete, onSuccess: () => { message.success('Удалён'); qc.invalidateQueries({ queryKey: ['applicants'] }); } });

  const isEmpty = !isLoading && (!data?.content || data.content.length === 0);

  const columns: ColumnsType<Applicant> = [
    { title: 'ID', dataIndex: 'id', width: 60, render: (v: number) => <span className="mono" style={{ color: 'var(--text-muted)' }}>{String(v).padStart(2, '0')}</span> },
    { title: 'Название', dataIndex: 'businessName', ellipsis: true, render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'ИИН/БИН', dataIndex: 'iin', width: 140, render: (v: string) => <span className="mono" style={{ fontSize: 13 }}>{v}</span> },
    { title: 'Регион', dataIndex: 'region', width: 130 },
    { title: 'Тип', dataIndex: 'farmType', width: 100, render: (v: string) => <span style={{ color: 'var(--text-secondary)' }}>{v}</span> },
    { title: 'Площадь', dataIndex: 'landAreaHectares', width: 100, align: 'right', render: (v: number) => <span className="mono">{v?.toLocaleString('ru-RU')}</span> },
    { title: 'Выручка', dataIndex: 'annualRevenue', width: 130, align: 'right', render: (v: number) => <span className="mono">{v?.toLocaleString('ru-RU')}</span> },
    { title: '', key: 'a', width: 40, render: (_: unknown, r: Applicant) => (
      <Popconfirm title="Удалить?" onConfirm={(e) => { e?.stopPropagation(); deleteMut.mutate(r.id); }}>
        <Button type="text" size="small" icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} style={{ color: 'var(--text-muted)' }} />
      </Popconfirm>
    )},
  ];

  if (isLoading) {
    return (
      <div>
        <div className="page-header"><Title level={4}>Заявители</Title></div>
        <div className="page-loading"><Card><Skeleton active paragraph={{ rows: 8 }} /></Card></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4}>Заявители</Title>
          <div className="page-subtitle">Реестр сельхозпроизводителей</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>Добавить</Button>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        {isEmpty ? (
          <div className="empty-state">
            <div className="empty-state-icon"><TeamOutlined /></div>
            <div className="empty-state-title">Нет заявителей</div>
            <div className="empty-state-text">Добавьте первого сельхозпроизводителя в систему</div>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>Добавить заявителя</Button>
          </div>
        ) : (
          <Table<Applicant>
            columns={columns} dataSource={data?.content} rowKey="id" size="middle"
            pagination={{ current: page + 1, pageSize: size, total: data?.totalElements, showSizeChanger: true, showTotal: (t) => `${t} заявителей`, style: { padding: '12px 16px', margin: 0 } }}
            onChange={(p: TablePaginationConfig) => { setPage((p.current || 1) - 1); setSize(p.pageSize || 20); }}
            scroll={{ x: 900 }}
          />
        )}
      </Card>

      <Modal title="Новый заявитель" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} confirmLoading={createMut.isPending} width={560}>
        <Form form={form} layout="vertical" onFinish={(v) => createMut.mutate(v)} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="businessName" label="Название" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="iin" label="ИИН/БИН" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="region" label="Регион" rules={[{ required: true }]}><Select showSearch options={regions?.map((r) => ({ label: r, value: r }))} allowClear /></Form.Item></Col>
            <Col span={12}><Form.Item name="farmType" label="Тип" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="landAreaHectares" label="Площадь (га)"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item></Col>
            <Col span={8}><Form.Item name="yearsInOperation" label="Стаж (лет)"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item></Col>
            <Col span={8}><Form.Item name="employeeCount" label="Сотрудников"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item></Col>
          </Row>
          <Form.Item name="annualRevenue" label="Годовая выручка (тг)"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

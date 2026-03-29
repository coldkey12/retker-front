import { useState } from 'react';
import { Table, Card, Select, Button, Row, Col, Typography, Modal, Form, Input, InputNumber, App, Skeleton } from 'antd';
import { PlusOutlined, ReloadOutlined, FileTextOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import { scoringApi } from '../api/scoring';
import { StatusTag } from '../components/StatusTag';
import { ScoreInline } from '../components/ScoreBadge';
import type { Application, ApplicationStatus } from '../types';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title } = Typography;
const STATUSES: ApplicationStatus[] = ['PENDING', 'SCORED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'];

export default function ApplicationsPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['applications', page, size],
    queryFn: () => applicationsApi.list({ page, size }).then((r) => r.data),
  });

  const { data: byStatus } = useQuery({
    queryKey: ['applications-status', statusFilter],
    queryFn: () => applicationsApi.getByStatus(statusFilter!).then((r) => r.data),
    enabled: !!statusFilter,
  });

  const createMut = useMutation({
    mutationFn: applicationsApi.create,
    onSuccess: () => { message.success('Заявка создана'); setModalOpen(false); form.resetFields(); qc.invalidateQueries({ queryKey: ['applications'] }); },
    onError: () => message.error('Ошибка'),
  });

  const scoreMut = useMutation({
    mutationFn: (id: number) => scoringApi.scoreOne(id).then((r) => r.data),
    onSuccess: (r) => { message.success(`Скор: ${r.totalScore?.toFixed(1)}`); qc.invalidateQueries({ queryKey: ['applications'] }); },
    onError: () => message.error('Ошибка скоринга'),
  });

  const display = statusFilter ? byStatus : data?.content;
  const isEmpty = !isLoading && (!display || display.length === 0);

  const columns: ColumnsType<Application> = [
    { title: 'ID', dataIndex: 'id', width: 60, render: (v: number) => <span className="mono" style={{ color: 'var(--text-muted)' }}>{String(v).padStart(2, '0')}</span> },
    { title: 'Программа', dataIndex: 'programName', ellipsis: true, render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'Сумма', dataIndex: 'requestedAmount', width: 130, align: 'right', render: (v: number) => <span className="mono">{v?.toLocaleString('ru-RU')}</span> },
    { title: 'Цель', dataIndex: 'purpose', width: 180, ellipsis: true, render: (v: string) => <span style={{ color: 'var(--text-secondary)' }}>{v}</span> },
    { title: 'Статус', dataIndex: 'status', width: 150, render: (s: ApplicationStatus) => <StatusTag status={s} /> },
    { title: 'Скор', dataIndex: 'score', width: 70, align: 'center', render: (s: number | null) => s != null ? <ScoreInline score={s} /> : <span style={{ color: 'var(--text-muted)' }}>&mdash;</span> },
    { title: 'Дата', dataIndex: 'createdAt', width: 100, render: (v: string) => <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{v ? dayjs(v).format('DD.MM.YY') : '\u2014'}</span> },
    { title: '', key: 'a', width: 40, render: (_: unknown, r: Application) => (
      <Button type="text" size="small" onClick={(e) => { e.stopPropagation(); scoreMut.mutate(r.id); }} style={{ color: 'var(--text-secondary)', fontSize: 13 }}>&rarr;</Button>
    )},
  ];

  if (isLoading) {
    return (
      <div>
        <div className="page-header"><Title level={4}>Заявки</Title></div>
        <div className="page-loading">
          <Skeleton active paragraph={{ rows: 0 }} />
          <Card><Skeleton active paragraph={{ rows: 8 }} /></Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4}>Заявки</Title>
          <div className="page-subtitle">Управление заявками на субсидии и скоринг</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Select placeholder="Статус" allowClear style={{ width: 180 }} options={STATUSES.map((s) => ({ label: s, value: s }))} onChange={setStatusFilter} value={statusFilter} />
          <Button onClick={() => refetch()} icon={<ReloadOutlined />}>Обновить</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>Новая заявка</Button>
        </div>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        {isEmpty ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FileTextOutlined /></div>
            <div className="empty-state-title">Нет заявок</div>
            <div className="empty-state-text">Создайте первую заявку на субсидию или измените фильтры</div>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>Создать заявку</Button>
          </div>
        ) : (
          <Table<Application>
            columns={columns} dataSource={display} rowKey="id" size="middle"
            pagination={statusFilter ? false : { current: page + 1, pageSize: size, total: data?.totalElements, showSizeChanger: true, showTotal: (t) => `${t} заявок`, style: { padding: '12px 16px', margin: 0 } }}
            onChange={(p: TablePaginationConfig) => { setPage((p.current || 1) - 1); setSize(p.pageSize || 20); }}
            onRow={(r) => ({ onClick: () => navigate(`/platform/applications/${r.id}`), style: { cursor: 'pointer' } })}
            scroll={{ x: 800 }}
          />
        )}
      </Card>

      <Modal title="Новая заявка" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} confirmLoading={createMut.isPending}>
        <Form form={form} layout="vertical" onFinish={(v) => createMut.mutate(v)} style={{ marginTop: 16 }}>
          <Form.Item name="applicantId" label="ID заявителя" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} min={1} /></Form.Item>
          <Form.Item name="programName" label="Программа" rules={[{ required: true }]}><Input /></Form.Item>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="requestedAmount" label="Сумма (тг)" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item></Col>
            <Col span={12}><Form.Item name="purpose" label="Цель" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Form.Item name="plannedUsage" label="Планируемое использование" rules={[{ required: true }]}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, Row, Col, Typography, Button, App, Skeleton, Select, Popconfirm } from 'antd';
import { ArrowLeftOutlined, FileSearchOutlined } from '@ant-design/icons';
import { applicationsApi } from '../api/applications';
import { applicantsApi } from '../api/applicants';
import { scoringApi } from '../api/scoring';
import { StatusTag } from '../components/StatusTag';
import type { ScoringResult } from '../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const TRANSITIONS = ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'];

function getScoreColor(s: number) { return s >= 70 ? '#2D6A4F' : s >= 40 ? '#B08D57' : '#A44A3F'; }
function getRecClass(r: string) { return r?.includes('HIGHLY') ? 'rec-highly' : r?.includes('NOT') ? 'rec-not' : 'rec-recommended'; }

export default function ApplicationDetailPage() {
  const { message } = App.useApp();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const numId = Number(id);

  const { data: app, isLoading } = useQuery({ queryKey: ['application', numId], queryFn: () => applicationsApi.get(numId).then((r) => r.data), enabled: !isNaN(numId) });
  const { data: applicant } = useQuery({ queryKey: ['applicant', app?.applicantId], queryFn: () => applicantsApi.get(app!.applicantId).then((r) => r.data), enabled: !!app?.applicantId });

  const scoreMut = useMutation({
    mutationFn: () => scoringApi.scoreOne(numId).then((r) => r.data),
    onSuccess: (r: ScoringResult) => { message.success(`Скор: ${r.totalScore?.toFixed(1)}`); qc.invalidateQueries({ queryKey: ['application', numId] }); qc.setQueryData(['scoring-result', numId], r); },
    onError: () => message.error('Ошибка скоринга'),
  });

  const statusMut = useMutation({
    mutationFn: (s: string) => applicationsApi.updateStatus(numId, s),
    onSuccess: () => { message.success('Статус обновлён'); qc.invalidateQueries({ queryKey: ['application', numId] }); },
    onError: () => message.error('Ошибка'),
  });

  const scoringResult = qc.getQueryData<ScoringResult>(['scoring-result', numId]) ?? (scoreMut.data as ScoringResult | undefined);

  if (isLoading) return (
    <div>
      <div className="page-header"><Skeleton.Input active size="small" style={{ width: 200 }} /></div>
      <Row gutter={[24, 24]}><Col xs={24} lg={15}><Card><Skeleton active paragraph={{ rows: 6 }} /></Card></Col><Col xs={24} lg={9}><Card><Skeleton active paragraph={{ rows: 4 }} /></Card></Col></Row>
    </div>
  );

  if (!app) return (
    <Card><div className="empty-state"><div className="empty-state-icon"><FileSearchOutlined /></div><div className="empty-state-title">Заявка не найдена</div><div className="empty-state-text">Возможно, она была удалена</div><Button type="primary" onClick={() => navigate('/platform/applications')}>Назад к заявкам &rarr;</Button></div></Card>
  );

  const sr = scoringResult;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ color: 'var(--text-secondary)' }} />
          <div>
            <Title level={4} style={{ margin: 0 }}>Заявка #{String(app.id).padStart(2, '0')}</Title>
            <div className="page-subtitle">{app.programName}</div>
          </div>
          <StatusTag status={app.status} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="primary" loading={scoreMut.isPending} onClick={() => scoreMut.mutate()}>Оценить &rarr;</Button>
          <Popconfirm title={<div style={{ minWidth: 180 }}><div className="section-label" style={{ marginBottom: 8 }}>Новый статус</div><Select style={{ width: '100%' }} placeholder="Выберите" options={TRANSITIONS.filter((s) => s !== app.status).map((s) => ({ label: s, value: s }))} onChange={(v) => statusMut.mutate(v)} /></div>} okButtonProps={{ style: { display: 'none' } }} cancelText="Закрыть">
            <Button>Статус</Button>
          </Popconfirm>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* Left: details */}
        <Col xs={24} lg={sr ? 14 : 24}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>Заявка</div>
            <div className="detail-field"><span className="detail-label">Программа</span><span className="detail-value" style={{ fontWeight: 500 }}>{app.programName}</span></div>
            <div className="detail-field"><span className="detail-label">Сумма</span><span className="detail-value mono" style={{ fontWeight: 600 }}>{app.requestedAmount?.toLocaleString('ru-RU')} тг</span></div>
            <div className="detail-field"><span className="detail-label">Цель</span><span className="detail-value">{app.purpose}</span></div>
            <div className="detail-field"><span className="detail-label">Использование</span><span className="detail-value">{app.plannedUsage}</span></div>
            <div className="detail-field"><span className="detail-label">Статус</span><span className="detail-value"><StatusTag status={app.status} /></span></div>
            {app.createdAt && <div className="detail-field"><span className="detail-label">Дата</span><span className="detail-value" style={{ color: 'var(--text-muted)' }}>{dayjs(app.createdAt).format('DD.MM.YYYY HH:mm')}</span></div>}
          </Card>

          {applicant && (
            <Card style={{ marginTop: 16 }}>
              <div className="section-label" style={{ marginBottom: 16 }}>Заявитель</div>
              <div className="detail-field"><span className="detail-label">Название</span><span className="detail-value" style={{ fontWeight: 500 }}>{applicant.businessName}</span></div>
              <div className="detail-field"><span className="detail-label">ИИН/БИН</span><span className="detail-value mono">{applicant.iin}</span></div>
              <div className="detail-field"><span className="detail-label">Регион</span><span className="detail-value">{applicant.region}{applicant.district ? `, ${applicant.district}` : ''}</span></div>
              <div className="detail-field"><span className="detail-label">Тип</span><span className="detail-value">{applicant.farmType}</span></div>
              <div className="detail-field"><span className="detail-label">Площадь</span><span className="detail-value mono">{applicant.landAreaHectares?.toLocaleString('ru-RU')} га</span></div>
              <div className="detail-field"><span className="detail-label">Выручка</span><span className="detail-value mono">{applicant.annualRevenue?.toLocaleString('ru-RU')} тг</span></div>
              <div className="detail-field"><span className="detail-label">Стаж</span><span className="detail-value">{applicant.yearsInOperation} лет</span></div>
            </Card>
          )}
        </Col>

        {/* Right: score */}
        {sr && (
          <Col xs={24} lg={10}>
            <Card>
              <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
                <div className="big-score" style={{ color: getScoreColor(sr.totalScore) }}>{sr.totalScore.toFixed(1)}</div>
                <div className="big-score-label">из 100</div>
                <div className="score-bar-track">
                  <div className="score-bar-fill" style={{ width: `${sr.totalScore}%`, background: getScoreColor(sr.totalScore) }} />
                </div>
                <div className={`rec-badge ${getRecClass(sr.recommendation)}`}>{sr.recommendation?.replace(/_/g, ' ')}</div>
              </div>
              {sr.summary && <Text style={{ display: 'block', marginTop: 16, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{sr.summary}</Text>}
              <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                {sr.modelVersion} &middot; {dayjs(sr.scoredAt).format('DD.MM.YY HH:mm')}
              </div>
            </Card>
          </Col>
        )}
      </Row>

      {/* Breakdowns */}
      {sr?.breakdowns && sr.breakdowns.length > 0 && (
        <Card style={{ marginTop: 24 }}>
          <div className="section-label" style={{ marginBottom: 16 }}>Разбивка по критериям</div>
          {sr.breakdowns.map((b, i) => (
            <div key={i} className="breakdown-row">
              <div className="breakdown-name">{b.criterionName.replace(/_/g, ' ')}</div>
              <div className="breakdown-bar-track">
                <div className="breakdown-bar-fill" style={{ width: `${b.normalizedScore}%`, background: getScoreColor(b.normalizedScore) }} />
              </div>
              <div className="breakdown-score">{b.normalizedScore.toFixed(0)}</div>
              <div className="breakdown-weight">{(b.weight * 100).toFixed(0)}%</div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

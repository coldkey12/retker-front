import { useState } from 'react';
import { Card, Button, Row, Col, Typography, App, InputNumber, Table, Tabs, Select, Input, Skeleton } from 'antd';
import { ThunderboltOutlined, OrderedListOutlined, FilterOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { scoringApi } from '../api/scoring';
import type { RankingParams } from '../api/scoring';
import type { ScoringResult, ShortlistEntry, ShortlistResponse } from '../types';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

function scoreColor(s: number) { return s >= 70 ? '#2D6A4F' : s >= 40 ? '#B08D57' : '#A44A3F'; }
function recClass(r: string) { return r?.includes('HIGHLY') ? 'rec-highly' : r?.includes('NOT') ? 'rec-not' : 'rec-recommended'; }

const FARM_TYPES = ['CROP', 'LIVESTOCK', 'MIXED'];
const RECS = ['HIGHLY_RECOMMENDED', 'RECOMMENDED', 'NEUTRAL', 'NOT_RECOMMENDED'];
const SORT_OPTIONS = [
  { value: 'totalScore', label: 'Скор' },
  { value: 'revenue', label: 'Доход' },
  { value: 'landArea', label: 'Площадь' },
  { value: 'years', label: 'Стаж' },
  { value: 'requestedAmount', label: 'Сумма заявки' },
  { value: 'businessName', label: 'Название' },
];

export default function ScoringPage() {
  const { message } = App.useApp();

  const [singleId, setSingleId] = useState<number | null>(null);
  const [singleResult, setSingleResult] = useState<ScoringResult | null>(null);

  const [batchResults, setBatchResults] = useState<ScoringResult[]>([]);
  const [shortlist, setShortlist] = useState<ShortlistResponse | null>(null);
  const [limit, setLimit] = useState(10);
  const [minScoreShort, setMinScoreShort] = useState(50);

  const [rankingFilters, setRankingFilters] = useState<RankingParams>({ sortBy: 'totalScore', sortDirection: 'desc' });
  const [rankingEnabled, setRankingEnabled] = useState(false);

  const singleMut = useMutation({
    mutationFn: (id: number) => scoringApi.scoreOne(id).then((r) => r.data),
    onSuccess: (d) => { setSingleResult(d); message.success(`Скор: ${d.totalScore?.toFixed(1)}`); },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(e.response?.data?.message || 'Ошибка скоринга');
    },
  });

  const batchMut = useMutation({
    mutationFn: () => scoringApi.scoreBatch().then((r) => r.data),
    onSuccess: (d) => { const r = Array.isArray(d) ? d : [d]; setBatchResults(r); message.success(`Оценено: ${r.length}`); },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(e.response?.data?.message || 'Ошибка массового скоринга');
    },
  });

  const shortMut = useMutation({
    mutationFn: () => scoringApi.shortlist({ limit, minScore: minScoreShort }).then((r) => r.data),
    onSuccess: (d) => { setShortlist(d); message.success('Шортлист сформирован'); },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(e.response?.data?.message || 'Ошибка формирования шортлиста');
    },
  });

  const { data: rankingData, isLoading: rankingLoading } = useQuery({
    queryKey: ['ranking', rankingFilters],
    queryFn: () => scoringApi.ranking(rankingFilters).then((r) => r.data),
    enabled: rankingEnabled,
  });

  const rankingItems = Array.isArray(rankingData) ? rankingData : [];

  const updateFilter = (key: keyof RankingParams, val: unknown) => {
    setRankingFilters((p) => ({ ...p, [key]: val || undefined }));
  };

  const batchCols: ColumnsType<ScoringResult> = [
    { title: '#', key: 'i', width: 50, render: (_: unknown, __: unknown, i: number) => <span className="mono" style={{ color: 'var(--text-muted)' }}>{String(i + 1).padStart(2, '0')}</span> },
    { title: 'Заявка', dataIndex: 'applicationId', width: 80, render: (v: number) => <span className="mono">{v}</span> },
    { title: 'Скор', dataIndex: 'totalScore', width: 80, align: 'center', sorter: (a, b) => (a.totalScore ?? 0) - (b.totalScore ?? 0), defaultSortOrder: 'descend',
      render: (v: number) => <span className="mono" style={{ fontWeight: 600, color: scoreColor(v) }}>{v?.toFixed(1)}</span> },
    { title: 'Рекомендация', dataIndex: 'recommendation', width: 200, render: (r: string) => r ? <span className={`rec-badge ${recClass(r)}`}>{r.replace(/_/g, ' ')}</span> : null },
  ];

  const shortCols: ColumnsType<ShortlistEntry> = [
    { title: '#', dataIndex: 'rank', width: 60, render: (v: number) => <div className={`rank-num ${v <= 3 ? 'top-3' : ''}`}>{v}</div> },
    { title: 'Хозяйство', dataIndex: 'businessName', ellipsis: true, render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { title: 'Регион', dataIndex: 'region', width: 140 },
    { title: 'Тип', dataIndex: 'farmType', width: 80 },
    { title: 'Сумма', dataIndex: 'requestedAmount', width: 130, align: 'right', render: (v: number) => <span className="mono">{v?.toLocaleString('ru-RU')}</span> },
    { title: 'Скор', dataIndex: 'totalScore', width: 80, align: 'center', render: (v: number) => <span className="mono" style={{ fontWeight: 600, color: scoreColor(v) }}>{v?.toFixed(1)}</span> },
    { title: 'Рекомендация', dataIndex: 'recommendation', width: 200, render: (r: string) => <span className={`rec-badge ${recClass(r)}`}>{r?.replace(/_/g, ' ')}</span> },
  ];

  const rankingCols: ColumnsType<Record<string, unknown>> = [
    { title: '#', key: 'i', width: 50, render: (_: unknown, __: unknown, i: number) => <div className={`rank-num ${i < 3 ? 'top-3' : ''}`}>{i + 1}</div> },
    { title: 'Хозяйство', dataIndex: 'businessName', ellipsis: true, render: (v: unknown) => <span style={{ fontWeight: 500 }}>{String(v ?? '')}</span> },
    { title: 'Регион', dataIndex: 'region', width: 130 },
    { title: 'Тип', dataIndex: 'farmType', width: 90 },
    { title: 'Площадь', dataIndex: 'landAreaHectares', width: 100, align: 'right', render: (v: unknown) => <span className="mono">{Number(v) ? Number(v).toLocaleString('ru-RU') : '\u2014'}</span> },
    { title: 'Стаж', dataIndex: 'yearsInOperation', width: 70, align: 'center', render: (v: unknown) => <span>{Number(v) || '\u2014'}</span> },
    { title: 'Сумма', dataIndex: 'requestedAmount', width: 130, align: 'right', render: (v: unknown) => <span className="mono">{Number(v) ? Number(v).toLocaleString('ru-RU') : '\u2014'}</span> },
    { title: 'Скор', dataIndex: 'totalScore', width: 80, align: 'center', render: (v: unknown) => { const n = Number(v); return <span className="mono" style={{ fontWeight: 600, color: scoreColor(n) }}>{n ? n.toFixed(1) : '\u2014'}</span>; } },
    { title: 'Рекомендация', dataIndex: 'recommendation', width: 200, render: (v: unknown) => v ? <span className={`rec-badge ${recClass(String(v))}`}>{String(v).replace(/_/g, ' ')}</span> : null },
  ];

  return (
    <div>
      <div className="page-header"><div><Title level={4}>Скоринг</Title><div className="page-subtitle">AI-оценка заявок и ранжирование</div></div></div>

      <Tabs className="scoring-tabs" items={[
        { key: 'single', label: 'Оценка заявки', children: (
          <Row gutter={[24, 24]}>
            <Col xs={24} md={10}>
              <Card>
                <div className="section-label">Скоринг одной заявки</div>
                <Text style={{ color: 'var(--text-secondary)', fontSize: 14, display: 'block', margin: '8px 0 20px' }}>Введите ID заявки для оценки</Text>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>ID заявки</div>
                  <InputNumber style={{ width: '100%' }} value={singleId} onChange={(v) => setSingleId(v)} min={1} placeholder="1" />
                </div>
                <Button type="primary" loading={singleMut.isPending} onClick={() => singleId && singleMut.mutate(singleId)} block size="large" disabled={!singleId}>Оценить &rarr;</Button>
              </Card>
            </Col>
            <Col xs={24} md={14}>
              {singleMut.isPending && <Card><Skeleton active paragraph={{ rows: 6 }} /></Card>}
              {singleResult && !singleMut.isPending && (
                <Card>
                  <div style={{ textAlign: 'center', padding: '16px 0' }}>
                    <div className="big-score" style={{ color: scoreColor(singleResult.totalScore) }}>{singleResult.totalScore.toFixed(1)}</div>
                    <div className="big-score-label">из 100</div>
                    <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${singleResult.totalScore}%`, background: scoreColor(singleResult.totalScore) }} /></div>
                    <div className={`rec-badge ${recClass(singleResult.recommendation)}`}>{singleResult.recommendation?.replace(/_/g, ' ')}</div>
                  </div>
                  {singleResult.summary && <Text style={{ display: 'block', marginTop: 16, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{singleResult.summary}</Text>}
                  {singleResult.breakdowns?.length > 0 && (
                    <div style={{ marginTop: 24 }}>
                      <div className="section-label" style={{ marginBottom: 12 }}>Разбивка</div>
                      {singleResult.breakdowns.map((b, i) => (
                        <div key={i} className="breakdown-row">
                          <div className="breakdown-name">{b.criterionName.replace(/_/g, ' ')}</div>
                          <div className="breakdown-bar-track"><div className="breakdown-bar-fill" style={{ width: `${b.normalizedScore}%`, background: scoreColor(b.normalizedScore) }} /></div>
                          <div className="breakdown-score">{b.normalizedScore.toFixed(0)}</div>
                          <div className="breakdown-weight">{(b.weight * 100).toFixed(0)}%</div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: 16, fontSize: 11, color: 'var(--text-muted)' }}>{singleResult.modelVersion}</div>
                </Card>
              )}
              {!singleResult && !singleMut.isPending && (
                <Card><div className="empty-state"><div className="empty-state-icon"><ThunderboltOutlined /></div><div className="empty-state-title">Введите ID заявки</div><div className="empty-state-text">Результат с разбивкой по критериям появится здесь</div></div></Card>
              )}
            </Col>
          </Row>
        )},

        { key: 'ranking', label: 'Ранжирование', children: (
          <div>
            <Card style={{ marginBottom: 24 }}>
              <div className="section-label" style={{ marginBottom: 16 }}><FilterOutlined style={{ marginRight: 6 }} />Фильтры</div>
              <Row gutter={[12, 12]}>
                <Col xs={12} md={4}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Регион</div><Input placeholder="Almaty" value={rankingFilters.region ?? ''} onChange={(e) => updateFilter('region', e.target.value)} allowClear /></Col>
                <Col xs={12} md={4}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Тип</div><Select placeholder="Все" allowClear style={{ width: '100%' }} options={FARM_TYPES.map((t) => ({ label: t, value: t }))} value={rankingFilters.farmType} onChange={(v) => updateFilter('farmType', v)} /></Col>
                <Col xs={12} md={4}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Рекомендация</div><Select placeholder="Все" allowClear style={{ width: '100%' }} options={RECS.map((r) => ({ label: r.replace(/_/g, ' '), value: r }))} value={rankingFilters.recommendation} onChange={(v) => updateFilter('recommendation', v)} /></Col>
                <Col xs={12} md={4}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Мин. скор</div><InputNumber style={{ width: '100%' }} value={rankingFilters.minScore} onChange={(v) => updateFilter('minScore', v)} min={0} max={100} /></Col>
                <Col xs={12} md={4}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Сортировка</div><Select style={{ width: '100%' }} options={SORT_OPTIONS} value={rankingFilters.sortBy} onChange={(v) => updateFilter('sortBy', v)} /></Col>
                <Col xs={12} md={4}><div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>&nbsp;</div><Button type="primary" block onClick={() => setRankingEnabled(true)} loading={rankingLoading}>Показать &rarr;</Button></Col>
              </Row>
            </Card>

            {rankingEnabled && rankingItems.length > 0 && (
              <Card styles={{ body: { padding: 0 } }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="section-label" style={{ margin: 0 }}>Ранжированный список &mdash; {rankingItems.length} записей</div>
                </div>
                <Table columns={rankingCols} dataSource={rankingItems} rowKey={(r) => String(r.applicationId ?? r.id ?? Math.random())} pagination={{ pageSize: 20, showSizeChanger: true, showTotal: (t) => `${t} записей`, style: { padding: '12px 16px', margin: 0 } }} size="middle" scroll={{ x: 1100 }} />
              </Card>
            )}

            {rankingEnabled && rankingItems.length === 0 && !rankingLoading && (
              <Card><div className="empty-state"><div className="empty-state-icon"><OrderedListOutlined /></div><div className="empty-state-title">Нет результатов</div><div className="empty-state-text">Попробуйте изменить фильтры или сначала запустите массовый скоринг</div></div></Card>
            )}

            {!rankingEnabled && (
              <Card><div className="empty-state"><div className="empty-state-icon"><OrderedListOutlined /></div><div className="empty-state-title">Настройте фильтры</div><div className="empty-state-text">Выберите параметры и нажмите "Показать" для получения ранжированного списка</div></div></Card>
            )}
          </div>
        )},

        { key: 'batch', label: 'Массовый скоринг', children: (
          <div>
            <Row gutter={[24, 24]}>
              <Col xs={24} md={12}>
                <Card style={{ height: '100%' }}>
                  <div className="section-label">Скоринг всех pending</div>
                  <Text style={{ color: 'var(--text-secondary)', fontSize: 14, display: 'block', margin: '8px 0 20px' }}>Оценить все заявки со статусом PENDING</Text>
                  <Button type="primary" loading={batchMut.isPending} onClick={() => batchMut.mutate()} block size="large">Запустить &rarr;</Button>
                  {batchResults.length > 0 && <div style={{ textAlign: 'center', marginTop: 20 }}><div className="stat-label">оценено</div><div className="stat-value">{batchResults.length}</div></div>}
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card style={{ height: '100%' }}>
                  <div className="section-label">Шортлист</div>
                  <Text style={{ color: 'var(--text-secondary)', fontSize: 14, display: 'block', margin: '8px 0 16px' }}>Топ заявок по скору</Text>
                  <Row gutter={12} style={{ marginBottom: 16 }}>
                    <Col span={12}><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Лимит</div><InputNumber style={{ width: '100%' }} value={limit} onChange={(v) => setLimit(v || 10)} min={1} max={100} /></Col>
                    <Col span={12}><div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Мин. скор</div><InputNumber style={{ width: '100%' }} value={minScoreShort} onChange={(v) => setMinScoreShort(v || 0)} min={0} max={100} /></Col>
                  </Row>
                  <Button type="primary" loading={shortMut.isPending} onClick={() => shortMut.mutate()} block size="large">Сформировать &rarr;</Button>
                </Card>
              </Col>
            </Row>

            {batchResults.length > 0 && (
              <Card style={{ marginTop: 24 }} styles={{ body: { padding: 0 } }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><div className="section-label" style={{ margin: 0 }}>Результаты</div></div>
                <Table<ScoringResult> columns={batchCols} dataSource={batchResults} rowKey="applicationId" pagination={{ pageSize: 20 }} size="middle" />
              </Card>
            )}

            {shortlist && (
              <Card style={{ marginTop: 24 }} styles={{ body: { padding: 0 } }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="section-label" style={{ margin: 0 }}>Шортлист &mdash; {shortlist.totalCandidates} кандидатов</div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>Мин: <strong className="mono">{shortlist.minScore?.toFixed(1)}</strong></span>
                    <span>Макс: <strong className="mono">{shortlist.maxScore?.toFixed(1)}</strong></span>
                    <span>Сред: <strong className="mono">{shortlist.averageScore?.toFixed(1)}</strong></span>
                  </div>
                </div>
                <Table<ShortlistEntry> columns={shortCols} dataSource={shortlist.entries} rowKey="applicationId" pagination={false} size="middle" />
              </Card>
            )}
          </div>
        )},
      ]} />
    </div>
  );
}

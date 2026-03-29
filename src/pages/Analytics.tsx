import { Card, Row, Col, Typography, Skeleton } from 'antd';
import { BarChartOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { analyticsApi } from '../api/analytics';

const { Title } = Typography;

const TT = { contentStyle: { background: '#F9F7F4', border: '1px solid #D9D5D0', borderRadius: 12, boxShadow: 'none', fontSize: 13 } };

const REC_COLORS: Record<string, string> = {
  HIGHLY_RECOMMENDED: '#2D6A4F',
  RECOMMENDED: '#B08D57',
  NEUTRAL: '#9C9590',
  NOT_RECOMMENDED: '#A44A3F',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#B08D57', SCORED: '#6B6560', UNDER_REVIEW: '#C9B8AD', APPROVED: '#2D6A4F', REJECTED: '#A44A3F',
};

function scoreColor(s: number) { return s >= 70 ? '#2D6A4F' : s >= 40 ? '#B08D57' : '#A44A3F'; }

function fmt(n: number) { return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}K` : String(n); }

export default function AnalyticsPage() {
  const { data: overview, isLoading: lo } = useQuery({ queryKey: ['analytics-overview'], queryFn: () => analyticsApi.overview().then(r => r.data) });
  const { data: histogram } = useQuery({ queryKey: ['analytics-histogram'], queryFn: () => analyticsApi.histogram().then(r => r.data) });
  const { data: regions } = useQuery({ queryKey: ['analytics-regions'], queryFn: () => analyticsApi.regions().then(r => r.data) });
  const { data: farmTypes } = useQuery({ queryKey: ['analytics-farmTypes'], queryFn: () => analyticsApi.farmTypes().then(r => r.data) });
  const { data: recs } = useQuery({ queryKey: ['analytics-recs'], queryFn: () => analyticsApi.recommendations().then(r => r.data) });
  const { data: criteria } = useQuery({ queryKey: ['analytics-criteria'], queryFn: () => analyticsApi.criteria().then(r => r.data) });
  const { data: status } = useQuery({ queryKey: ['analytics-status'], queryFn: () => analyticsApi.status().then(r => r.data) });

  const ov = (overview ?? {}) as Record<string, unknown>;

  const histArr = Array.isArray(histogram) ? histogram : [];
  const regArr = Array.isArray(regions) ? regions : [];
  const ftArr = Array.isArray(farmTypes) ? farmTypes : [];
  const recArr = Array.isArray(recs) ? recs : [];
  const critArr = Array.isArray(criteria) ? criteria : [];
  const statArr = Array.isArray(status)
    ? status
    : status
      ? Object.entries(status as Record<string, number>).map(([name, count]) => ({ status: name.toUpperCase(), count }))
      : [];

  if (lo) return (
    <div>
      <div className="page-header"><Title level={4}>Аналитика</Title></div>
      <div className="page-loading">
        <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>{[0,1,2,3].map(i => <Col xs={12} sm={6} key={i}><Card><Skeleton active paragraph={{ rows: 1 }} title={false} /></Card></Col>)}</Row>
        <Row gutter={[24, 24]}><Col xs={24} lg={14}><Card><Skeleton active paragraph={{ rows: 8 }} /></Card></Col><Col xs={24} lg={10}><Card><Skeleton active paragraph={{ rows: 8 }} /></Card></Col></Row>
      </div>
    </div>
  );

  const totalApplicants = Number(ov.totalApplicants ?? ov.applicantCount ?? 0);
  const totalApps = Number(ov.totalApplications ?? ov.applicationCount ?? 0);
  const avgScore = Number(ov.averageScore ?? ov.avgScore ?? 0);
  const medianScore = Number(ov.medianScore ?? 0);
  const minScore = Number(ov.lowestScore ?? ov.minScore ?? 0);
  const maxScore = Number(ov.highestScore ?? ov.maxScore ?? 0);
  const totalAmount = Number(ov.totalRequestedAmount ?? ov.totalAmount ?? 0);

  return (
    <div>
      <div className="page-header"><div><Title level={4}>Аналитика</Title><div className="page-subtitle">Обзор данных, распределение скоров и критериев</div></div></div>

      <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
        {[
          { label: 'Заявителей', value: totalApplicants },
          { label: 'Заявок', value: totalApps },
          { label: 'Средний скор', value: avgScore.toFixed(1), color: scoreColor(avgScore) },
          { label: 'Медиана', value: medianScore ? medianScore.toFixed(1) : '\u2014' },
          { label: 'Мин / Макс', value: minScore || maxScore ? `${minScore.toFixed(0)} / ${maxScore.toFixed(0)}` : '\u2014' },
          { label: 'Сумма запросов', value: totalAmount ? fmt(totalAmount) + ' тг' : '\u2014' },
        ].map((s, i) => (
          <Col xs={12} sm={8} md={4} key={i}>
            <Card>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize: 24, color: s.color }}>{s.value}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={14}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>Распределение скоров</div>
            {histArr.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={histArr} barCategoryGap="12%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DF" vertical={false} />
                  <XAxis dataKey={histArr[0]?.bucket != null ? 'bucket' : 'range'} fontSize={11} tick={{ fill: '#9C9590' }} />
                  <YAxis fontSize={11} tick={{ fill: '#9C9590' }} allowDecimals={false} />
                  <Tooltip {...TT} />
                  <Bar dataKey="count" name="Заявок" radius={[6, 6, 0, 0]}>
                    {histArr.map((entry: Record<string, unknown>, i: number) => {
                      const bucket = String(entry.bucket ?? entry.range ?? '');
                      const lo = parseInt(bucket);
                      return <Cell key={i} fill={isNaN(lo) ? '#2A2A2A' : scoreColor(lo + 5)} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 40 }}><div className="empty-state-title">Нет данных</div></div>}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>Рекомендации</div>
            {recArr.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={recArr} dataKey={recArr[0]?.count != null ? 'count' : 'value'} nameKey={recArr[0]?.recommendation != null ? 'recommendation' : 'name'} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={3} label={({ name, percent }: { name: string; percent: number }) => `${(name ?? '').replace(/_/g, ' ')} ${(percent * 100).toFixed(0)}%`} fontSize={10}>
                    {recArr.map((entry: Record<string, unknown>, i: number) => <Cell key={i} fill={REC_COLORS[String(entry.recommendation ?? entry.name ?? '')] || '#9C9590'} />)}
                  </Pie>
                  <Tooltip {...TT} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 40 }}><div className="empty-state-title">Нет данных</div></div>}
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={14}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>По регионам</div>
            {regArr.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(260, regArr.length * 36)}>
                <BarChart data={regArr} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DF" horizontal={false} />
                  <XAxis type="number" fontSize={11} tick={{ fill: '#9C9590' }} />
                  <YAxis type="category" dataKey={regArr[0]?.region != null ? 'region' : 'name'} width={130} fontSize={11} tick={{ fill: '#6B6560' }} />
                  <Tooltip {...TT} />
                  <Bar dataKey={regArr[0]?.averageScore != null ? 'averageScore' : regArr[0]?.avgScore != null ? 'avgScore' : 'count'} name="Ср. скор" fill="#2A2A2A" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 40 }}><div className="empty-state-title">Нет данных</div></div>}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>По типам хозяйств</div>
            {ftArr.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(200, ftArr.length * 44)}>
                <BarChart data={ftArr} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DF" horizontal={false} />
                  <XAxis type="number" fontSize={11} tick={{ fill: '#9C9590' }} />
                  <YAxis type="category" dataKey={ftArr[0]?.farmType != null ? 'farmType' : 'name'} width={90} fontSize={11} tick={{ fill: '#6B6560' }} />
                  <Tooltip {...TT} />
                  <Bar dataKey={ftArr[0]?.averageScore != null ? 'averageScore' : ftArr[0]?.avgScore != null ? 'avgScore' : 'count'} name="Ср. скор" fill="#C9B8AD" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 40 }}><div className="empty-state-title">Нет данных</div></div>}
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>Критерии скоринга</div>
            {critArr.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={critArr.map((c: Record<string, unknown>) => ({ ...c, criterion: String(c.criterionName ?? c.criterion ?? c.name ?? '').replace(/_/g, ' ') }))} cx="50%" cy="50%" outerRadius="70%">
                  <PolarGrid stroke="#E8E4DF" />
                  <PolarAngleAxis dataKey="criterion" fontSize={10} tick={{ fill: '#6B6560' }} />
                  <PolarRadiusAxis fontSize={10} tick={{ fill: '#9C9590' }} />
                  <Tooltip {...TT} />
                  <Radar dataKey={critArr[0]?.averageNormalizedScore != null ? 'averageNormalizedScore' : critArr[0]?.avgScore != null ? 'avgScore' : critArr[0]?.averageScore != null ? 'averageScore' : 'value'} name="Ср. балл" fill="#2A2A2A" fillOpacity={0.15} stroke="#2A2A2A" strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 40 }}><div className="empty-state-title">Нет данных</div></div>}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <div className="section-label" style={{ marginBottom: 16 }}>Статусы заявок</div>
            {statArr.length > 0 ? (
              <div>
                {statArr.map((s: Record<string, unknown>, i: number) => {
                  const name = String(s.status ?? s.name ?? '');
                  const count = Number(s.count ?? s.value ?? 0);
                  const total = statArr.reduce((sum: number, x: Record<string, unknown>) => sum + Number(x.count ?? x.value ?? 0), 0) || 1;
                  const pct = (count / total) * 100;
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                      <span style={{ width: 110, fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' as const, color: 'var(--text-secondary)' }}>{name}</span>
                      <div style={{ flex: 1, height: 10, background: 'var(--bg-secondary)', borderRadius: 100, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: STATUS_COLORS[name] || '#9C9590', borderRadius: 100, transition: 'width 0.6s ease' }} />
                      </div>
                      <span className="mono" style={{ width: 36, textAlign: 'right', fontSize: 14, fontWeight: 600 }}>{count}</span>
                      <span style={{ width: 40, textAlign: 'right', fontSize: 11, color: 'var(--text-muted)' }}>{pct.toFixed(0)}%</span>
                    </div>
                  );
                })}
              </div>
            ) : <div className="empty-state" style={{ padding: 40 }}><div className="empty-state-title">Нет данных</div></div>}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

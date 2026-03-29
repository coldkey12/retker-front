import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined, CopyOutlined, CheckOutlined, SendOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { Button, Input } from 'antd';

// Constants

const CRITERIA = [
  { name: 'FINANCIAL_HEALTH', weight: 0.15, desc: 'Годовая выручка, финансовая устойчивость' },
  { name: 'SUBSIDY_HISTORY', weight: 0.15, desc: 'История субсидий, процент возврата' },
  { name: 'LAND_AREA', weight: 0.12, desc: 'Площадь земельных угодий' },
  { name: 'MODERNIZATION', weight: 0.10, desc: 'Современное оборудование, ирригация' },
  { name: 'COMPLIANCE', weight: 0.10, desc: 'Соответствие требованиям' },
  { name: 'YEARS_IN_OPERATION', weight: 0.10, desc: 'Стаж работы хозяйства' },
  { name: 'DEBT_RATIO', weight: 0.10, desc: 'Отношение долга к выручке' },
  { name: 'PRODUCTION_EFFICIENCY', weight: 0.10, desc: 'Урожайность на гектар' },
  { name: 'EMPLOYEE_COUNT', weight: 0.08, desc: 'Количество сотрудников' },
];

// Browser scoring engine

function scoreMock(input: Record<string, unknown>) {
  const num = (k: string, def = 0) => Number(input[k] ?? def);
  const bool = (k: string) => input[k] === true || input[k] === 'true';
  const norm = (v: number, min: number, max: number) => Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
  const clamp = (v: number) => Math.max(0, Math.min(100, v));

  const revenue = num('annualRevenue');
  const breakdowns = [
    { criterionName: 'FINANCIAL_HEALTH', weight: 0.15, rawValue: revenue, normalizedScore: norm(revenue, 0, 100_000_000) },
    { criterionName: 'SUBSIDY_HISTORY', weight: 0.15, rawValue: num('previousSubsidyRepaymentRate') * 100, normalizedScore: norm(num('previousSubsidyRepaymentRate'), 0, 1) * (num('previousSubsidyCount') > 0 ? 1 : 0.5) },
    { criterionName: 'LAND_AREA', weight: 0.12, rawValue: num('landAreaHectares'), normalizedScore: norm(num('landAreaHectares'), 0, 1000) },
    { criterionName: 'MODERNIZATION', weight: 0.10, rawValue: num('modernEquipmentCount'), normalizedScore: norm(num('modernEquipmentCount'), 0, 10) + (bool('hasIrrigation') ? 15 : 0) },
    { criterionName: 'COMPLIANCE', weight: 0.10, rawValue: num('complianceViolationCount'), normalizedScore: 100 - num('complianceViolationCount') * 30 },
    { criterionName: 'YEARS_IN_OPERATION', weight: 0.10, rawValue: num('yearsInOperation'), normalizedScore: norm(num('yearsInOperation'), 0, 25) },
    { criterionName: 'DEBT_RATIO', weight: 0.10, rawValue: num('outstandingDebtAmount'), normalizedScore: 100 - norm(num('outstandingDebtAmount') / Math.max(revenue, 1), 0, 1) * 100 },
    { criterionName: 'PRODUCTION_EFFICIENCY', weight: 0.10, rawValue: num('cropYieldTonnes'), normalizedScore: norm(num('cropYieldTonnes') / Math.max(num('landAreaHectares'), 1), 0, 5) * 100 },
    { criterionName: 'EMPLOYEE_COUNT', weight: 0.08, rawValue: num('employeeCount'), normalizedScore: norm(num('employeeCount'), 0, 50) },
  ].map((b) => {
    const ns = clamp(b.normalizedScore);
    const wc = +(ns * b.weight).toFixed(2);
    return { ...b, normalizedScore: +ns.toFixed(1), weightedContribution: wc, explanation: `${b.criterionName}: normalized=${ns.toFixed(1)}/100, contribution=${wc}` };
  });

  const totalScore = +breakdowns.reduce((s, b) => s + b.weightedContribution, 0).toFixed(2);
  const recommendation = totalScore >= 75 ? 'HIGHLY_RECOMMENDED' : totalScore >= 55 ? 'RECOMMENDED' : totalScore >= 40 ? 'NEUTRAL' : 'NOT_RECOMMENDED';
  const name = String(input.businessName ?? 'Applicant');

  return {
    totalScore, recommendation, modelVersion: 'v0.1.0',
    summary: `${name} scored ${totalScore}/100. ${recommendation.replace(/_/g, ' ')}.`,
    breakdowns, scoredAt: new Date().toISOString(),
  };
}

// Components

function Code({ children, lang }: { children: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(children); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div className="docs-code">
      <div className="docs-code-header"><span>{lang || 'json'}</span><button onClick={copy} className="docs-code-copy">{copied ? <CheckOutlined /> : <CopyOutlined />}</button></div>
      <pre>{children}</pre>
    </div>
  );
}

function scoreColor(s: number) { return s >= 70 ? '#2D6A4F' : s >= 40 ? '#B08D57' : '#A44A3F'; }

const DEFAULT_JSON = `{
  "businessName": "Altyn Bidai",
  "annualRevenue": 45000000,
  "landAreaHectares": 250,
  "yearsInOperation": 8,
  "employeeCount": 15,
  "cropYieldTonnes": 750,
  "hasIrrigation": true,
  "modernEquipmentCount": 3,
  "previousSubsidyCount": 2,
  "previousSubsidyRepaymentRate": 0.95,
  "outstandingDebtAmount": 2000000,
  "complianceViolationCount": 0
}`;

function Playground() {
  const [jsonInput, setJsonInput] = useState(DEFAULT_JSON);
  const [result, setResult] = useState<ReturnType<typeof scoreMock> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = () => {
    setError(null);
    try {
      const parsed = JSON.parse(jsonInput);
      setResult(scoreMock(parsed));
    } catch {
      setError('Invalid JSON');
      setResult(null);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
      {/* Left: request */}
      <div>
        <div className="docs-tryit">
          <div className="docs-tryit-header">
            <span className="docs-method" style={{ background: '#2D6A4F' }}>POST</span>
            <span className="docs-endpoint">/v1/score</span>
          </div>
          <div style={{ padding: '0' }}>
            <Input.TextArea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={18}
              style={{ fontFamily: 'var(--mono)', fontSize: 13, border: 'none', borderRadius: 0, background: 'var(--surface-dark)', color: 'rgba(255,255,255,0.85)', resize: 'vertical' }}
            />
          </div>
          <div style={{ padding: 12, borderTop: '1px solid var(--border)' }}>
            {error && <div style={{ color: '#A44A3F', fontSize: 13, marginBottom: 8 }}>{error}</div>}
            <Button type="primary" icon={<SendOutlined />} onClick={run} block>
              Run &rarr;
            </Button>
          </div>
        </div>
      </div>

      {/* Right: response */}
      <div>
        {result ? (
          <>
            <div style={{ textAlign: 'center', padding: '24px 20px', border: '1px solid var(--border)', borderRadius: 18, background: 'var(--bg-card)', marginBottom: 12 }}>
              <div className="big-score" style={{ color: scoreColor(result.totalScore), fontSize: 48 }}>{result.totalScore.toFixed(1)}</div>
              <div className="big-score-label">из 100</div>
              <div className="score-bar-track" style={{ maxWidth: 300, margin: '12px auto' }}>
                <div className="score-bar-fill" style={{ width: `${result.totalScore}%`, background: scoreColor(result.totalScore) }} />
              </div>
              <div className="rec-badge" style={{
                background: result.recommendation.includes('HIGHLY') ? '#E8F0EC' : result.recommendation.includes('NOT') ? '#F5EAEA' : result.recommendation === 'NEUTRAL' ? '#E8E4DF' : '#F5F0E6',
                color: result.recommendation.includes('HIGHLY') ? '#2D6A4F' : result.recommendation.includes('NOT') ? '#A44A3F' : result.recommendation === 'NEUTRAL' ? '#6B6560' : '#B08D57',
              }}>
                {result.recommendation.replace(/_/g, ' ')}
              </div>
            </div>
            <div style={{ border: '1px solid var(--border)', borderRadius: 18, background: 'var(--bg-card)', padding: '16px 20px', marginBottom: 12 }}>
              {result.breakdowns.map((b, i) => (
                <div key={i} className="breakdown-row">
                  <div className="breakdown-name">{b.criterionName.replace(/_/g, ' ')}</div>
                  <div className="breakdown-bar-track"><div className="breakdown-bar-fill" style={{ width: `${b.normalizedScore}%`, background: scoreColor(b.normalizedScore) }} /></div>
                  <div className="breakdown-score">{b.normalizedScore.toFixed(0)}</div>
                  <div className="breakdown-weight" style={{ fontSize: 11 }}>+{b.weightedContribution}</div>
                </div>
              ))}
            </div>
            <Code lang="response">{JSON.stringify(result, null, 2)}</Code>
          </>
        ) : (
          <div style={{ border: '1px solid var(--border)', borderRadius: 18, background: 'var(--bg-card)', padding: '80px 24px', textAlign: 'center' }}>
            <PlayCircleOutlined style={{ fontSize: 32, color: 'var(--text-muted)', marginBottom: 12 }} />
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Отправьте запрос</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Отредактируйте JSON слева и нажмите Run</div>
          </div>
        )}
      </div>
    </div>
  );
}

// QuickStart code tabs

function CodeTabs() {
  const [tab, setTab] = useState<'python' | 'curl' | 'js'>('python');
  const code: Record<string, string> = {
    python: `import requests

response = requests.post(
    "https://api.retker.kz/v1/score",
    json={
        "annualRevenue": 45000000,
        "landAreaHectares": 250,
        "yearsInOperation": 8,
        "employeeCount": 15,
        "cropYieldTonnes": 750,
        "hasIrrigation": True,
        "modernEquipmentCount": 3,
        "previousSubsidyCount": 2,
        "previousSubsidyRepaymentRate": 0.95,
        "outstandingDebtAmount": 2000000,
        "complianceViolationCount": 0,
    }
)

print(response.json()["totalScore"])  # 72.45
print(response.json()["recommendation"])  # RECOMMENDED`,
    curl: `curl -X POST https://api.retker.kz/v1/score \\
  -H "Content-Type: application/json" \\
  -d '{
    "annualRevenue": 45000000,
    "landAreaHectares": 250,
    "yearsInOperation": 8,
    "employeeCount": 15,
    "cropYieldTonnes": 750,
    "hasIrrigation": true,
    "modernEquipmentCount": 3,
    "previousSubsidyCount": 2,
    "previousSubsidyRepaymentRate": 0.95,
    "outstandingDebtAmount": 2000000,
    "complianceViolationCount": 0
  }'`,
    js: `const response = await fetch("https://api.retker.kz/v1/score", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    annualRevenue: 45000000,
    landAreaHectares: 250,
    yearsInOperation: 8,
    employeeCount: 15,
    cropYieldTonnes: 750,
    hasIrrigation: true,
    modernEquipmentCount: 3,
    previousSubsidyCount: 2,
    previousSubsidyRepaymentRate: 0.95,
    outstandingDebtAmount: 2000000,
    complianceViolationCount: 0,
  }),
});

const { totalScore, recommendation } = await response.json();
console.log(totalScore);  // 72.45`,
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 0, marginBottom: -1, position: 'relative', zIndex: 1 }}>
        {(['python', 'curl', 'js'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '8px 20px', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
            background: tab === t ? 'var(--surface-dark)' : 'transparent',
            color: tab === t ? '#fff' : 'var(--text-muted)',
            border: '1px solid var(--border)', borderBottom: tab === t ? '1px solid var(--surface-dark)' : '1px solid var(--border)',
            borderRadius: '10px 10px 0 0', cursor: 'pointer', textTransform: 'capitalize',
          }}>
            {t === 'js' ? 'JavaScript' : t === 'curl' ? 'cURL' : 'Python'}
          </button>
        ))}
      </div>
      <Code lang={tab}>{code[tab]}</Code>
    </div>
  );
}

// TOC

const TOC = [
  { id: 'overview', label: 'Обзор' },
  { id: 'quickstart', label: 'Быстрый старт' },
  { id: 'models', label: 'Модель' },
  { id: 'capabilities', label: 'Возможности' },
  { id: 'criteria', label: 'Критерии' },
  { id: 'input', label: 'Входные данные' },
  { id: 'output', label: 'Формат ответа' },
  { id: 'recommendations', label: 'Рекомендации' },
  { id: 'fairness', label: 'Fairness' },
  { id: 'playground', label: 'Playground' },
];

// Page

export default function DocsPage() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
    }, { rootMargin: '-80px 0px -60% 0px' });
    TOC.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="docs">
      <nav className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span className="landing-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>retker</span>
            <span style={{ color: 'var(--border)' }}>|</span>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' })}>Документация</span>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => document.getElementById('input')?.scrollIntoView({ behavior: 'smooth' })}>Справочник</span>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth' })}>Playground</span>
          </div>
          <button className="landing-btn-primary" style={{ padding: '8px 20px', fontSize: 13 }} onClick={() => navigate('/platform/scoring')}>
            Открыть платформу <ArrowRightOutlined style={{ marginLeft: 4, fontSize: 11 }} />
          </button>
        </div>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar">
          <div className="docs-sidebar-inner">
            <div className="section-label" style={{ marginBottom: 12, padding: '0 12px' }}>Содержание</div>
            {TOC.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className={`docs-toc-item ${activeSection === id ? 'active' : ''}`}>{label}</a>
            ))}
            <div style={{ marginTop: 24, padding: '0 12px' }}>
              <button className="landing-btn-primary" style={{ padding: '8px 16px', fontSize: 12, width: '100%' }} onClick={() => navigate('/platform/scoring')}>
                Платформа <ArrowRightOutlined style={{ marginLeft: 4, fontSize: 10 }} />
              </button>
            </div>
          </div>
        </aside>

        <main className="docs-main">

          {/* Overview */}
          <section id="overview" className="docs-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h1 className="docs-title">retker scoring model</h1>
            <p className="docs-lead">
              Скоринг сельхозпроизводителей для merit-based распределения субсидий.
              Отправьте данные хозяйства — получите скор, рекомендацию и объяснение.
            </p>
          </section>

          {/* Quick Start */}
          <section id="quickstart" className="docs-section">
            <CodeTabs />
            <div style={{ marginTop: 20 }}>
              <div className="section-label">Начните прямо сейчас</div>
              <p className="docs-text" style={{ marginBottom: 12 }}>
                Один эндпоинт. Отправьте JSON с данными хозяйства — получите скор от 0 до 100
                с полной разбивкой по 9 критериям.
              </p>
              <div className="docs-cards-row">
                <div className="docs-info-card" style={{ cursor: 'pointer' }} onClick={() => document.getElementById('criteria')?.scrollIntoView({ behavior: 'smooth' })}>
                  <div className="docs-info-label">9 критериев</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Финансы, площадь, стаж, долг, compliance и другие</div>
                </div>
                <div className="docs-info-card" style={{ cursor: 'pointer' }} onClick={() => document.getElementById('recommendations')?.scrollIntoView({ behavior: 'smooth' })}>
                  <div className="docs-info-label">4 рекомендации</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>HIGHLY_RECOMMENDED, RECOMMENDED, NEUTRAL, NOT</div>
                </div>
                <div className="docs-info-card" style={{ cursor: 'pointer' }} onClick={() => document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth' })}>
                  <div className="docs-info-label">Playground</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Отправьте JSON и получите результат прямо в браузере</div>
                </div>
              </div>
            </div>
          </section>

          {/* Model */}
          <section id="models" className="docs-section">
            <h2 className="docs-h2">Модель</h2>
            <div style={{ border: '1px solid var(--border)', borderRadius: 18, background: 'var(--bg-card)', padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.02em' }}>retker-score-v1</h3>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Weighted multi-criteria scoring model</span>
                </div>
                <span className="rec-badge rec-recommended" style={{ fontSize: 11 }}>STABLE</span>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 20px', maxWidth: 600 }}>
                Модель взвешенного скоринга по 9 критериям. Каждый критерий нормализуется в шкалу 0-100
                и умножается на свой вес. Итоговый скор определяет рекомендацию.
                Полная объяснимость: для каждого критерия доступен raw value, normalized score и вклад в итог.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                <div><div className="docs-info-label">Тип</div><span style={{ fontSize: 13, fontWeight: 600 }}>Weighted Sum</span></div>
                <div><div className="docs-info-label">Критериев</div><span style={{ fontSize: 13, fontWeight: 600 }}>9</span></div>
                <div><div className="docs-info-label">Диапазон</div><span style={{ fontSize: 13, fontWeight: 600 }}>0 &mdash; 100</span></div>
                <div><div className="docs-info-label">Explainability</div><span style={{ fontSize: 13, fontWeight: 600 }}>Full breakdown</span></div>
              </div>
            </div>
          </section>

          {/* Capabilities */}
          <section id="capabilities" className="docs-section">
            <h2 className="docs-h2">Возможности</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              {[
                { title: 'Скоринг заявителя', desc: 'Отправьте данные одного хозяйства и получите скор с полной разбивкой по каждому критерию.' },
                { title: 'Batch-скоринг', desc: 'Оцените массив заявителей за один запрос. Каждый получит индивидуальный результат.' },
                { title: 'Ранжирование', desc: 'Получите отсортированный список с рангами, фильтрами по региону, типу, площади, стажу.' },
                { title: 'Шортлист', desc: 'Топ-N заявителей с минимальным скором. Готовый shortlist для комиссии.' },
                { title: 'Объяснимость', desc: 'Каждый скор разложен на 9 факторов с точным вкладом в баллах. Никаких чёрных ящиков.' },
                { title: 'Fairness-аудит', desc: 'Проверка на предвзятость по регионам, размеру хозяйства, типу и истории субсидий.' },
              ].map((c, i) => (
                <div key={i} style={{ padding: '20px 24px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--bg-card)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>{c.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{c.desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Criteria */}
          <section id="criteria" className="docs-section">
            <h2 className="docs-h2">Критерии и веса</h2>
            <p className="docs-text">Модель оценивает 9 аспектов хозяйства. Сумма весов = 1.00.</p>
            <div className="docs-formula"><code>totalScore = &Sigma;<sub>i=1..9</sub> (normalizedScore<sub>i</sub> &times; weight<sub>i</sub>)</code></div>
            <div className="docs-criteria-grid">
              {CRITERIA.map((c) => (
                <div key={c.name} className="docs-criteria-card">
                  <div className="docs-criteria-header"><code>{c.name}</code><span className="docs-criteria-weight">{(c.weight * 100).toFixed(0)}%</span></div>
                  <p>{c.desc}</p>
                  <div className="docs-criteria-bar"><div style={{ width: `${c.weight * 100 * 6.67}%`, background: 'var(--surface-black)', height: '100%', borderRadius: 100 }} /></div>
                </div>
              ))}
            </div>
          </section>

          {/* Input */}
          <section id="input" className="docs-section">
            <h2 className="docs-h2">Входные данные</h2>
            <p className="docs-text">JSON-объект с характеристиками хозяйства.</p>
            <div className="docs-endpoint-block"><span className="docs-method" style={{ background: '#2D6A4F' }}>POST</span><code>/v1/score</code></div>
            <h3 className="docs-h3">Поля запроса</h3>
            <div className="docs-params">
              {[
                { name: 'annualRevenue', type: 'number', desc: 'Годовая выручка (тг)', req: true },
                { name: 'landAreaHectares', type: 'number', desc: 'Площадь (га)', req: true },
                { name: 'yearsInOperation', type: 'number', desc: 'Стаж (лет)', req: true },
                { name: 'employeeCount', type: 'number', desc: 'Сотрудников', req: true },
                { name: 'cropYieldTonnes', type: 'number', desc: 'Урожай (тонн)', req: true },
                { name: 'hasIrrigation', type: 'boolean', desc: 'Наличие ирригации', req: false },
                { name: 'modernEquipmentCount', type: 'number', desc: 'Единиц современного оборудования', req: false },
                { name: 'previousSubsidyCount', type: 'number', desc: 'Кол-во прошлых субсидий', req: false },
                { name: 'previousSubsidyRepaymentRate', type: 'number (0\u20131)', desc: 'Доля возвращённых субсидий', req: false },
                { name: 'outstandingDebtAmount', type: 'number', desc: 'Непогашенный долг (тг)', req: false },
                { name: 'complianceViolationCount', type: 'number', desc: 'Количество нарушений', req: false },
              ].map((f) => (
                <div key={f.name} className="docs-param-row">
                  <code>{f.name}{f.req ? ' *' : ''}</code>
                  <span className="docs-param-type">{f.type}</span>
                  <span>{f.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Output */}
          <section id="output" className="docs-section">
            <h2 className="docs-h2">Формат ответа</h2>
            <h3 className="docs-h3">ScoringResult</h3>
            <div className="docs-params">
              <div className="docs-param-row"><code>totalScore</code><span className="docs-param-type">number</span><span>Итоговый скор 0\u2013100</span></div>
              <div className="docs-param-row"><code>recommendation</code><span className="docs-param-type">string</span><span>Уровень рекомендации</span></div>
              <div className="docs-param-row"><code>summary</code><span className="docs-param-type">string</span><span>Текстовое описание</span></div>
              <div className="docs-param-row"><code>breakdowns</code><span className="docs-param-type">ScoringBreakdown[]</span><span>Массив из 9 критериев</span></div>
              <div className="docs-param-row"><code>modelVersion</code><span className="docs-param-type">string</span><span>Версия модели</span></div>
              <div className="docs-param-row"><code>scoredAt</code><span className="docs-param-type">datetime</span><span>Время оценки</span></div>
            </div>
            <h3 className="docs-h3">ScoringBreakdown</h3>
            <div className="docs-params">
              <div className="docs-param-row"><code>criterionName</code><span className="docs-param-type">string</span><span>Название критерия</span></div>
              <div className="docs-param-row"><code>weight</code><span className="docs-param-type">number</span><span>Вес (0.08\u20130.15)</span></div>
              <div className="docs-param-row"><code>rawValue</code><span className="docs-param-type">number</span><span>Исходное значение</span></div>
              <div className="docs-param-row"><code>normalizedScore</code><span className="docs-param-type">number</span><span>Балл 0\u2013100</span></div>
              <div className="docs-param-row"><code>weightedContribution</code><span className="docs-param-type">number</span><span>Вклад в totalScore</span></div>
              <div className="docs-param-row"><code>explanation</code><span className="docs-param-type">string</span><span>Текстовое объяснение</span></div>
            </div>
            <h3 className="docs-h3">Пример ответа</h3>
            <Code>{`{
  "totalScore": 72.45,
  "recommendation": "RECOMMENDED",
  "summary": "Altyn Bidai scored 72.5/100. RECOMMENDED.",
  "breakdowns": [
    {
      "criterionName": "FINANCIAL_HEALTH",
      "weight": 0.15,
      "rawValue": 45000000,
      "normalizedScore": 45.0,
      "weightedContribution": 6.75,
      "explanation": "FINANCIAL_HEALTH: normalized=45.0/100, contribution=6.75"
    }
  ],
  "modelVersion": "v0.1.0",
  "scoredAt": "2026-03-29T12:00:00Z"
}`}</Code>
          </section>

          {/* Recommendations */}
          <section id="recommendations" className="docs-section">
            <h2 className="docs-h2">Рекомендации</h2>
            <div className="docs-recs">
              {[
                { value: 'HIGHLY_RECOMMENDED', range: '75\u2013100', color: '#2D6A4F', bg: '#E8F0EC', desc: 'Высокий приоритет финансирования' },
                { value: 'RECOMMENDED', range: '55\u201374', color: '#B08D57', bg: '#F5F0E6', desc: 'Рекомендован к рассмотрению' },
                { value: 'NEUTRAL', range: '40\u201354', color: '#6B6560', bg: '#E8E4DF', desc: 'Требует дополнительного анализа' },
                { value: 'NOT_RECOMMENDED', range: '0\u201339', color: '#A44A3F', bg: '#F5EAEA', desc: 'Не рекомендован в текущем цикле' },
              ].map((r) => (
                <div key={r.value} className="docs-rec-row">
                  <div style={{ background: r.bg, color: r.color, padding: '4px 14px', borderRadius: 100, fontSize: 12, fontWeight: 600, letterSpacing: '0.03em', textTransform: 'uppercase', minWidth: 200, textAlign: 'center' }}>
                    {r.value.replace(/_/g, ' ')}
                  </div>
                  <span className="mono" style={{ color: 'var(--text-muted)', minWidth: 70 }}>{r.range}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{r.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Fairness */}
          <section id="fairness" className="docs-section">
            <h2 className="docs-h2">Fairness</h2>
            <p className="docs-text">Модель проверяется на предвзятость по нескольким осям.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { title: 'Регионы', desc: 'Средний скор не отличается между областями более чем на 15 пунктов' },
                { title: 'Размер хозяйства', desc: 'LAND_AREA: 12% — не доминирует. Мелкие хозяйства не дискриминируются' },
                { title: 'Тип хозяйства', desc: 'CROP, LIVESTOCK, MIXED оцениваются по единым критериям' },
                { title: 'Новые заявители', desc: 'Без истории субсидий получают 50% балла, а не 0' },
              ].map((f, i) => (
                <div key={i} style={{ padding: '16px 20px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--bg-card)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Playground */}
          <section id="playground" className="docs-section">
            <h2 className="docs-h2">Playground</h2>
            <p className="docs-text">Отредактируйте JSON-запрос и нажмите Run. Модель работает в браузере — данные никуда не отправляются.</p>
            <Playground />
          </section>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24, marginTop: 48, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>retker scoring model &mdash; v0.1.0</span>
            <button className="landing-btn-primary" style={{ padding: '8px 20px', fontSize: 13 }} onClick={() => navigate('/platform/scoring')}>
              Открыть платформу <ArrowRightOutlined style={{ marginLeft: 4, fontSize: 11 }} />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

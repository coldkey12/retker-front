import { useNavigate } from 'react-router-dom';
import {
  HourglassOutlined, EyeInvisibleOutlined, ColumnWidthOutlined,
  InboxOutlined, ExperimentOutlined, BarChartOutlined, CheckCircleOutlined,
  SwapOutlined, OrderedListOutlined, BulbOutlined, SafetyOutlined, AuditOutlined, SlidersOutlined,
  DesktopOutlined, ApiOutlined, TeamOutlined, LineChartOutlined, LockOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';

export default function LandingPage() {
  const navigate = useNavigate();
  const go = () => navigate('/login');

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <span className="landing-logo">retker</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => navigate('/docs')}>Документация</span>
            <button className="landing-btn-primary" onClick={go}>
              Войти в систему <ArrowRightOutlined style={{ marginLeft: 6, fontSize: 12 }} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-container hero-split">
          <div className="hero-text">
            <div className="landing-section-label">/retker/</div>
            <h1 className="landing-h1">
              Субсидии<br />по заслугам,<br />
              <span style={{ color: 'var(--text-muted)' }}>а не по очереди</span>
            </h1>
            <p className="landing-hero-sub">
              AI-платформа ранжирования заявок на сельскохозяйственные субсидии.
              Помогаем комиссии принимать решения на основе данных, а не порядка подачи документов.
            </p>
            <button className="landing-btn-primary landing-btn-lg" onClick={go}>
              Войти в систему <ArrowRightOutlined style={{ marginLeft: 8, fontSize: 13 }} />
            </button>
          </div>
          <div className="hero-image">
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="landing-section">
        <div className="landing-container sticky-row">
          <div className="sticky-col">
            <div className="landing-section-label">/Проблема/</div>
            <h2 className="landing-h2">Как распределяются<br />субсидии сейчас</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 360 }}>
              Система FIFO не учитывает заслуги. Бюджет заканчивается до того, как заявку подаст более достойный кандидат.
            </p>
          </div>
          <div className="scroll-col">
            {[
              { icon: <HourglassOutlined />, title: 'Кто первый — тот и получил', text: 'Бюджет уходит тому, кто раньше собрал документы. Эффективность хозяйства не учитывается.', num: '01' },
              { icon: <EyeInvisibleOutlined />, title: 'Непрозрачность решений', text: 'Комиссия не видит полной картины. Нет данных о том, кто использовал прошлые субсидии эффективно, а кто нет.', num: '02' },
              { icon: <ColumnWidthOutlined />, title: 'Региональный перекос', text: 'Одни регионы забирают непропорционально много, другие систематически недополучают.', num: '03' },
            ].map((c) => (
              <div key={c.num} className="scroll-card">
                <div className="scroll-card-num">{c.num}</div>
                <div className="landing-card-icon">{c.icon}</div>
                <h4 className="landing-h4">{c.title}</h4>
                <p className="landing-card-text">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution */}
      <section className="landing-section landing-section-alt">
        <div className="landing-container sticky-row sticky-row-reverse">
          <div className="scroll-col">
            {[
              { num: '01', icon: <InboxOutlined />, title: 'Заявки поступают', text: 'Все заявки попадают в единый inbox с полной информацией о хозяйстве, типе субсидии и регионе.' },
              { num: '02', icon: <ExperimentOutlined />, title: 'AI оценивает', text: 'Модель анализирует историю района, тип субсидии, региональную статистику и присваивает каждой заявке скор от 0 до 100.' },
              { num: '03', icon: <BarChartOutlined />, title: 'Объясняет почему', text: 'Каждый скор сопровождается разбивкой: какие факторы повысили оценку, какие понизили. Полная прозрачность.' },
              { num: '04', icon: <CheckCircleOutlined />, title: 'Комиссия решает', text: 'AI рекомендует, но не решает. Комиссия видит ранжированный список и принимает финальное решение.' },
            ].map((s) => (
              <div key={s.num} className="scroll-card">
                <div className="scroll-card-num">{s.num}</div>
                <div className="landing-card-icon">{s.icon}</div>
                <h4 className="landing-h4">{s.title}</h4>
                <p className="landing-card-text">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="sticky-col">
            <div className="landing-section-label">/Решение/</div>
            <h2 className="landing-h2">Как работает<br />платформа</h2>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-section">
        <div className="landing-container">
          <div className="landing-section-label">/Возможности/</div>
          <h2 className="landing-h2">Что умеет платформа</h2>
          <div className="bento-grid">
            <div className="landing-card bento-wide">
              <div className="bento-card-inner">
                <div>
                  <div className="landing-card-icon"><SwapOutlined /></div>
                  <h4 className="landing-h4">Контекстное ранжирование</h4>
                  <p className="landing-card-text">Один скор — разные ранги. Переключайте контекст: область, район, тип субсидии. Позиции перестраиваются, скор остаётся.</p>
                </div>
              </div>
            </div>
            <div className="landing-card bento-tall">
              <div className="landing-card-icon"><OrderedListOutlined /></div>
              <h4 className="landing-h4">Формирование шортлиста</h4>
              <p className="landing-card-text">Укажите бюджет — система покажет топ-N заявок, которые укладываются. Общая сумма, остаток, экспорт.</p>
            </div>

            <div className="landing-card bento-tall">
              <div className="landing-card-icon"><BulbOutlined /></div>
              <h4 className="landing-h4">Объяснимый AI</h4>
              <p className="landing-card-text">Каждая оценка разложена на факторы с точным влиянием в баллах. Никаких чёрных ящиков.</p>
            </div>
            <div className="landing-card bento-wide">
              <div className="bento-card-inner">
                <div>
                  <div className="landing-card-icon"><SafetyOutlined /></div>
                  <h4 className="landing-h4">Проверка справедливости</h4>
                  <p className="landing-card-text">Дашборд показывает распределение скоров по регионам и типам. Алерты при перекосах.</p>
                </div>
              </div>
            </div>

            <div className="landing-card">
              <div className="landing-card-icon"><AuditOutlined /></div>
              <h4 className="landing-h4">Workflow статусов</h4>
              <p className="landing-card-text">Получена &rarr; Поручение &rarr; Одобрена &rarr; Исполнена. Полный аудит: кто, когда и почему.</p>
            </div>
            <div className="landing-card">
              <div className="landing-card-icon"><SlidersOutlined /></div>
              <h4 className="landing-h4">Настраиваемые веса</h4>
              <p className="landing-card-text">Комиссия выбирает приоритеты: эффективность, региональный баланс, стратегический приоритет.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="landing-section landing-section-alt">
        <div className="landing-container">
          <div className="landing-section-label">/Архитектура/</div>
          <h2 className="landing-h2">Два интерфейса к одной модели</h2>
          <div className="arch-grid">
            <div className="landing-card arch-card">
              <div className="landing-card-icon"><DesktopOutlined /></div>
              <h4 className="landing-h4">Платформа для комиссии</h4>
              <p className="landing-card-text">React-дашборд. Входящие заявки, карточки со скором, шортлисты, фильтры, смена статусов. Работает без технических знаний.</p>
            </div>
            <div className="landing-card arch-card">
              <div className="landing-card-icon"><ApiOutlined /></div>
              <h4 className="landing-h4">API для разработчиков</h4>
              <p className="landing-card-text">REST API с полной документацией. Интеграция в eGov, qoldau.kz, любую государственную систему. Swagger из коробки.</p>
            </div>
          </div>
          <div className="landing-arch-diagram">
            <span className="landing-arch-node">React</span>
            <span className="landing-arch-arrow">&rarr;</span>
            <span className="landing-arch-node">Spring Boot</span>
            <span className="landing-arch-arrow">&rarr;</span>
            <span className="landing-arch-node">ML-сервис</span>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="landing-section numbers-section">
        <div className="landing-container">
          <div className="landing-section-label" style={{ textAlign: 'center' }}>/В цифрах/</div>
          <div className="numbers-strip">
            <div className="number-block">
              <div className="landing-number">46</div>
              <div className="landing-number-label">типов субсидий<br />в системе</div>
            </div>
            <div className="number-divider" />
            <div className="number-block">
              <div className="landing-number">17</div>
              <div className="landing-number-label">областей<br />Казахстана</div>
            </div>
            <div className="number-divider" />
            <div className="number-block">
              <div className="landing-number">0&ndash;100</div>
              <div className="landing-number-label">диапазон<br />скоринга</div>
            </div>
            <div className="number-divider" />
            <div className="number-block">
              <div className="landing-number">6</div>
              <div className="landing-number-label">статусов<br />в workflow</div>
            </div>
          </div>
        </div>
      </section>

      {/* Users */}
      <section className="landing-section landing-section-alt">
        <div className="landing-container">
          <div className="landing-section-label">/Пользователи/</div>
          <h2 className="landing-h2">Кто использует платформу</h2>
          <div className="users-grid">
            <div className="landing-card user-card-main">
              <div className="landing-card-icon" style={{ width: 48, height: 48, borderRadius: 14, fontSize: 22 }}><TeamOutlined /></div>
              <h4 className="landing-h4" style={{ fontSize: 20 }}>Комиссия</h4>
              <p className="landing-card-text">Видит ранжированные заявки, понимает почему каждая получила свой скор, формирует шортлист по бюджету, одобряет или отклоняет.</p>
            </div>
            <div className="user-card-stack">
              <div className="landing-card">
                <div className="landing-card-icon"><LineChartOutlined /></div>
                <h4 className="landing-h4">Аналитик</h4>
                <p className="landing-card-text">Запускает скоринг с разными весами, проверяет справедливость распределения, экспортирует данные для отчётов.</p>
              </div>
              <div className="landing-card">
                <div className="landing-card-icon"><LockOutlined /></div>
                <h4 className="landing-h4">Администратор</h4>
                <p className="landing-card-text">Управляет пользователями, настраивает пресеты весов, контролирует аудит-лог всех действий.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-section cta-section">
        <div className="landing-container" style={{ textAlign: 'center' }}>
          <h2 className="landing-h2" style={{ marginBottom: 16 }}>Готовы попробовать?</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 32, maxWidth: 480, marginLeft: 'auto', marginRight: 'auto' }}>
            Войдите в систему и оцените заявки с помощью AI-скоринга
          </p>
          <button className="landing-btn-primary landing-btn-lg" onClick={go}>
            Войти в систему <ArrowRightOutlined style={{ marginLeft: 8, fontSize: 13 }} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div>
            <span className="landing-logo" style={{ fontSize: 16 }}>retker</span>
            <span className="landing-footer-sep">&middot;</span>
            <span>Decentrathon 5.0 &mdash; AI for Government</span>
            <span className="landing-footer-sep">&middot;</span>
            <span>Трек: AI inDrive</span>
          </div>
          <div className="landing-footer-links">
            <a href="https://github.com/coldkey12/retker" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="/api/v1/swagger-ui.html" target="_blank" rel="noopener noreferrer">API Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

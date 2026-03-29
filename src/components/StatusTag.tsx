import { Tag } from 'antd';
import type { ApplicationStatus } from '../types';

const STATUS_CONFIG: Record<string, { bg: string; color: string; label: string }> = {
  PENDING: { bg: '#F5F0E6', color: '#B08D57', label: 'На рассмотрении' },
  SCORED: { bg: '#E8E4DF', color: '#6B6560', label: 'Оценена' },
  UNDER_REVIEW: { bg: '#F5F0E6', color: '#B08D57', label: 'Проверка' },
  APPROVED: { bg: '#E8F0EC', color: '#2D6A4F', label: 'Одобрена' },
  REJECTED: { bg: '#F5EAEA', color: '#A44A3F', label: 'Отклонена' },
};

export function StatusTag({ status }: { status: ApplicationStatus | string }) {
  const config = STATUS_CONFIG[status] || { bg: '#E8E4DF', color: '#6B6560', label: status };
  return (
    <Tag style={{ background: config.bg, color: config.color, border: 'none', borderRadius: 100, fontWeight: 500, fontSize: 12, padding: '2px 12px' }}>
      {config.label}
    </Tag>
  );
}

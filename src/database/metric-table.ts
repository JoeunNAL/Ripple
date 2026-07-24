import { metricConfigs } from '@/domains/daily-log/constants/metric';
import dayjs from 'dayjs';

// metric 관련 seed 데이터 생성 쿼리
export const insertQueries = metricConfigs.map(metric => {
  return `
    INSERT OR IGNORE INTO metric (id, created_at, updated_at, name, value_format, version, is_active, description, unit)
    VALUES (
      ${metric.id}, 
      ${dayjs().unix()},
      ${dayjs().unix()},
      '${metric.type}',
      '${metric.input_component}', 
      ${metric.version}, 
      ${metric.is_active ? 1 : 0},
      '${metric.description}', 
      ${metric.unit ? `'${metric.unit}'` : 'NULL'}
    );
  `;
});

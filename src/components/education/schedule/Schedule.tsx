import { motion } from 'framer-motion';
import { schedule } from '../../../data/career';
import type { Period } from '../../../data/career';
import { currentMonthIndex, formatMonth, monthIndex } from '../../../utils/dates';

const now = new Date();
const today = currentMonthIndex(now) + (now.getDate() - 1) / 31;
const first = Math.min(...schedule.map((p) => monthIndex(p.start)));
const last = Math.max(today + 1, ...schedule.map((p) => (p.end ? monthIndex(p.end) + 1 : 0)));
const at = (month: number) => ((month - first) / (last - first)) * 100;

const ease = [0.2, 0.7, 0.2, 1] as const;

const Bar = ({ period, index }: { period: Period; index: number }) => {
  const start = monthIndex(period.start);
  const end = period.end ? monthIndex(period.end) + 1 : today;
  const done = Math.min(end, today);

  return (
    <motion.div
      className="absolute inset-y-0"
      style={{ left: `${at(start)}%`, width: `${at(end) - at(start)}%`, transformOrigin: 'left' }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay: 0.12 * index, ease }}
    >
      {/* Trecho que ainda não aconteceu fica só no contorno */}
      <span className="absolute inset-0 border border-dashed border-line opacity-50" />
      <span
        className={`absolute inset-y-0 left-0 ${period.kind === 'trabalho' ? 'bg-accent' : 'bg-line'}`}
        style={{ width: `${((done - start) / (end - start)) * 100}%` }}
      />
    </motion.div>
  );
};

/** Todas as barras usam a mesma escala de tempo, com a marca de hoje em cada uma */
const Schedule = () => (
  <div className="schedule">
    <ol>
      {schedule.map((period, index) => (
        <li key={period.id}>
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-semibold">{period.place}</p>
            <p className="note shrink-0">
              {formatMonth(period.start)} a {period.end ? formatMonth(period.end) : 'hoje'}
            </p>
          </div>
          <p className="text-base leading-snug text-muted">{period.role}</p>
          <div className="relative mt-2 h-3">
            <Bar period={period} index={index} />
            <span aria-hidden="true" className="schedule-today" style={{ left: `${at(today)}%` }}>
              {index === schedule.length - 1 && <span className="note">hoje</span>}
            </span>
          </div>
        </li>
      ))}
    </ol>
  </div>
);

export default Schedule;

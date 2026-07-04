// Weekly chart calculations from local entries only.

import { lastNDays, shortWeekday, weekdayName } from './datetime';
import { dailyTotal, sumEntries, formatLitres } from './timeline';

// Compute weekly stats for the last 7 days ending on endDate.
// Returns:
// {
//   days: [{ date, label, totalMl, goalReached }],
//   weeklyTotalMl, dailyAverageMl, bestDayName, bestDayMl,
//   goalDays, maxMl
// }
export function computeWeekly(entries, endDate, dailyGoalMl) {
  const goal = Math.max(1, Number(dailyGoalMl) || 2000);
  const dates = lastNDays(7, endDate);

  const days = dates.map((date) => {
    const totalMl = dailyTotal(entries, date);
    return {
      date,
      label: shortWeekday(date),
      fullDay: weekdayName(date),
      totalMl,
      goalReached: totalMl >= goal,
    };
  });

  const weeklyTotalMl = days.reduce((sum, d) => sum + d.totalMl, 0);
  const dailyAverageMl = days.length > 0 ? weeklyTotalMl / days.length : 0;

  let best = { fullDay: '—', totalMl: 0 };
  days.forEach((d) => {
    if (d.totalMl > best.totalMl) best = d;
  });

  const goalDays = days.filter((d) => d.goalReached).length;
  const maxMl = days.reduce((m, d) => Math.max(m, d.totalMl), 0);

  return {
    days,
    weeklyTotalMl,
    dailyAverageMl,
    bestDayName: best.totalMl > 0 ? best.fullDay : '—',
    bestDayMl: best.totalMl,
    goalDays,
    maxMl,
    goal,
  };
}

// Convenience formatting re-exports.
export { formatLitres, sumEntries };

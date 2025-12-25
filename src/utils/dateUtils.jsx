// src/utils/dateUtils.js
export const isOrderInDateRange = (orderDate, rangeType, customRange = null) => {
  const orderDateStr = orderDate.split('T')[0]; // YYYY-MM-DD

  const today = new Date().toISOString().split('T')[0];
  if (rangeType === 'daily') return orderDateStr === today;

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  const weekEnd = new Date(now);
  weekEnd.setDate(now.getDate() + (6 - now.getDay()));
  const weekStartStr = weekStart.toISOString().split('T')[0];
  const weekEndStr = weekEnd.toISOString().split('T')[0];
  if (rangeType === 'weekly') {
    return orderDateStr >= weekStartStr && orderDateStr <= weekEndStr;
  }

  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  if (rangeType === 'monthly') return orderDateStr.startsWith(month);

  if (rangeType === 'custom' && customRange?.start && customRange?.end) {
    return orderDateStr >= customRange.start && orderDateStr <= customRange.end;
  }

  return true;
};
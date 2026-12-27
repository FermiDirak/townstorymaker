/** "Today, 3:42 PM", or "Dec 25, 3:42 PM" for any other day. */
export default function formatDay(date: Date): string {
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const isToday = date.toDateString() === new Date().toDateString();
  return `${isToday ? 'Today' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`;
}

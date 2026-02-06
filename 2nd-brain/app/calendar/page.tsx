'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Clock,
  MapPin,
  CalendarDays,
} from 'lucide-react';

/* ───────────── types ───────────── */
interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  location?: string;
  description?: string;
  colorId?: string;
  htmlLink?: string;
}

/* ───────────── color mapping ───────────── */
const EVENT_COLORS = [
  '#8b5cf6', // purple (default)
  '#3b82f6', // blue
  '#22c55e', // green
  '#f59e0b', // orange
  '#ef4444', // red
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#6366f1', // indigo
  '#14b8a6', // teal
  '#f97316', // deep orange
  '#84cc16', // lime
  '#e11d48', // rose
];

function getEventColor(colorId?: string, index = 0): string {
  if (colorId) {
    const n = parseInt(colorId, 10);
    if (n > 0 && n <= EVENT_COLORS.length) return EVENT_COLORS[n - 1];
  }
  return EVENT_COLORS[index % EVENT_COLORS.length];
}

/* ───────────── helpers ───────────── */
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  // 0=Sun, adjust so Mon=0
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function formatMonth(year: number, month: number): string {
  return new Date(year, month).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(isoStr: string): string {
  if (!isoStr.includes('T')) return 'All day';
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function isSameDay(dateStr: string, year: number, month: number, day: number): boolean {
  const d = new Date(dateStr);
  return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
}

function isAllDay(start: string): boolean {
  return !start.includes('T');
}

function toLocalDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ───────────── component ───────────── */
export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addDate, setAddDate] = useState<string>('');

  /* Fetch events for current month view (plus padding days) */
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    // Fetch a bit wider range to cover prev/next month overflow days
    const timeMin = new Date(year, month, -6).toISOString();
    const timeMax = new Date(year, month + 1, 7).toISOString();
    try {
      const res = await fetch(
        `/api/calendar?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}`
      );
      const data = await res.json();
      if (data.ok) setEvents(data.events);
    } catch {
      /* silently fail */
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  /* Navigation */
  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
    setSelectedDay(null);
  };
  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setSelectedDay(today.getDate());
  };

  /* Calendar grid data */
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const prevMonthDays = getDaysInMonth(year, month === 0 ? 11 : month - 1, );
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  /* Map: day -> events */
  const eventsByDay = useMemo(() => {
    const map: Record<number, CalendarEvent[]> = {};
    events.forEach((ev) => {
      for (let d = 1; d <= daysInMonth; d++) {
        if (isSameDay(ev.start, year, month, d)) {
          if (!map[d]) map[d] = [];
          map[d].push(ev);
        }
      }
    });
    return map;
  }, [events, year, month, daysInMonth]);

  /* Selected day events */
  const selectedEvents = selectedDay ? (eventsByDay[selectedDay] || []) : [];

  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <DashboardLayout title="Calendar" subtitle={formatMonth(year, month)}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <CalendarDays className="text-purple-400" size={26} />
            Calendar
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={goToday}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30 transition-colors"
          >
            Today
          </button>
          <button
            onClick={prevMonth}
            className="w-8 h-8 rounded-lg bg-[#1a1a2e] border border-[#2a2a4e] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2a2a4e] transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-semibold text-white min-w-[140px] text-center">
            {formatMonth(year, month)}
          </span>
          <button
            onClick={nextMonth}
            className="w-8 h-8 rounded-lg bg-[#1a1a2e] border border-[#2a2a4e] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2a2a4e] transition-colors"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => {
              setAddDate(toLocalDateStr(year, month, selectedDay || today.getDate()));
              setShowAddModal(true);
            }}
            className="ml-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-600 text-white hover:bg-purple-500 transition-colors"
          >
            <Plus size={14} />
            Add Event
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Calendar Grid — 3 cols */}
        <div className="xl:col-span-3 bg-[#1a1a2e]/80 border border-[#2a2a4e]/60 rounded-2xl p-4 backdrop-blur-sm">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-px mb-1">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-2"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-px">
            {Array.from({ length: totalCells }, (_, i) => {
              const dayNum = i - firstDay + 1;
              const isCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth;
              const displayDay = isCurrentMonth
                ? dayNum
                : dayNum < 1
                  ? prevMonthDays + dayNum
                  : dayNum - daysInMonth;
              const dayEvents = isCurrentMonth ? (eventsByDay[dayNum] || []) : [];
              const selected = isCurrentMonth && dayNum === selectedDay;
              const todayMark = isCurrentMonth && isToday(dayNum);

              return (
                <button
                  key={i}
                  onClick={() => {
                    if (isCurrentMonth) setSelectedDay(dayNum === selectedDay ? null : dayNum);
                  }}
                  className={`
                    relative min-h-[90px] p-1.5 rounded-xl text-left transition-all duration-150
                    ${isCurrentMonth
                      ? 'hover:bg-[#2a2a4e]/40 cursor-pointer'
                      : 'opacity-30 cursor-default'
                    }
                    ${selected ? 'bg-purple-600/15 ring-1 ring-purple-500/40' : ''}
                  `}
                >
                  {/* Day number */}
                  <span
                    className={`
                      inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium
                      ${todayMark
                        ? 'bg-purple-600 text-white font-bold'
                        : isCurrentMonth
                          ? 'text-gray-300'
                          : 'text-gray-600'
                      }
                    `}
                  >
                    {displayDay}
                  </span>

                  {/* Event pills (max 3 visible) */}
                  <div className="mt-0.5 space-y-0.5">
                    {dayEvents.slice(0, 3).map((ev, idx) => (
                      <div
                        key={ev.id}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium truncate"
                        style={{
                          backgroundColor: `${getEventColor(ev.colorId, idx)}20`,
                          color: getEventColor(ev.colorId, idx),
                          borderLeft: `2px solid ${getEventColor(ev.colorId, idx)}`,
                        }}
                        title={ev.summary}
                      >
                        {!isAllDay(ev.start) && (
                          <span className="opacity-70 shrink-0">{formatTime(ev.start)}</span>
                        )}
                        <span className="truncate">{ev.summary}</span>
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-[10px] text-gray-500 px-1.5">
                        +{dayEvents.length - 3} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {loading && (
            <div className="flex items-center justify-center py-4">
              <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span className="ml-2 text-xs text-gray-500">Loading events...</span>
            </div>
          )}
        </div>

        {/* Sidebar: Selected Day Events — 1 col */}
        <div className="bg-[#1a1a2e]/80 border border-[#2a2a4e]/60 rounded-2xl p-5 backdrop-blur-sm h-fit">
          <h3 className="text-sm font-semibold text-white mb-4">
            {selectedDay
              ? new Date(year, month, selectedDay).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })
              : 'Select a day'}
          </h3>

          {selectedDay && selectedEvents.length === 0 && (
            <div className="text-center py-8">
              <CalendarDays size={32} className="mx-auto text-gray-600 mb-2" />
              <p className="text-sm text-gray-500">No events this day</p>
              <button
                onClick={() => {
                  setAddDate(toLocalDateStr(year, month, selectedDay));
                  setShowAddModal(true);
                }}
                className="mt-3 text-xs text-purple-400 hover:text-purple-300 transition-colors"
              >
                + Add an event
              </button>
            </div>
          )}

          {!selectedDay && (
            <p className="text-sm text-gray-500 py-4">
              Click on a day to see its events.
            </p>
          )}

          <div className="space-y-3">
            {selectedEvents.map((ev, idx) => (
              <div
                key={ev.id}
                className="p-3 rounded-xl border transition-colors"
                style={{
                  backgroundColor: `${getEventColor(ev.colorId, idx)}08`,
                  borderColor: `${getEventColor(ev.colorId, idx)}30`,
                }}
              >
                <div className="flex items-start gap-2">
                  <div
                    className="w-1 h-full min-h-[40px] rounded-full shrink-0 mt-0.5"
                    style={{ backgroundColor: getEventColor(ev.colorId, idx) }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white truncate">{ev.summary}</p>
                    <div className="flex items-center gap-1 mt-1 text-[11px] text-gray-400">
                      <Clock size={10} />
                      <span>
                        {isAllDay(ev.start)
                          ? 'All day'
                          : `${formatTime(ev.start)} – ${formatTime(ev.end)}`}
                      </span>
                    </div>
                    {ev.location && (
                      <div className="flex items-center gap-1 mt-0.5 text-[11px] text-gray-500">
                        <MapPin size={10} />
                        <span className="truncate">{ev.location}</span>
                      </div>
                    )}
                    {ev.description && (
                      <p className="mt-1.5 text-[11px] text-gray-500 line-clamp-2">
                        {ev.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming events summary */}
          {!selectedDay && events.length > 0 && (
            <div className="mt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                Upcoming
              </h4>
              <div className="space-y-2">
                {events
                  .filter((e) => new Date(e.start) >= new Date())
                  .slice(0, 5)
                  .map((ev, idx) => (
                    <div key={ev.id} className="flex items-center gap-2 text-xs">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: getEventColor(ev.colorId, idx) }}
                      />
                      <span className="text-gray-400 shrink-0">
                        {new Date(ev.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      <span className="text-gray-300 truncate">{ev.summary}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <AddEventModal
          defaultDate={addDate}
          onClose={() => setShowAddModal(false)}
          onCreated={() => {
            setShowAddModal(false);
            fetchEvents();
          }}
        />
      )}
    </DashboardLayout>
  );
}

/* ───────────── Add Event Modal ───────────── */
function AddEventModal({
  defaultDate,
  onClose,
  onCreated,
}: {
  defaultDate: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [summary, setSummary] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [allDay, setAllDay] = useState(false);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!summary.trim()) {
      setError('Event title is required');
      return;
    }
    setSaving(true);
    setError('');

    const body: Record<string, unknown> = {
      summary: summary.trim(),
      description: description.trim() || undefined,
      location: location.trim() || undefined,
      allDay,
    };

    if (allDay) {
      body.start = date;
      // All-day end is exclusive in Google Calendar, so +1 day
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      body.end = endDate.toISOString().split('T')[0];
    } else {
      body.start = `${date}T${startTime}:00`;
      body.end = `${date}T${endTime}:00`;
    }

    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.ok) {
        onCreated();
      } else {
        setError(data.error || 'Failed to create event');
      }
    } catch {
      setError('Network error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-[#1a1a2e] border border-[#2a2a4e] rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-white">New Event</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#2a2a4e] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Event Title</label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Meeting with team..."
              className="w-full h-10 px-3 bg-[#0f0a1a] border border-[#2a2a4e] rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-colors"
              autoFocus
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-10 px-3 bg-[#0f0a1a] border border-[#2a2a4e] rounded-xl text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-colors [color-scheme:dark]"
            />
          </div>

          {/* All day toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="w-4 h-4 rounded bg-[#0f0a1a] border-[#2a2a4e] text-purple-600 focus:ring-purple-500/25"
            />
            <span className="text-xs text-gray-400">All day event</span>
          </label>

          {/* Time pickers */}
          {!allDay && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-10 px-3 bg-[#0f0a1a] border border-[#2a2a4e] rounded-xl text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-colors [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-10 px-3 bg-[#0f0a1a] border border-[#2a2a4e] rounded-xl text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-colors [color-scheme:dark]"
                />
              </div>
            </div>
          )}

          {/* Location */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Location (optional)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Office, Zoom link..."
              className="w-full h-10 px-3 bg-[#0f0a1a] border border-[#2a2a4e] rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes..."
              rows={3}
              className="w-full px-3 py-2 bg-[#0f0a1a] border border-[#2a2a4e] rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-colors resize-none"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-xl text-gray-400 hover:text-white hover:bg-[#2a2a4e] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium rounded-xl bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Creating...' : 'Create Event'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

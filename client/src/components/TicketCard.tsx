import { Calendar, AlertCircle } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import type { Ticket, Priority } from '../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick: (t: Ticket) => void;
  isDragging?: boolean;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dot: string }> = {
  urgent: { label: 'Urgent', color: 'var(--urgent)', dot: '#ff4444' },
  high:   { label: 'High',   color: 'var(--high)',   dot: '#ff8c42' },
  medium: { label: 'Medium', color: 'var(--medium)', dot: '#4e9fff' },
  low:    { label: 'Low',    color: 'var(--low)',    dot: '#666' },
};

export function TicketCard({ ticket, onClick, isDragging }: TicketCardProps) {
  const p = PRIORITY_CONFIG[ticket.priority];
  const hasDueDate = !!ticket.due_date;
  const dueDate = hasDueDate ? new Date(ticket.due_date) : null;
  const isOverdue = dueDate && isPast(dueDate) && !isToday(dueDate);
  const isDueToday = dueDate && isToday(dueDate);

  return (
    <div
      onClick={() => !isDragging && onClick(ticket)}
      style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius)',
        padding: '10px 12px',
        border: '1px solid var(--border)',
        transition: 'all 0.15s',
        cursor: isDragging ? 'grabbing' : 'pointer',
        boxShadow: isDragging ? 'var(--shadow)' : 'none',
        userSelect: 'none',
        animation: 'fadeIn 0.15s ease',
      }}
      onMouseEnter={e => {
        if (!isDragging) {
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border2)';
          (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
          (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-sm)';
        }
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLElement).style.transform = 'none';
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
      }}
    >
      {/* Priority bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: p.dot, flexShrink: 0 }} />
        <span style={{ fontSize: '0.7rem', color: p.color, fontFamily: 'var(--font-mono)', fontWeight: 500, letterSpacing: '0.02em' }}>
          {p.label.toUpperCase()}
        </span>
        <div style={{ flex: 1 }} />
        {ticket.priority === 'urgent' && <AlertCircle size={12} color="var(--urgent)" />}
      </div>

      {/* Title */}
      <p style={{ fontSize: '0.88rem', fontWeight: 500, lineHeight: 1.4, marginBottom: ticket.description ? 6 : 0, color: 'var(--text)' }}>
        {ticket.title}
      </p>

      {/* Description preview */}
      {ticket.description && (
        <p style={{ fontSize: '0.78rem', color: 'var(--text3)', marginBottom: 8, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {ticket.description}
        </p>
      )}

      {/* Tags */}
      {ticket.tags.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
          {ticket.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
          {ticket.tags.length > 3 && <span className="tag">+{ticket.tags.length - 3}</span>}
        </div>
      )}

      {/* Footer */}
      {(ticket.assignee || hasDueDate) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          {ticket.assignee && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flex: 1 }}>
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: `hsl(${ticket.assignee.charCodeAt(0) * 7 % 360}, 50%, 35%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.9)',
                flexShrink: 0,
              }}>
                {ticket.assignee.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: '0.76rem', color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 80 }}>
                {ticket.assignee}
              </span>
            </div>
          )}
          {hasDueDate && dueDate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: isOverdue ? 'var(--urgent)' : isDueToday ? 'var(--high)' : 'var(--text3)' }}>
              <Calendar size={11} />
              {isOverdue ? 'Overdue' : isDueToday ? 'Today' : format(dueDate, 'MMM d')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

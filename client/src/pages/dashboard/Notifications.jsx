import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, PageHeader, PageLoader } from '../../components/UI';
import { timeAgo } from '../../utils/format';

export default function Notifications() {
  const { refreshUnread } = useAuth();
  const [items, setItems] = useState(null);

  const load = () => api.get('/notifications').then(({ data }) => { setItems(data.notifications); refreshUnread(); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn) => { try { await fn(); await load(); } catch (err) { toast.error(errMsg(err)); } };

  if (!items) return <PageLoader />;
  return (
    <>
      <PageHeader title="Notifications" subtitle="Booking updates, reviews and alerts."
        action={items.some((n) => !n.readAt) && <button className="btn btn-secondary" onClick={() => act(() => api.patch('/notifications/read-all'))}><CheckCheck className="h-4 w-4" />Mark all read</button>} />
      {items.length === 0 ? <EmptyState icon={Bell} title="You're all caught up" text="New notifications will appear here." /> : (
        <div className="card divide-y divide-slate-100">
          {items.map((n) => (
            <div key={n._id} className={`flex items-start gap-3 p-4 ${n.readAt ? '' : 'bg-brand-50/50'}`}>
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.readAt ? 'bg-slate-200' : 'bg-brand-500'}`} />
              <div className="min-w-0 flex-1">
                {n.link ? <Link to={n.link} onClick={() => !n.readAt && api.patch(`/notifications/${n._id}/read`).then(refreshUnread)} className="text-sm font-medium hover:text-brand-700">{n.message}</Link>
                  : <p className="text-sm font-medium">{n.message}</p>}
                <p className="text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.readAt && <button className="btn btn-ghost btn-sm" onClick={() => act(() => api.patch(`/notifications/${n._id}/read`))}>Mark read</button>}
              <button className="btn btn-ghost btn-sm text-rose-500" onClick={() => act(() => api.delete(`/notifications/${n._id}`))} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

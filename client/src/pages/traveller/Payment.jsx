import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CreditCard, Landmark, ShieldAlert, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { PageHeader, PageLoader, Spinner } from '../../components/UI';
import { date, money } from '../../utils/format';

const METHODS = [
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'netbanking', label: 'Net banking', icon: Landmark },
];

// Step 2: MOCK payment. No real card details are collected or sent anywhere.
export default function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState('card');
  const [loading, setLoading] = useState('');

  useEffect(() => {
    api.get(`/bookings/${id}`).then(({ data }) => {
      if (data.booking.paymentStatus === 'paid') navigate(`/bookings/${id}`, { replace: true });
      setBooking(data.booking);
    }).catch((err) => { toast.error(errMsg(err)); navigate('/bookings'); });
  }, [id, navigate]);

  const pay = async (simulate) => {
    setLoading(simulate || 'ok');
    try {
      await api.post(`/bookings/${id}/pay`, { method, simulate });
      toast.success('Test payment successful!');
      navigate(`/bookings/${id}?paid=1`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading('');
    }
  };

  if (!booking) return <PageLoader />;
  return (
    <>
      <PageHeader title="Payment" subtitle="Step 2 of 2 – secure checkout (test mode)" />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card space-y-5 p-6 xl:col-span-2">
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <p><b>TEST MODE – simulated payment.</b> This is a demo. No real money is charged and no card details are collected or stored.</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {METHODS.map(({ id: m, label, icon: Icon }) => (
              <button key={m} type="button" onClick={() => setMethod(m)}
                className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-sm font-semibold transition ${method === m ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'}`}>
                <Icon className="h-5 w-5" />{label}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            {method === 'card' && <p>Test card <code className="rounded bg-white px-1.5 py-0.5">4242 4242 4242 4242</code> will be used automatically.</p>}
            {method === 'upi' && <p>Test UPI ID <code className="rounded bg-white px-1.5 py-0.5">success@testupi</code> will be used automatically.</p>}
            {method === 'netbanking' && <p>You'll be "redirected" to the Wanderly test bank (simulated).</p>}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button className="btn btn-primary flex-1" disabled={!!loading} onClick={() => pay()}>{loading === 'ok' && <Spinner className="h-4 w-4" />}Pay {money(booking.total)} (test)</button>
            <button className="btn btn-secondary" disabled={!!loading} onClick={() => pay('fail')}>{loading === 'fail' && <Spinner className="h-4 w-4" />}Simulate failed payment</button>
          </div>
          <button className="btn btn-ghost w-full" onClick={() => navigate(`/bookings/${id}`)}>Pay later</button>
        </div>
        <aside className="card h-fit space-y-2 p-5 text-sm">
          <h3 className="mb-2 font-bold">Order summary</h3>
          <div className="flex justify-between"><span className="text-slate-500">Booking ref</span><b>{booking.bookingRef}</b></div>
          <div className="flex justify-between"><span className="text-slate-500">Package</span><span className="text-right">{booking.package?.title}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Date</span><span>{date(booking.travelDate)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Travellers</span><span>{booking.travellers}</span></div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold"><span>Total</span><span>{money(booking.total)}</span></div>
        </aside>
      </div>
    </>
  );
}

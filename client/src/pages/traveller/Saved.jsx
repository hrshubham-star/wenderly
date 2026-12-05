import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { DestinationCard } from '../../components/Cards';
import { EmptyState, PageHeader, PageLoader } from '../../components/UI';

export default function Saved() {
  const { user, setUser } = useAuth();
  const [items, setItems] = useState(null);
  useEffect(() => { api.get('/users/me/saved').then(({ data }) => setItems(data.destinations)); }, []);

  const unsave = async (id) => {
    try {
      const { data } = await api.post(`/users/me/saved/${id}`);
      setItems(items.filter((d) => d._id !== id));
      setUser({ ...user, savedDestinations: data.savedDestinations });
      toast.success('Removed from saved');
    } catch (err) { toast.error(errMsg(err)); }
  };

  if (!items) return <PageLoader />;
  return (
    <>
      <PageHeader title="Saved places" subtitle="Destinations you're dreaming about." />
      {items.length === 0 ? (
        <EmptyState icon={Heart} title="Nothing saved yet" text="Tap “Save destination” on any destination page." action={<Link to="/destinations" className="btn btn-primary">Explore destinations</Link>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((d) => (
            <div key={d._id} className="relative">
              <DestinationCard d={d} />
              <button onClick={() => unsave(d._id)} className="absolute right-3 top-3 rounded-full bg-white p-2 shadow" aria-label="Unsave"><Heart className="h-4 w-4 fill-rose-500 text-rose-500" /></button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

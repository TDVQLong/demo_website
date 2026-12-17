import { useEffect, useState } from 'react';
import { Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import { api, getErrorMessage } from '../../api/client';
import type { Destination } from '../../types';

const EMPTY_DEST = {
  name: '',
  region: 'Miền Trung',
  description: '',
  imageUrl: '',
  isActive: true,
};

export function AdminDestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_DEST);
  const [notice, setNotice] = useState('');

  const load = async () => {
    const res = await api.get<Destination[]>('/destinations', { params: { includeInactive: true } });
    setItems(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/destinations/${editingId}`, form);
        setNotice(`Đã cập nhật điểm đến "${form.name}".`);
      } else {
        await api.post('/destinations', form);
        setNotice(`Đã thêm điểm đến "${form.name}".`);
      }
      setEditingId(null);
      setForm(EMPTY_DEST);
      load();
    } catch (err) {
      setNotice(getErrorMessage(err));
    }
  };

  const handleEdit = (d: Destination) => {
    setEditingId(d.id);
    setForm({
      name: d.name,
      region: d.region,
      description: d.description || '',
      imageUrl: d.imageUrl || '',
      isActive: d.isActive,
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Xác nhận xóa điểm đến này?')) return;
    try {
      await api.delete(`/destinations/${id}`);
      setNotice('Đã xóa điểm đến.');
      load();
    } catch (err) {
      setNotice(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Quản lý Điểm đến</h1>
        <p className="text-sm text-slate-500">Tổng số {items.length} điểm đến (đồng bộ trực tiếp với bộ lọc tìm kiếm &amp; Chatbot tư vấn)</p>
      </div>

      {notice && <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-sm font-medium">{notice}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          required
          placeholder="Tên điểm đến (VD: Quy Nhơn)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <select
          value={form.region}
          onChange={(e) => setForm({ ...form, region: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        >
          <option value="Miền Bắc">Miền Bắc</option>
          <option value="Miền Trung">Miền Trung</option>
          <option value="Miền Nam">Miền Nam</option>
        </select>
        <input
          placeholder="URL ảnh đại diện (tùy chọn)"
          value={form.imageUrl}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Mô tả ngắn về điểm đến..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm md:col-span-2"
        />
        <div className="flex items-center justify-end gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 mr-auto">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Hiển thị
          </label>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_DEST); }} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold">
              Hủy
            </button>
          )}
          <button type="submit" className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> {editingId ? 'Cập nhật' : 'Thêm điểm đến'}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Điểm đến</th>
              <th className="px-4 py-3">Khu vực</th>
              <th className="px-4 py-3">Số tour</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-600" /> {d.name}
                  </div>
                  <div className="text-xs text-slate-500 max-w-md truncate">{d.description || '—'}</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{d.region}</td>
                <td className="px-4 py-3 font-semibold">{d.tourCount} tour</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${d.isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {d.isActive ? 'Hoạt động' : 'Đang ẩn'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                  <button onClick={() => handleEdit(d)} className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold inline-flex items-center gap-1">
                    <Edit3 className="w-3.5 h-3.5" /> Sửa
                  </button>
                  <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="Xóa">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

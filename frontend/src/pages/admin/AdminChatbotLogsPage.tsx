import { useEffect, useState } from 'react';
import { Bot, MessageSquare, RefreshCw, Search, Sparkles } from 'lucide-react';
import { api } from '../../api/client';
import type { ChatbotAdminStats } from '../../types';

export function AdminChatbotLogsPage() {
  const [stats, setStats] = useState<ChatbotAdminStats | null>(null);
  const [intent, setIntent] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ChatbotAdminStats>('/chatbot/admin/logs', {
        params: {
          intent: intent || undefined,
          keyword: keyword || undefined,
          limit: 80,
        },
      });
      setStats(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [intent, keyword]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Nhật ký &amp; Thống kê Chatbot Tư vấn</h1>
          <p className="text-sm text-slate-500">Theo dõi câu hỏi thực tế của khách hàng, ý định (Intent) và thực thể nhận diện</p>
        </div>
        <button onClick={load} className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" /> Làm mới
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center"><Bot className="w-5 h-5" /></div>
            <div>
              <div className="text-xs text-slate-500">Tổng phiên hội thoại</div>
              <div className="text-xl font-extrabold text-slate-900">{stats.totalSessions}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><MessageSquare className="w-5 h-5" /></div>
            <div>
              <div className="text-xs text-slate-500">Tổng lượt hỏi khách hàng</div>
              <div className="text-xl font-extrabold text-slate-900">{stats.totalUserMessages}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><Sparkles className="w-5 h-5" /></div>
            <div>
              <div className="text-xs text-slate-500">Số nhóm ý định đã nhận diện</div>
              <div className="text-xl font-extrabold text-slate-900">{stats.intentStats.length}</div>
            </div>
          </div>
        </div>
      )}

      {stats && stats.intentStats.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-bold text-slate-500 uppercase mb-2.5">Phân bố ý định (Intent)</div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setIntent('')}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                intent === '' ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Tất cả ({stats.totalUserMessages})
            </button>
            {stats.intentStats.map((item) => (
              <button
                key={item.intent}
                onClick={() => setIntent(item.intent)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                  intent === item.intent ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.intent} ({item.count})
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tìm theo nội dung câu hỏi hoặc câu trả lời..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-slate-400 text-sm">Đang tải nhật ký Chatbot...</div>
        ) : !stats || stats.recentLogs.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">Chưa có lịch sử hội thoại nào khớp bộ lọc.</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Câu hỏi của khách</th>
                <th className="px-4 py-3">Ý định (Intent)</th>
                <th className="px-4 py-3">Thực thể trích xuất</th>
                <th className="px-4 py-3 text-right">Tour gợi ý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 align-top">
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{log.userMessage}</div>
                    <div className="text-xs text-slate-500 mt-1 line-clamp-2">{log.botReply.replace(/\*\*/g, '')}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-sky-50 text-sky-700">
                      {log.detectedIntent || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-600 max-w-xs break-all">
                    {log.extractedEntitiesJson || '{}'}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">
                    {log.recommendedCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

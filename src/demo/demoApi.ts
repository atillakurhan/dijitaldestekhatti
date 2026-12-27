/**
 * Tanıtım sürümünün sunucusu: aynı uç noktaları tarayıcı içinde, örnek kayıtlarla yanıtlar.
 * Hiçbir bilgi dışarı gönderilmez, sekme kapanınca yapılan değişiklikler silinir.
 */
import ornekler from '../../server/ornekler.json';

type Row = Record<string, any> & { id: number };
type Db = { volunteers: Row[]; requests: Row[]; announcements: Row[]; feedbacks: Row[]; session: number | null };

const STORE = 'dydh-tanitim';
const ADMIN_ID = 100;
const HOUR = 3_600_000;
const CITY: Record<string, [number, number]> = {
  İstanbul: [41.03, 29.0],
  Ankara: [39.93, 32.85],
  İzmir: [38.42, 27.14],
  Bursa: [40.19, 29.06],
  Antalya: [36.89, 30.71],
};

const iso = (msAgo: number) => new Date(Date.now() - msAgo).toISOString();
const day = (value: string) => value.slice(0, 10).split('-').reverse().join('.');

function initialDb(): Db {
  const volunteers: Row[] = ornekler.volunteers.map((v, i) => ({
    id: i + 1,
    name: v.name,
    email: v.email,
    phone: v.phone,
    skills: v.skills,
    availabilityStatus: i % 3 === 0 ? 'available' : v.status,
    isActive: true,
    isApproved: i < 18 ? 1 : 0, // son ikisi onay bekliyor
    isAdmin: 0,
    createdAt: iso((i + 2) * 30 * HOUR),
  }));
  volunteers.push({
    id: ADMIN_ID, name: 'Deniz Yalın', email: 'deniz.yalin@example.com', phone: '0555 000 00 50',
    skills: ['technical_repair', 'companionship'], availabilityStatus: 'available',
    isActive: true, isApproved: 1, isAdmin: 1, createdAt: iso(60 * 24 * HOUR),
  });

  const requests: Row[] = ornekler.requests.map((r, i) => {
    const [lat, lng] = CITY[r.city] ?? CITY['İstanbul'];
    return {
      ...r,
      id: i + 1,
      createdAt: iso((i * i * 0.45 + 0.6) * HOUR),
      location: {
        lat: lat + Math.sin(i * 7) * 0.05,
        lng: lng + Math.cos(i * 5) * 0.05,
        city: r.city, district: r.district, neighborhood: r.neighborhood, street: r.street, apartmentNo: r.apartmentNo,
        address: [r.city, r.district, r.neighborhood, r.street, `No: ${r.apartmentNo}`].join(', '),
      },
    };
  });

  return {
    volunteers,
    requests,
    announcements: ornekler.announcements.map((a, i) => ({ ...a, id: i + 1, createdAt: day(iso(i * 26 * HOUR)) })),
    feedbacks: [
      { id: 1, name: 'Nermin', message: 'Yazılar büyük, tek başıma kullanabildim.', rating: 5, createdAt: iso(20 * HOUR) },
      { id: 2, name: 'Hasan', message: 'Tabletimi kurmaya gelen genç çok sabırlıydı.', rating: 5, createdAt: iso(70 * HOUR) },
      { id: 3, message: 'Sesli okuma biraz daha yavaş olabilir.', rating: 4, createdAt: iso(120 * HOUR) },
    ],
    session: null,
  };
}

let db: Db = (() => {
  try {
    const saved = sessionStorage.getItem(STORE);
    if (saved) return JSON.parse(saved);
  } catch { /* depolama kapalıysa bellekte devam edilir */ }
  return initialDb();
})();

const save = () => {
  try { sessionStorage.setItem(STORE, JSON.stringify(db)); } catch { /* bellekte kalır */ }
};

export function enterAsVolunteer() {
  db.session = ADMIN_ID;
  save();
}

const nextId = (rows: Row[]) => Math.max(0, ...rows.map((r) => r.id)) + 1;

function timeAgo(createdAt: string) {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(createdAt)) / 60_000));
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dakika önce`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} saat önce`;
  return `${Math.floor(minutes / 1440)} gün önce`;
}

const count = (rows: Row[], key: (row: Row) => string) => {
  const map = new Map<string, number>();
  rows.forEach((row) => map.set(key(row), (map.get(key(row)) ?? 0) + 1));
  return [...map].map(([name, value]) => ({ name, value }));
};

const STATUS: Record<string, string> = { pending: 'Bekliyor', in_progress: 'Devam Ediyor', accepted: 'Kabul Edildi' };
const AVAILABILITY: Record<string, string> = { available: 'Müsait', busy: 'Meşgul', offline: 'Çevrimdışı' };

function stats(period: string) {
  const span = ({ day: 1, week: 7 } as Record<string, number>)[period] ?? 30;
  const rows = db.requests.filter((r) => Date.parse(r.createdAt) >= Date.now() - span * 24 * HOUR);
  const approved = db.volunteers.filter((v) => v.isApproved);
  const by = (status: string) => rows.filter((r) => r.status === status).length;
  return {
    period,
    summary: {
      totalRequests: rows.length,
      pendingRequests: by('pending'),
      completedRequests: by('accepted'),
      inProgressRequests: by('in_progress'),
      highPriorityRequests: rows.filter((r) => r.priority === 'Yüksek').length,
    },
    requests: {
      byStatus: count(rows, (r) => STATUS[r.status] ?? r.status),
      byType: count(rows, (r) => r.type),
      byPriority: count(rows, (r) => r.priority),
      daily: count(rows, (r) => r.createdAt.slice(0, 10))
        .map(({ name, value }) => ({ date: name, count: value }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      byCity: count(rows, (r) => r.location?.city || r.city || 'Diğer').sort((a, b) => b.value - a.value),
    },
    volunteers: {
      total: db.volunteers.length,
      active: approved.length,
      pending: db.volunteers.length - approved.length,
      byStatus: count(db.volunteers, (v) => (v.isApproved ? AVAILABILITY[v.availabilityStatus] : 'Onay bekliyor')),
      topPerformers: approved
        .map((v) => {
          const own = rows.filter((r) => r.assignedTo === v.id);
          return { id: v.id, name: v.name, email: v.email, totalRequests: own.length, completedRequests: own.filter((r) => r.status === 'accepted').length };
        })
        .sort((a, b) => b.totalRequests - a.totalRequests || b.completedRequests - a.completedRequests)
        .slice(0, 10),
    },
  };
}

const fail = (message: string): never => { throw new Error(message); };

export async function demoRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  const method = options?.method ?? 'GET';
  const body = options?.body ? JSON.parse(String(options.body)) : {};
  const [path, search = ''] = endpoint.split('?');
  const [root, a, b] = path.replace(/^\//, '').split('/');
  const me = db.volunteers.find((v) => v.id === db.session) ?? null;

  const result = (() => {
    if (root === 'volunteers') {
      if (a === 'me') {
        if (method === 'PATCH' && me) me.preferredLanguage = body.preferredLanguage;
        return me;
      }
      if (a === 'login') return fail('Bu sürümde hesap açılmıyor, örnek gönüllüyle devam edebilirsin.');
      if (a === 'logout') { db.session = null; return { message: 'Çıkış yapıldı' }; }
      if (method === 'GET') return db.volunteers.filter((v) => v.isApproved);
      if (method === 'PUT') {
        const row = db.volunteers.find((v) => v.id === Number(a)) ?? fail('Gönüllü bulunamadı');
        const { password: _password, ...rest } = body;
        return Object.assign(row, rest);
      }
      return fail('Bu sürümde başvuru alınmıyor.');
    }

    if (root === 'requests') {
      if (method === 'GET') {
        return [...db.requests]
          .sort((x, y) => y.createdAt.localeCompare(x.createdAt))
          .map((r) => ({ ...r, time: timeAgo(r.createdAt) }));
      }
      if (method === 'POST') {
        const row = { ...body, id: nextId(db.requests), status: 'pending', createdAt: iso(0), time: 'Az önce' };
        db.requests.push(row);
        return row;
      }
      if (method === 'DELETE') db.requests = db.requests.filter((r) => r.id !== Number(a));
      else Object.assign(db.requests.find((r) => r.id === Number(a)) ?? fail('Talep bulunamadı'), body);
      return { success: true };
    }

    if (root === 'announcements' || root === 'feedbacks') {
      const rows = db[root];
      if (method === 'GET') return rows;
      if (method === 'POST') {
        const row = { ...body, id: nextId(rows), createdBy: me?.id, createdAt: root === 'feedbacks' ? iso(0) : day(iso(0)) };
        rows.unshift(row);
        return row;
      }
      if (method === 'PUT') return Object.assign(rows.find((r) => r.id === Number(a)) ?? fail('Kayıt bulunamadı'), body);
      db[root] = rows.filter((r) => r.id !== Number(a));
      return { success: true };
    }

    if (root === 'admin') {
      if (a === 'stats') return stats(new URLSearchParams(search).get('period') ?? 'month');
      if (a === 'all-volunteers') return db.volunteers;
      if (a === 'pending-volunteers') return db.volunteers.filter((v) => !v.isApproved);
      const row = db.volunteers.find((v) => v.id === Number(b)) ?? fail('Gönüllü bulunamadı');
      if (a === 'approve-volunteer') row.isApproved = 1;
      if (a === 'reject-volunteer') db.volunteers = db.volunteers.filter((v) => v !== row);
      if (a === 'toggle-admin') {
        if (row.id === me?.id) fail('Kendi admin yetkinizi kaldıramazsınız');
        row.isAdmin = body.isAdmin ? 1 : 0;
      }
      return { success: true, message: 'Güncellendi' };
    }
    return fail('Bilinmeyen istek');
  })();

  save();
  return structuredClone(result) as T;
}

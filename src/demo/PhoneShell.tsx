import { useRef, useState } from 'react';
import { HeartHandshake, User, Users } from 'lucide-react';

const VIEWS = [
  { id: 'yasli', label: 'Yaşlı ekranı', icon: User, hash: '#/', text: 'Hesap açmadan kullanılır. Büyük düğmeler, sesli okuma ve tek dokunuşla 112.' },
  { id: 'gonullu', label: 'Gönüllü paneli', icon: Users, hash: '#/volunteer/dashboard', text: 'Talepleri listede ya da haritada gör, sana uygun olanı üstlen.' },
];

/** Geniş ekranda uygulamayı telefon çerçevesi içinde gösterir. */
const PhoneShell = () => {
  const [view, setView] = useState(VIEWS[0]);
  const frame = useRef<HTMLIFrameElement>(null);
  const src = (hash: string, rol: string) => `${import.meta.env.BASE_URL}?ekran=${rol}${hash}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50 px-10 py-8">
      <div className="grid w-full max-w-5xl grid-cols-[1fr_auto] items-center gap-16">
        <div className="max-w-md">
          <HeartHandshake className="mb-5 h-14 w-14 text-blue-600" strokeWidth={1.6} />
          <h1 className="text-5xl font-bold leading-tight text-gray-900">Dijital Destek Hattı</h1>
          <p className="mt-4 text-xl leading-relaxed text-gray-600">
            50 yaş üstünün tek tuşla yardım istediği, taleplerin gönüllü gençlere ulaştığı mobil uygulama.
          </p>
          <div className="mt-8 space-y-3" role="tablist" aria-label="Görünüm">
            {VIEWS.map((v) => {
              const active = v.id === view.id;
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setView(v);
                    if (frame.current) frame.current.src = src(v.hash, v.id);
                  }}
                  className={`flex w-full items-start gap-4 rounded-2xl p-4 text-left transition-colors ${active ? 'bg-blue-600 text-white' : 'bg-white text-gray-800 ring-1 ring-gray-200 hover:bg-blue-50'}`}
                >
                  <Icon className="mt-0.5 h-6 w-6 flex-shrink-0" />
                  <span>
                    <span className="block text-lg font-semibold">{v.label}</span>
                    <span className={`block text-sm ${active ? 'text-blue-50' : 'text-gray-600'}`}>{v.text}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-6 text-sm text-gray-500">
            Kişiler ve talepler örnektir. Acil durumda 112'yi ara. Geliştiren{' '}
            <a className="font-semibold text-blue-700 hover:underline" href="https://atillakurhan.com">Atilla Kurhan</a>
          </p>
        </div>
        <div className="rounded-[3rem] bg-gray-900 p-3 shadow-2xl">
          <iframe
            ref={frame}
            title="Dijital Destek Hattı uygulaması"
            src={src(VIEWS[0].hash, 'yasli')}
            allow="microphone"
            className="block h-[min(800px,calc(100vh-5.5rem))] w-[380px] rounded-[2.3rem] bg-white"
          />
        </div>
      </div>
    </div>
  );
};

export default PhoneShell;

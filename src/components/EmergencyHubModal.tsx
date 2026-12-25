import React, { useState } from 'react';
import {
  X,
  Phone,
  ShieldAlert,
  Hospital,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Navigation,
  HeartPulse,
  CloudRain,
  MapPin,
} from 'lucide-react';
import { Language } from '../types/sindu';
import { formatAdAndBs } from '../utils/bsDate';

interface EmergencyHubModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

interface EmergencyContact {
  id: string;
  titleEn: string;
  titleNe: string;
  subtitleEn: string;
  subtitleNe: string;
  phone: string;
  category: 'emergency' | 'hospital' | 'rescue';
  area: string;
}

interface HighwayAlert {
  id: string;
  corridorEn: string;
  corridorNe: string;
  segmentEn: string;
  segmentNe: string;
  status: 'open' | 'caution' | 'restricted';
  noteEn: string;
  noteNe: string;
  travelTime: string;
}

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'police',
    titleEn: 'Nepal Police Emergency',
    titleNe: 'नेपाल प्रहरी आपतकालीन',
    subtitleEn: '24/7 dispatch & highway patrol',
    subtitleNe: '२४ सै घण्टा प्रहरी र राजमार्ग गस्ती',
    phone: '100',
    category: 'emergency',
    area: 'All Nepal',
  },
  {
    id: 'ambulance',
    titleEn: 'Ambulance Hotline',
    titleNe: 'एम्बुलेन्स हटलाइन',
    subtitleEn: 'Medical emergency dispatch',
    subtitleNe: 'आकस्मिक चिकित्सा सेवा',
    phone: '102',
    category: 'emergency',
    area: 'All Nepal',
  },
  {
    id: 'fire',
    titleEn: 'Fire & Rescue',
    titleNe: 'दमकल तथा उद्धार',
    subtitleEn: 'Fire & landslide response',
    subtitleNe: 'आगलागी तथा पहिरो उद्धार',
    phone: '101',
    category: 'emergency',
    area: 'All Nepal',
  },
  {
    id: 'chautara-hosp',
    titleEn: 'Chautara District Hospital',
    titleNe: 'चौतारा जिल्ला अस्पताल',
    subtitleEn: 'Emergency ward, maternity & lab',
    subtitleNe: 'आकस्मिक कक्ष, प्रसूति र ल्याब',
    phone: '011-620118',
    category: 'hospital',
    area: 'Chautara',
  },
  {
    id: 'melamchi-phc',
    titleEn: 'Melamchi Primary Health Center',
    titleNe: 'मेलम्ची प्राथमिक स्वास्थ्य केन्द्र',
    subtitleEn: 'Trauma stabilization & 24h nursing',
    subtitleNe: 'प्राथमिक उपचार तथा २४ घण्टा नर्सिङ',
    phone: '011-401040',
    category: 'hospital',
    area: 'Melamchi',
  },
  {
    id: 'bahrabise-hosp',
    titleEn: 'Bahrabise Primary Hospital',
    titleNe: 'बाह्रबिसे प्राथमिक अस्पताल',
    subtitleEn: 'Araniko corridor emergency unit',
    subtitleNe: 'अरनिको करिडोर आकस्मिक सेवा',
    phone: '011-489108',
    category: 'hospital',
    area: 'Bahrabise',
  },
  {
    id: 'redcross',
    titleEn: 'Nepal Red Cross Sindhupalchok',
    titleNe: 'नेपाल रेडक्रस सिन्धुपाल्चोक',
    subtitleEn: 'Blood bank & disaster relief',
    subtitleNe: 'रक्तसञ्चार र विपद् राहत',
    phone: '011-620144',
    category: 'rescue',
    area: 'Chautara',
  },
  {
    id: 'tourist-police',
    titleEn: 'Tourist Police Helpline',
    titleNe: 'पर्यटक प्रहरी हेल्पलाइन',
    subtitleEn: 'Helambu & Bhotekoshi travelers',
    subtitleNe: 'हेलम्बु र भोटेकोशी यात्रु सहायता',
    phone: '1144',
    category: 'rescue',
    area: 'Sindhupalchok',
  },
];

export const HIGHWAY_ALERTS: HighwayAlert[] = [
  {
    id: 'araniko',
    corridorEn: 'Araniko Highway',
    corridorNe: 'अरनिको राजमार्ग',
    segmentEn: 'Dolalghat → Khadichaur → Bahrabise',
    segmentNe: 'दोलालघाट → खाडीचौर → बाह्रबिसे',
    status: 'open',
    noteEn: 'Clear for buses, jeeps & cargo. Expect light morning mist near Dolalghat.',
    noteNe: 'बस, जीप र मालवाहक सवारीका लागि खुला। दोलालघाट आसपास बिहान हल्का कुहिरो।',
    travelTime: '2h 15m',
  },
  {
    id: 'melamchi-helambu',
    corridorEn: 'Melamchi – Helambu Road',
    corridorNe: 'मेलम्ची – हेलम्बु सडक',
    segmentEn: 'Zero Kilo → Melamchi → Chanaute → Tarkeghyang',
    segmentNe: 'जिरोकिलो → मेलम्ची → चनौटे → तार्केघ्याङ',
    status: 'caution',
    noteEn: 'Gravel repairs along Chanaute riverbed. 4WD recommended past Kiul.',
    noteNe: 'चनौटे खोला किनारमा ग्राभेल मर्मत जारी। किउल माथि फोर-ह्विल गाडी उपयुक्त।',
    travelTime: '3h 10m',
  },
  {
    id: 'chautara-dolalghat',
    corridorEn: 'Chautara – Dolalghat Link',
    corridorNe: 'चौतारा – दोलालघाट मार्ग',
    segmentEn: 'Bandeu → Chautara → Sanga Chowk',
    segmentNe: 'बन्देउ → चौतारा → साँगाचोक',
    status: 'open',
    noteEn: 'Blacktopped & operating normally. Regular local bus departures every 30 min.',
    noteNe: 'कालोपत्रे र नियमित सञ्चालन। हरेक ३० मिनेटमा स्थानीय बस उपलब्ध।',
    travelTime: '1h 10m',
  },
  {
    id: 'tatopani',
    corridorEn: 'Bhotekoshi – Tatopani Route',
    corridorNe: 'भोटेकोशी – तातोपानी मार्ग',
    segmentEn: 'Bahrabise → Larcha → Tatopani Border',
    segmentNe: 'बाह्रबिसे → लार्चा → तातोपानी नाका',
    status: 'restricted',
    noteEn: 'One-lane alternating flow near Larcha bridge during daytime maintenance.',
    noteNe: 'लार्चा पुल आसपास दिउँसो मर्मत कार्यका कारण एकतर्फी आवागमन।',
    travelTime: '1h 40m',
  },
];

export const EmergencyHubModal: React.FC<EmergencyHubModalProps> = ({ open, onClose, lang }) => {
  const [tab, setTab] = useState<'highways' | 'hospitals' | 'all'>('highways');
  const ne = lang === 'ne';

  if (!open) return null;

  const statusConfig = {
    open: {
      label: ne ? 'खुला' : 'Open',
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
    caution: {
      label: ne ? 'सतर्कता' : 'Caution',
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
      icon: AlertTriangle,
      dot: 'bg-amber-500',
    },
    restricted: {
      label: ne ? 'एकतर्फी' : 'One-Lane',
      badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
      icon: CloudRain,
      dot: 'bg-rose-500',
    },
  };

  const filteredContacts =
    tab === 'hospitals'
      ? EMERGENCY_CONTACTS.filter((c) => c.category === 'hospital' || c.category === 'rescue')
      : EMERGENCY_CONTACTS;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2744]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#0D1A2B] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#0F2744] px-5 py-4 text-white dark:border-slate-700">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-300">
              <ShieldAlert className="h-4 w-4" />
              <span>{ne ? 'सिन्धुपाल्चोक सहायता केन्द्र' : 'Sindhupalchok Safety Hub'}</span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold tracking-tight sm:text-xl">
              {ne
                ? 'आपतकालीन नम्बर, अस्पताल र राजमार्ग अवस्था'
                : 'Emergency, Hospitals & Highway Alerts'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">{formatAdAndBs(new Date(), lang)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ne ? 'बन्द गर्नुहोस्' : 'Close'}
            className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Emergency Strip */}
        <div className="grid grid-cols-3 gap-2 border-b border-slate-200 bg-rose-50/70 px-4 py-3 dark:border-slate-800 dark:bg-rose-950/25">
          {[
            { num: '100', label: ne ? 'प्रहरी' : 'Police', icon: ShieldAlert },
            { num: '102', label: ne ? 'एम्बुलेन्स' : 'Ambulance', icon: HeartPulse },
            { num: '101', label: ne ? 'दमकल' : 'Fire', icon: Flame },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.num}
                href={`tel:${item.num}`}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-2 py-2.5 text-center transition hover:border-rose-400 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-[#13253B] dark:hover:bg-rose-950/40"
              >
                <Icon className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="text-left leading-tight">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.label}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {item.num}
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 px-5 py-2.5 dark:border-slate-800">
          {[
            { id: 'highways' as const, label: ne ? 'राजमार्ग अवस्था' : 'Highway Alerts' },
            { id: 'hospitals' as const, label: ne ? 'अस्पताल र उद्धार' : 'Hospitals & Rescue' },
            { id: 'all' as const, label: ne ? 'सबै नम्बर' : 'All Contacts' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[#0F2744] text-white dark:bg-[#F97316]'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {tab === 'highways' ? (
            <>
              <div className="flex items-start gap-2 rounded-2xl bg-sky-50 p-3 text-xs text-sky-900 dark:bg-sky-950/35 dark:text-sky-200">
                <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>
                  {ne
                    ? 'यात्रा गर्नु अघि स्थानीय अवस्था र मौसम पुष्टि गर्नुहोस्। आकस्मिक अवरोधमा १०० मा कल गर्नुहोस्।'
                    : 'Advisory summary based on regional Sindhupalchok road corridors. Verify monsoon conditions before night travel or dial 100.'}
                </span>
              </div>
              {HIGHWAY_ALERTS.map((road) => {
                const cfg = statusConfig[road.status];
                const StatusIcon = cfg.icon;
                return (
                  <div
                    key={road.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#13253B]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {ne ? road.corridorNe : road.corridorEn}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${cfg.badge}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {cfg.label}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {ne ? road.segmentNe : road.segmentEn}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {road.travelTime}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {ne ? road.noteNe : road.noteEn}
                    </p>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#13253B]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {contact.category === 'hospital' ? (
                          <Hospital className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5 text-orange-500" />
                        )}
                        {contact.area}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                      {ne ? contact.titleNe : contact.titleEn}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {ne ? contact.subtitleNe : contact.subtitleEn}
                    </p>
                  </div>
                  <a
                    href={`tel:${contact.phone}`}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2744] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1B3A63] dark:bg-[#F97316] dark:hover:bg-orange-600"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {contact.phone}
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

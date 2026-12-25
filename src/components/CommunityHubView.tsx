import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Droplets,
  Megaphone,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CommunityPost,
  CommunityPostType,
  Language,
} from '../types/sindu';

interface CommunityHubViewProps {
  lang: Language;
  posts: CommunityPost[];
  currentUserId: string | null;
  currentUserName: string;
  isAdmin: boolean;
  onCreatePost: (post: Omit<CommunityPost, 'id' | 'ownerId' | 'resolved' | 'timestamp'>) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  onToggleResolved: (id: string, nextResolved: boolean) => Promise<void>;
}

const BLOOD_GROUPS: Array<'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-'> = [
  'O+',
  'O-',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
];

type HubTab = 'blood' | 'ward_notice' | 'event' | 'lost_found';

export const CommunityHubView: React.FC<CommunityHubViewProps> = ({
  lang,
  posts,
  currentUserId,
  currentUserName,
  isAdmin,
  onCreatePost,
  onDeletePost,
  onToggleResolved,
}) => {
  const ne = lang === 'ne';
  const [activeTab, setActiveTab] = useState<HubTab>('blood');
  const [bloodFilter, setBloodFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);

  const [postType, setPostType] = useState<CommunityPostType>('blood_request');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [location, setLocation] = useState('Melamchi Bazar');
  const [contactName, setContactName] = useState(currentUserName || '');
  const [contactPhone, setContactPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState<NonNullable<CommunityPost['bloodGroup']>>('O+');
  const [urgency, setUrgency] = useState<NonNullable<CommunityPost['urgency']>>('urgent');
  const [eventDate, setEventDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const tabCounts = useMemo(() => {
    return {
      blood: posts.filter((p) => p.type === 'blood_request' || p.type === 'donor').length,
      ward_notice: posts.filter((p) => p.type === 'ward_notice').length,
      event: posts.filter((p) => p.type === 'event').length,
      lost_found: posts.filter((p) => p.type === 'lost_found').length,
    };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTab =
        activeTab === 'blood'
          ? post.type === 'blood_request' || post.type === 'donor'
          : post.type === activeTab;
      if (!matchesTab) return false;
      if (activeTab === 'blood' && bloodFilter !== 'ALL' && post.bloodGroup !== bloodFilter) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.location.toLowerCase().includes(q) ||
        post.contactName.toLowerCase().includes(q)
      );
    });
  }, [activeTab, bloodFilter, posts, search]);

  const openComposerForTab = (tab: HubTab) => {
    if (tab === 'blood') setPostType('blood_request');
    else setPostType(tab);
    setContactName((prev) => prev || currentUserName || '');
    setComposerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !contactName.trim()) return;
    setSubmitting(true);
    try {
      await onCreatePost({
        type: postType,
        title: title.trim(),
        body: body.trim(),
        location: location.trim() || 'Sindhupalchok',
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        ...(postType === 'blood_request' || postType === 'donor' ? { bloodGroup, urgency } : {}),
        ...(postType === 'ward_notice' ? { urgency } : {}),
        ...(postType === 'event' && eventDate.trim() ? { eventDate: eventDate.trim() } : {}),
      });
      setTitle('');
      setBody('');
      setEventDate('');
      setComposerOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const typeBadge = (post: CommunityPost) => {
    switch (post.type) {
      case 'blood_request':
        return {
          label: ne ? 'आकस्मिक रगत' : 'Urgent Request',
          cls:
            post.urgency === 'critical'
              ? 'bg-rose-600 text-white'
              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
        };
      case 'donor':
        return {
          label: ne ? 'रक्तदाता' : 'Donor Available',
          cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
        };
      case 'ward_notice':
        return {
          label: ne ? 'वडा सूचना' : 'Ward Notice',
          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
        };
      case 'event':
        return {
          label: ne ? 'स्थानीय कार्यक्रम' : 'Local Event',
          cls: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
        };
      default:
        return {
          label: ne ? 'हराएको / भेटिएको' : 'Lost & Found',
          cls: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
        };
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          {
            id: 'blood' as HubTab,
            label: ne ? 'रक्तदाता र माग' : 'Blood Donors',
            icon: Droplets,
            count: tabCounts.blood,
            activeCls: 'bg-rose-600 text-white border-rose-600',
          },
          {
            id: 'ward_notice' as HubTab,
            label: ne ? 'वडा सूचना' : 'Ward Notices',
            icon: Megaphone,
            count: tabCounts.ward_notice,
            activeCls: 'bg-amber-600 text-white border-amber-600',
          },
          {
            id: 'event' as HubTab,
            label: ne ? 'कार्यक्रम' : 'Local Events',
            icon: CalendarDays,
            count: tabCounts.event,
            activeCls: 'bg-sky-600 text-white border-sky-600',
          },
          {
            id: 'lost_found' as HubTab,
            label: ne ? 'हराएको/भेटिएको' : 'Lost & Found',
            icon: Search,
            count: tabCounts.lost_found,
            activeCls: 'bg-violet-600 text-white border-violet-600',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                active
                  ? tab.activeCls
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold truncate">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </span>
              <span
                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ne ? 'सूचना, स्थान वा रगत समूह खोज्नुहोस्...' : 'Search notices, locations, contacts...'}
            className="w-full h-9 pl-8 pr-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500"
          />
        </div>
        <button
          type="button"
          onClick={() => openComposerForTab(activeTab)}
          className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          {ne ? 'नयाँ सूचना पोस्ट गर्नुहोस्' : 'Post to Board'}
        </button>
      </div>

      {activeTab === 'blood' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setBloodFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 border transition-colors ${
              bloodFilter === 'ALL'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {ne ? 'सबै' : 'All'}
          </button>
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => setBloodFilter(bg)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 border transition-colors ${
                bloodFilter === bg
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-rose-50/70 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30 hover:bg-rose-100'
              }`}
            >
              {bg}
            </button>
          ))}
        </div>
      )}

      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {ne ? 'समुदाय बोर्डमा नयाँ पोस्ट थप्नुहोस्' : 'Publish to Community Board'}
            </h3>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={postType}
              onChange={(e) => setPostType(e.target.value as CommunityPostType)}
              className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            >
              <option value="blood_request">{ne ? 'आकस्मिक रगत माग' : 'Urgent Blood Request'}</option>
              <option value="donor">{ne ? 'रक्तदाता दर्ता' : 'Register as Blood Donor'}</option>
              <option value="ward_notice">{ne ? 'वडा सूचना' : 'Ward Notice'}</option>
              <option value="event">{ne ? 'स्थानीय कार्यक्रम' : 'Local Event'}</option>
              <option value="lost_found">{ne ? 'हराएको / भेटिएको' : 'Lost & Found'}</option>
            </select>
            {(postType === 'blood_request' || postType === 'donor') && (
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as NonNullable<CommunityPost['bloodGroup']>)}
                className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-rose-600"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            )}
            {(postType === 'blood_request' || postType === 'ward_notice') && (
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as NonNullable<CommunityPost['urgency']>)}
                className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="normal">{ne ? 'सामान्य' : 'Normal'}</option>
                <option value="urgent">{ne ? 'जरुरी' : 'Urgent'}</option>
                <option value="critical">{ne ? 'अति आकस्मिक' : 'Critical'}</option>
              </select>
            )}
            {postType === 'event' && (
              <input
                type="text"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                placeholder={ne ? 'मिति र समय (जस्तै: शनिवार ८ बजे)' : 'Date & time (e.g. Sat 8 AM)'}
                className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              />
            )}
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={ne ? 'शीर्षक लेख्नुहोस्...' : 'Clear headline (e.g. Urgent O+ needed at Chautara Hospital)'}
            className="w-full h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <textarea
            required
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={ne ? 'पूरा विवरण लेख्नुहोस्...' : 'Details, landmarks, instructions...'}
            className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={ne ? 'स्थान / वडा' : 'Location / Ward'}
              className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={ne ? 'सम्पर्क व्यक्ति' : 'Contact Name'}
              className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder={ne ? 'फोन नम्बर (जस्तै: 9841...)' : 'Phone (e.g. 9841XXXXXX)'}
              className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="h-8 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {ne ? 'रद्द गर्नुहोस्' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {submitting ? (ne ? 'पोस्ट हुँदै...' : 'Publishing...') : ne ? 'प्रकाशित गर्नुहोस्' : 'Publish Notice'}
            </button>
          </div>
        </form>
      )}

      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 py-10 text-center text-xs text-slate-500">
          {ne ? 'यो श्रेणीमा अहिले कुनै सूचना छैन।' : 'No posts match your filter yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredPosts.map((post) => {
            const badge = typeBadge(post);
            const canManage = isAdmin || (currentUserId !== null && post.ownerId === currentUserId);
            return (
              <div
                key={post.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  post.resolved
                    ? 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-75'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${badge.cls}`}>
                      {badge.label}
                    </span>
                    {post.bloodGroup && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
                        {post.bloodGroup}
                      </span>
                    )}
                    {post.resolved && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" />
                        {ne ? 'सम्पन्न' : 'Resolved'}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{post.timestamp}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {post.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {post.body}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {post.location}
                  </span>
                  {post.eventDate && (
                    <span className="inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400">
                      <CalendarDays className="w-3 h-3" />
                      {post.eventDate}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium truncate">
                    {post.contactName}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {post.contactPhone && (
                      <a
                        href={`tel:${post.contactPhone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                      >
                        <Phone className="w-3 h-3" />
                        {post.contactPhone}
                      </a>
                    )}
                    {canManage && post.ownerId !== 'system' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onToggleResolved(post.id, !post.resolved)}
                          className="h-7 px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {post.resolved ? (ne ? 'पुन: खोल्नुहोस्' : 'Reopen') : ne ? 'सम्पन्न' : 'Resolve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePost(post.id)}
                          aria-label="Delete post"
                          className="h-7 w-7 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

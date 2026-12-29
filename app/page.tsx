 "use client";

import { useEffect, useMemo, useRef, useState, FormEvent, ChangeEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type Subject = "milklove" | "milk" | "love" | "muvmuv" | "fluffy_family";
type Category = "event" | "material" | "brand" | "work" | "work_promotion";
type Entry = {
  id: string; title: string; subject: Subject; subjects?: Subject[] | null; category: Category | "fan_project";
  event_date: string | null; brand_or_organizer: string | null; location: string | null;
  description: string | null; source_url: string | null; source_links?: { x?: string; instagram?: string; youtube?: string; tiktok?: string } | null; cover_path: string | null;
  gallery_paths: string[]; gallery_categories?: Record<string, string> | null; gallery_metadata?: Record<string, { name?: string; source_url?: string; notes?: string }> | null; activity_tags?: string[] | null; gallery_tags?: Record<string, string[]> | null; is_published: boolean; created_at: string;
};
const subjects: {value: Subject; label: string}[] = [
  {value:"milklove",label:"MilkLove"}, {value:"milk",label:"Milk Pansa"},
  {value:"love",label:"Love Pattranite"}, {value:"muvmuv",label:"MuvMuv"}, {value:"fluffy_family",label:"Fluffy Family"}
];
const subjectPalette: Record<Subject, {bg:string; border:string; color:string}> = {
  milklove: {bg:"linear-gradient(100deg,#dcebdc 0%,#f7e1eb 100%)", border:"#cbdccf", color:"#55745c"},
  milk: {bg:"#dcebdc", border:"#b9d5bb", color:"#4f7655"},
  love: {bg:"#f7e1eb", border:"#e8bfd0", color:"#a26480"},
  muvmuv: {bg:"#ffebd5", border:"#edc99f", color:"#a66f35"},
  fluffy_family: {bg:"linear-gradient(100deg,#dcebdc 0%,#f7e1eb 55%,#ffebd5 100%)", border:"#e5cdbb", color:"#896b50"}
};
function entrySubjects(entry: Pick<Entry, "subject" | "subjects">): Subject[] {
  const values = Array.isArray(entry.subjects) && entry.subjects.length ? entry.subjects : [entry.subject];
  return Array.from(new Set(values.filter((value): value is Subject => subjects.some(option => option.value === value))));
}
const categories: {value: Category; label: string}[] = [
  {value:"event",label:"活動"},
  {value:"material",label:"官方物料"},
  {value:"brand",label:"品牌合作"},
  {value:"work",label:"作品"},
  {value:"work_promotion",label:"作品宣傳"}
];
const categoryTagOptions: Record<Category, string[]> = {
  event: ["FAN FEST", "FAN MEETING", "FANCON", "FANDAY", "CONCERT", "LIVE EVENT", "BRAND EVENT", "STORE OPENING", "FASHION SHOW", "PRESS CONFERENCE", "FESTIVAL", "SPECIAL EVENT", "GMMTV EVENT", "SERIES FAN MEETING", "AWARD"],
  material: ["OFFICIAL PHOTO", "PHOTOSHOOT", "POSTER", "PROFILE PHOTO", "EVENT PHOTO", "BEHIND THE SCENES PHOTO", "TEASER", "TRAILER", "OFFICIAL VIDEO", "BEHIND THE SCENES", "INTERVIEW", "LIVE BROADCAST", "OFFICIAL ANNOUNCEMENT", "PROMOTIONAL MATERIAL", "SCHEDULE"],
  brand: ["BRAND AMBASSADOR", "GLOBAL AMBASSADOR", "HOUSE AMBASSADOR", "BRAND FRIEND", "BRAND PARTNER", "BRAND ENDORSEMENT", "BRAND CAMPAIGN", "PRODUCT CAMPAIGN", "BRAND CONTENT", "BRAND COLLABORATION", "PRODUCT LAUNCH", "BRAND GIFTING", "BRAND PHOTOSHOOT", "BRAND FILM", "COMMERCIAL", "TV COMMERCIAL"],
  work: ["SERIES", "MOVIE", "SHORT FILM", "SPECIAL EPISODE", "OST", "SINGLE", "ALBUM", "MUSIC VIDEO", "COVER SONG", "VARIETY SHOW"],
  work_promotion: ["OFFICIAL POSTER", "TEASER POSTER", "CHARACTER POSTER", "CONCEPT PHOTO", "STILLS", "PILOT TRAILER", "OFFICIAL TRAILER", "TEASER", "SERIES PROMOTION", "MOVIE PROMOTION", "PRESS TOUR", "MEDIA INTERVIEW"]
};
const activityTagOptions = Array.from(new Set(Object.values(categoryTagOptions).flat()));
const galleryTagOptions = ["COLLECTIBLE CARD", "OFFICIAL POSTER", "OFFICIAL PHOTO", "EVENT PHOTO", "PROMO MATERIAL", "BEHIND THE SCENES", "PRODUCT", "FAN PROJECT"];
const blank = {
  title:"", subject:"milklove" as Subject, subjects:["milklove"] as Subject[], category:"event" as Category,
  event_date:"", brand_or_organizer:"", location:"", description:"",
  source_url:"", source_links:{x:"",instagram:"",youtube:"",tiktok:""}, activity_tags:"", is_published:true
};
const supabase = (() => { try { return getSupabase(); } catch { return null; } })();

function publicImage(path: string | null) {
  if (!path || !supabase) return null;
  return supabase.storage.from("archive-media").getPublicUrl(path).data.publicUrl;
}

export default function Home() {
  const [entries,setEntries] = useState<Entry[]>([]);
  const [user,setUser] = useState<User|null>(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [ready,setReady] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [view,setView] = useState<"all"|Subject>("all");
  const [category,setCategory] = useState("all");
  const [search,setSearch] = useState("");
  const [activityTagFilter,setActivityTagFilter] = useState("");
  const [selectedStatsYear,setSelectedStatsYear] = useState("");
  const [annualStatsOpen,setAnnualStatsOpen] = useState(false);
  const [calendarYear,setCalendarYear] = useState("");
  const [selectedCalendarDate,setSelectedCalendarDate] = useState<string>("");
  const [calendarSubjectFilter,setCalendarSubjectFilter] = useState<"all"|Subject>("all");
  const [calendarSearch,setCalendarSearch] = useState("");
  const [archiveDisplay,setArchiveDisplay] = useState<"timeline"|"calendar">("timeline");
  const [selectedTimelineYear,setSelectedTimelineYear] = useState("");
  const [showTagOverview,setShowTagOverview] = useState(false);
  const [tagOverviewSubject,setTagOverviewSubject] = useState<"all"|Subject>("all");
  const [loginOpen,setLoginOpen] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [modal,setModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
  const [editing,setEditing] = useState<string|null>(null);
  const [form,setForm] = useState({...blank});
  const [customTagDraft,setCustomTagDraft] = useState("");
  const [customTags,setCustomTags] = useState<{ id: string; category: Category; tag_name: string }[]>([]);
  const [imageFile,setImageFile] = useState<File|null>(null);
  const [galleryFiles,setGalleryFiles] = useState<File[]>([]);
  const [saving,setSaving] = useState(false);
  const [lightboxIndex,setLightboxIndex] = useState<number|null>(null);
  const [galleryFilter,setGalleryFilter] = useState("all");
  const [galleryTagFilter,setGalleryTagFilter] = useState("");
  const [gallerySearch,setGallerySearch] = useState("");
  const touchStartX = useRef<number|null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);

  async function loadEntries(admin = isAdmin) {
    if (!supabase) { setError("尚未設定 Supabase。請先依照建置說明建立 .env.local。"); setLoading(false); return; }
    setLoading(true);
    const query = supabase.from("archive_entries").select("*").order("event_date",{ascending:false,nullsFirst:false});
    const {data,error} = admin ? await query : await query.eq("is_published",true);
    if (error) setError(error.message);
    else { setEntries(((data ?? []) as Entry[]).map(entry => ({ ...entry, category: entry.category === "fan_project" ? "material" : entry.category, subjects: entrySubjects(entry) }))); setError(""); }
    setLoading(false);
  }

  async function loadCustomTags() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("archive_custom_tags")
      .select("id, category, tag_name")
      .order("tag_name", { ascending: true });
    if (error) {
      setError("自訂標籤載入失敗：" + error.message);
      return;
    }
    setCustomTags((data ?? []) as { id: string; category: Category; tag_name: string }[]);
  }

  useEffect(() => {
    let alive = true;
    async function init() {
      if (!supabase) { setReady(true); setLoading(false); setError("尚未設定 Supabase 連線資訊。"); return; }
      const {data} = await supabase.auth.getUser();
      if (!alive) return;
      setUser(data.user);
      if (data.user) {
        const {data:adminData} = await supabase.rpc("is_archive_admin");
        if (alive) setIsAdmin(Boolean(adminData));
      }
      setReady(true);
    }
    void init();
    if (!supabase) return () => { alive=false; };
    const {data:listener} = supabase.auth.onAuthStateChange((_event,session) => {
      setUser(session?.user ?? null);
      if (!session?.user) { setIsAdmin(false); void loadEntries(false); }
      else {
        window.setTimeout(async () => {
          const {data} = await supabase.rpc("is_archive_admin");
          setIsAdmin(Boolean(data));
          if (data) void loadEntries(true); else void loadEntries(false);
        },0);
      }
    });
    return () => { alive=false; listener.subscription.unsubscribe(); };
  },[]);

  useEffect(() => { if (ready) void loadEntries(isAdmin); },[ready,isAdmin]);
  useEffect(() => { if (ready) void loadCustomTags(); },[ready]);

  useEffect(() => {
    setGallerySearch("");
    setGalleryFilter("all");
    const tag = activityTagFilter && (selectedEntry?.gallery_paths ?? []).some(path => (selectedEntry?.gallery_tags?.[path] ?? []).includes(activityTagFilter)) ? activityTagFilter : "";
    setGalleryTagFilter(tag);
  }, [selectedEntry?.id]);

  useEffect(() => {
    if (!selectedEntry) return;
    // Every newly opened activity starts at its title and cover, not the previous gallery scroll position.
    detailScrollRef.current?.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [selectedEntry?.id]);

  const filtered = useMemo(() => entries
    .filter(e => {
      const assignedSubjects = entrySubjects(e);
      const matchesView = view === "all" || assignedSubjects.includes(view);
      const matchesCategory = category === "all" || e.category === category;
      const imageTags = Object.values(e.gallery_tags ?? {}).flat();
      const haystack = [e.title,e.brand_or_organizer,e.location,e.description,...assignedSubjects,e.category,...(e.activity_tags ?? []),...imageTags].join(" ").toLowerCase();
      const matchesTag = !activityTagFilter || (e.activity_tags ?? []).includes(activityTagFilter) || imageTags.includes(activityTagFilter);
      return matchesView && matchesCategory && matchesTag && haystack.includes(search.trim().toLowerCase());
    })
    // Newest event date first; records without a date stay at the bottom.
    .sort((a, b) => {
      const dateA = a.event_date || "";
      const dateB = b.event_date || "";
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateB.localeCompare(dateA);
    }),[entries,view,category,search,activityTagFilter]);

  const tagOverview = useMemo(() => {
    const activity = new Map<string, number>();
    const gallery = new Map<string, number>();
    const overviewEntries = tagOverviewSubject === "all" ? entries : entries.filter(entry => entrySubjects(entry).includes(tagOverviewSubject));
    for (const entry of overviewEntries) {
      for (const tag of new Set(entry.activity_tags ?? [])) activity.set(tag, (activity.get(tag) ?? 0) + 1);
      for (const tag of Object.values(entry.gallery_tags ?? {}).flat()) gallery.set(tag, (gallery.get(tag) ?? 0) + 1);
    }
    return {
      activity: [...activityTagOptions, ...Array.from(activity.keys()).filter(tag => !activityTagOptions.includes(tag)).sort()].map(tag => ({ tag, count: activity.get(tag) ?? 0 })).filter(item => item.count > 0),
      gallery: galleryTagOptions.map(tag => ({ tag, count: gallery.get(tag) ?? 0 })).filter(item => item.count > 0)
    };
  }, [entries, tagOverviewSubject]);

  function openTagFilter(tag: string) {
    setView(tagOverviewSubject);
    setCategory("all");
    setSearch("");
    setActivityTagFilter(tag);
    setSelectedEntry(null);
    setShowTagOverview(false);
  }

  const gallerySearchMatches = (path: string) => {
    const metadata = selectedEntry?.gallery_metadata?.[path];
    const categoryLabel = ({ poster: "官方海報", event: "活動現場", promo: "宣傳物料", behind: "幕後花絮", other: "其他" } as Record<string, string>)[selectedEntry?.gallery_categories?.[path] ?? "other"] ?? "其他";
    const tags = selectedEntry?.gallery_tags?.[path] ?? [];
    const haystack = [metadata?.name, metadata?.source_url, metadata?.notes, categoryLabel, ...tags].join(" ").toLowerCase();
    return haystack.includes(gallerySearch.trim().toLowerCase());
  };

  const timelineGroups = useMemo(() => {
    const groups = new Map<string, { year: string; month: string; entries: Entry[] }>();
    for (const entry of filtered) {
      const date = entry.event_date;
      const year = date ? date.slice(0, 4) : "日期未提供";
      const month = date ? date.slice(5, 7) : "";
      const key = date ? `${year}-${month}` : "undated";
      if (!groups.has(key)) groups.set(key, { year, month, entries: [] });
      groups.get(key)!.entries.push(entry);
    }
    return Array.from(groups.values()).sort((a, b) => {
      if (a.year === "日期未提供") return 1;
      if (b.year === "日期未提供") return -1;
      return `${b.year}-${b.month}`.localeCompare(`${a.year}-${a.month}`);
    });
  }, [filtered]);

  const yearIndex = useMemo(() => {
    const counts = new Map<string, number>();
    for (const group of timelineGroups) {
      if (group.year === "日期未提供") continue;
      counts.set(group.year, (counts.get(group.year) ?? 0) + group.entries.length);
    }
    return Array.from(counts.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [timelineGroups]);

  const calendarBaseEntries = useMemo(() => {
    return calendarSubjectFilter === "all" ? filtered : filtered.filter(entry => entrySubjects(entry).includes(calendarSubjectFilter));
  }, [filtered, calendarSubjectFilter]);

  const calendarSearchResults = useMemo(() => {
    const term = calendarSearch.trim().toLowerCase();
    if (!term) return [];
    return calendarBaseEntries.filter(entry => {
      const haystack = [entry.title, entry.brand_or_organizer, entry.location, entry.description, ...(entry.activity_tags ?? []), ...entrySubjects(entry)].join(" ").toLowerCase();
      return haystack.includes(term);
    }).sort((a,b) => (b.event_date ?? "").localeCompare(a.event_date ?? ""));
  }, [calendarBaseEntries, calendarSearch]);

  const calendarEntries = useMemo(() => {
    const term = calendarSearch.trim().toLowerCase();
    if (!term) return calendarBaseEntries;
    return calendarSearchResults;
  }, [calendarBaseEntries, calendarSearch, calendarSearchResults]);

  const availableCalendarYears = useMemo(() => {
    const years = Array.from(new Set(calendarEntries.map(entry => entry.event_date?.slice(0, 4)).filter((year): year is string => Boolean(year))));
    return years.sort((a, b) => b.localeCompare(a));
  }, [calendarEntries]);

  const activeCalendarYear = availableCalendarYears.includes(calendarYear) ? calendarYear : (availableCalendarYears[0] ?? String(new Date().getFullYear()));

  const calendarYearOverview = useMemo(() => {
    const yearEntries = calendarEntries.filter(entry => entry.event_date?.slice(0, 4) === activeCalendarYear);
    const monthCounts = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      count: yearEntries.filter(entry => Number(entry.event_date?.slice(5, 7)) === index + 1).length
    }));
    const subjectCounts = subjects.map(subject => ({
      ...subject,
      count: yearEntries.filter(entry => entrySubjects(entry).includes(subject.value)).length
    }));
    return { total: yearEntries.length, monthCounts, subjectCounts, peak: Math.max(1, ...monthCounts.map(item => item.count)) };
  }, [calendarEntries, activeCalendarYear]);

  const calendarMonths = useMemo(() => Array.from({ length: 12 }, (_, monthIndex) => {
    const firstDay = new Date(Number(activeCalendarYear), monthIndex, 1).getDay();
    const mondayOffset = (firstDay + 6) % 7;
    const daysInMonth = new Date(Number(activeCalendarYear), monthIndex + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, dayIndex) => {
      const date = `${activeCalendarYear}-${String(monthIndex + 1).padStart(2, "0")}-${String(dayIndex + 1).padStart(2, "0")}`;
      return { day: dayIndex + 1, date, entries: calendarEntries.filter(entry => entry.event_date === date) };
    });
    return { month: monthIndex + 1, mondayOffset, days };
  }), [activeCalendarYear, calendarEntries]);

  const annualStats = useMemo(() => {
    // Annual activity statistics include only records whose main category is "event".
    // Other categories (materials, brand collaborations, works, and work promotions)
    // remain available throughout the archive but are excluded from these statistics.
    const activityEntries = entries.filter(entry => entry.category === "event");
    const scopedEntries = view === "all" ? activityEntries : activityEntries.filter(entry => entrySubjects(entry).includes(view));
    const years = new Map<string, {
      entries: number;
      subjects: Record<Subject, number>;
      activityTags: Record<string, number>;
    }>();
    for (const entry of scopedEntries) {
      const year = entry.event_date?.slice(0, 4) || "日期未提供";
      if (!years.has(year)) years.set(year, {
        entries: 0,
        subjects: { milklove: 0, milk: 0, love: 0, muvmuv: 0, fluffy_family: 0 },
        activityTags: Object.fromEntries(
          Array.from(new Set([
            ...categoryTagOptions.event,
            ...customTags.filter(item => item.category === "event").map(item => item.tag_name)
          ])).map(tag => [tag, 0])
        )
      });
      const stats = years.get(year)!;
      stats.entries += 1;
      for (const subject of entrySubjects(entry)) stats.subjects[subject] += 1;
      // Count each tag once per activity. Any future custom activity tag is included automatically.
      for (const tag of new Set((entry.activity_tags ?? []).map(value => value.trim()).filter(Boolean))) {
        stats.activityTags[tag] = (stats.activityTags[tag] ?? 0) + 1;
      }
    }
    return Array.from(years.entries()).sort((a, b) => {
      if (a[0] === "日期未提供") return 1;
      if (b[0] === "日期未提供") return -1;
      return b[0].localeCompare(a[0]);
    });
  }, [entries, view]);

  const activeTimelineYear = yearIndex.some(([year]) => year === selectedTimelineYear)
    ? selectedTimelineYear
    : (yearIndex[0]?.[0] ?? "");

  const monthIndex = useMemo(() => Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    const group = timelineGroups.find(item => item.year === activeTimelineYear && item.month === month);
    return { month, count: group?.entries.length ?? 0 };
  }), [timelineGroups, activeTimelineYear]);

  const displayedTimelineGroups = useMemo(() => timelineGroups.filter(group =>
    group.year === activeTimelineYear || group.year === "日期未提供"
  ), [timelineGroups, activeTimelineYear]);

  async function signIn(e: FormEvent) {
    e.preventDefault(); setError(""); setNotice("");
    if (!supabase) return;
    const {error} = await supabase.auth.signInWithPassword({email,password});
    if (error) setError("登入失敗：" + error.message);
    else { setLoginOpen(false); setPassword(""); setNotice("已登入，正在確認管理權限。"); }
  }
  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut(); setIsAdmin(false); setUser(null); setNotice("已安全登出。"); await loadEntries(false);
  }
  function startNew() { setEditing(null); setForm({...blank}); setCustomTagDraft(""); setImageFile(null); setGalleryFiles([]); setModal(true); }
  function startEdit(entry: Entry) {
    setEditing(entry.id);
    setForm({
      title:entry.title, subject:entry.subject, subjects:entrySubjects(entry), category:entry.category === "fan_project" ? "material" : entry.category,
      event_date:entry.event_date ?? "", brand_or_organizer:entry.brand_or_organizer ?? "",
      location:entry.location ?? "", description:entry.description ?? "",
      source_url:entry.source_url ?? "", source_links:{x:entry.source_links?.x ?? "",instagram:entry.source_links?.instagram ?? "",youtube:entry.source_links?.youtube ?? "",tiktok:entry.source_links?.tiktok ?? ""}, activity_tags:(entry.activity_tags ?? []).join(", "), is_published:entry.is_published
    });
    setCustomTagDraft("");
    setImageFile(null); setGalleryFiles([]); setModal(true);
  }
  async function saveEntry(e: FormEvent) {
    e.preventDefault(); if (!supabase || !isAdmin) return;
    if (!form.subjects || form.subjects.length === 0) {
      setError("請至少選擇一個所屬專區。");
      return;
    }
    setSaving(true); setError(""); setNotice("");
    let cover_path: string | null = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${(form.subjects[0] || form.subject)}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const {error:uploadError} = await supabase.storage.from("archive-media").upload(path,imageFile,{upsert:false,contentType:imageFile.type});
      if (uploadError) { setError("圖片上傳失敗：" + uploadError.message); setSaving(false); return; }
      cover_path = path;
    }
    const existingGallery = editing
      ? (entries.find(entry => entry.id === editing)?.gallery_paths ?? [])
      : [];
    const uploadedGallery: string[] = [];
    for (const file of galleryFiles) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${(form.subjects[0] || form.subject)}/gallery-${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const {error:galleryUploadError} = await supabase.storage.from("archive-media").upload(path,file,{upsert:false,contentType:file.type});
      if (galleryUploadError) {
        setError("相簿圖片上傳失敗：" + galleryUploadError.message);
        setSaving(false);
        return;
      }
      uploadedGallery.push(path);
    }
    const payload = {
      ...form,
      subject: form.subjects[0] || form.subject,
      subjects: form.subjects,
      gallery_paths: [...existingGallery, ...uploadedGallery],
      event_date:form.event_date || null,
      brand_or_organizer:form.brand_or_organizer || null,
      location:form.location || null,
      description:form.description || null,
      source_url:form.source_url || null,
      source_links: Object.fromEntries(Object.entries(form.source_links ?? {}).map(([key, value]) => [key, String(value).trim()]).filter(([, value]) => value)),
      activity_tags: form.activity_tags.split(",").map((tag: string) => tag.trim()).filter(Boolean),
      ...(cover_path ? {cover_path} : {}),
      updated_at:new Date().toISOString()
    };
    const result = editing
      ? await supabase.from("archive_entries").update(payload).eq("id",editing).select().single()
      : await supabase.from("archive_entries").insert(payload).select().single();
    if (result.error) setError("儲存失敗：" + result.error.message);
    else { setModal(false); setImageFile(null); setGalleryFiles([]); setNotice("紀錄已同步至雲端。"); await loadEntries(true); }
    setSaving(false);
  }
  async function deleteEntry(entry: Entry) {
    if (!supabase || !isAdmin || !window.confirm(`確定刪除「${entry.title}」？`)) return;
    const {error} = await supabase.from("archive_entries").delete().eq("id",entry.id);
    if (error) setError("刪除失敗：" + error.message);
    else {
      const mediaPaths = [entry.cover_path, ...(entry.gallery_paths ?? [])].filter((path): path is string => Boolean(path));
      if (mediaPaths.length) await supabase.storage.from("archive-media").remove(mediaPaths);
      setNotice("紀錄已刪除。"); await loadEntries(true);
    }
  }
  async function updateGalleryCategory(entry: Entry, path: string, categoryValue: string) {
    if (!supabase || !isAdmin) return;
    const nextCategories = { ...(entry.gallery_categories ?? {}), [path]: categoryValue };
    const { error: updateError } = await supabase.from("archive_entries").update({ gallery_categories: nextCategories }).eq("id", entry.id);
    if (updateError) { setError("更新圖片分類失敗：" + updateError.message); return; }
    const updated = { ...entry, gallery_categories: nextCategories };
    setSelectedEntry(current => current?.id === entry.id ? updated : current);
    setEntries(current => current.map(item => item.id === entry.id ? updated : item));
    setNotice("圖片分類已更新。");
  }

  async function updateGalleryMetadata(entry: Entry, path: string, field: "name" | "source_url" | "notes", value: string) {
    if (!supabase || !isAdmin) return;
    const nextMetadata = {
      ...(entry.gallery_metadata ?? {}),
      [path]: { ...(entry.gallery_metadata?.[path] ?? {}), [field]: value }
    };
    const { error: updateError } = await supabase.from("archive_entries").update({ gallery_metadata: nextMetadata }).eq("id", entry.id);
    if (updateError) { setError("更新圖片資料失敗：" + updateError.message); return; }
    const updated = { ...entry, gallery_metadata: nextMetadata };
    setSelectedEntry(current => current?.id === entry.id ? updated : current);
    setEntries(current => current.map(item => item.id === entry.id ? updated : item));
    setNotice("圖片資料已同步至雲端。");
  }

  async function updateGalleryTags(entry: Entry, path: string, rawTags: string | string[]) {
    if (!supabase || !isAdmin) return;
    const tags = Array.from(new Set((Array.isArray(rawTags) ? rawTags : rawTags.split(",")).map(tag => tag.trim()).filter(Boolean)));
    const nextTags = { ...(entry.gallery_tags ?? {}), [path]: tags };
    const { error: updateError } = await supabase.from("archive_entries").update({ gallery_tags: nextTags }).eq("id", entry.id);
    if (updateError) { setError("更新圖片標籤失敗：" + updateError.message); return; }
    const updated = { ...entry, gallery_tags: nextTags };
    setSelectedEntry(current => current?.id === entry.id ? updated : current);
    setEntries(current => current.map(item => item.id === entry.id ? updated : item));
    setNotice("圖片標籤已同步至雲端。");
  }

  function toggleActivityTag(tag: string) {
    const current = form.activity_tags.split(",").map((item: string) => item.trim()).filter(Boolean);
    const next = current.includes(tag) ? current.filter((item: string) => item !== tag) : [...current, tag];
    setForm({ ...form, activity_tags: next.join(", ") });
  }

  async function addCustomActivityTag() {
    const tag = customTagDraft.trim().replace(/,/g, "");
    if (!tag || !supabase || !isAdmin) return;
    const fixedTags = categoryTagOptions[form.category] ?? [];
    if (fixedTags.some(item => item.toLowerCase() === tag.toLowerCase())) {
      setError("這個標籤已經是目前分類的固定標籤。");
      return;
    }
    const existingCustom = customTags.find(item =>
      item.category === form.category && item.tag_name.toLowerCase() === tag.toLowerCase()
    );
    const addTagToCurrentForm = () => {
      const current = form.activity_tags.split(",").map((item: string) => item.trim()).filter(Boolean);
      if (!current.some((item: string) => item.toLowerCase() === tag.toLowerCase())) {
        setForm(currentForm => ({ ...currentForm, activity_tags: [...current, tag].join(", ") }));
      }
    };
    if (existingCustom) {
      addTagToCurrentForm();
      setCustomTagDraft("");
      setError("");
      return;
    }
    const { data, error: insertError } = await supabase
      .from("archive_custom_tags")
      .insert({ category: form.category, tag_name: tag })
      .select("id, category, tag_name")
      .single();
    if (insertError) {
      if (insertError.code === "23505") {
        await loadCustomTags();
        addTagToCurrentForm();
        setCustomTagDraft("");
        setError("");
        return;
      }
      setError("自訂標籤保存失敗：" + insertError.message);
      return;
    }
    if (data) {
      setCustomTags(currentTags => [...currentTags, data as { id: string; category: Category; tag_name: string }]);
      addTagToCurrentForm();
    }
    setCustomTagDraft("");
    setError("");
    setNotice("自訂標籤已保存，可在此分類的其他紀錄中重複使用。");
  }

  async function deleteCustomTag(tag: { id: string; category: Category; tag_name: string }) {
    if (!supabase || !isAdmin) return;
    const confirmed = window.confirm(
      `確定從「${tag.category}」分類的自訂標籤清單刪除「${tag.tag_name}」？\\n\\n已經使用這個標籤的舊紀錄不會被修改。`
    );
    if (!confirmed) return;
    const { error: deleteError } = await supabase
      .from("archive_custom_tags")
      .delete()
      .eq("id", tag.id);
    if (deleteError) {
      setError("自訂標籤刪除失敗：" + deleteError.message);
      return;
    }
    setCustomTags(currentTags => currentTags.filter(item => item.id !== tag.id));
    setNotice(`已從自訂標籤清單刪除「${tag.tag_name}」。既有紀錄中的標籤保留不變。`);
    setError("");
  }

  async function setGalleryImageAsCover(entry: Entry, path: string) {
    if (!supabase || !isAdmin) return;
    const { error: updateError } = await supabase.from("archive_entries").update({ cover_path: path }).eq("id", entry.id);
    if (updateError) { setError("設定活動封面失敗：" + updateError.message); return; }
    const updated = { ...entry, cover_path: path };
    setSelectedEntry(current => current?.id === entry.id ? updated : current);
    setEntries(current => current.map(item => item.id === entry.id ? updated : item));
    setNotice("已將這張圖片設為活動封面。");
  }

  async function removeGalleryImage(entry: Entry, path: string) {
    if (!supabase || !isAdmin || !window.confirm("確定移除這張相簿圖片？")) return;
    const nextPaths = (entry.gallery_paths ?? []).filter(item => item !== path);
    const nextCategories = { ...(entry.gallery_categories ?? {}) };
    delete nextCategories[path];
    const nextTags = { ...(entry.gallery_tags ?? {}) };
    delete nextTags[path];
    const nextMetadata = { ...(entry.gallery_metadata ?? {}) };
    delete nextMetadata[path];
    const nextCoverPath = entry.cover_path === path ? null : entry.cover_path;
    const {error: updateError} = await supabase.from("archive_entries").update({gallery_paths: nextPaths, gallery_categories: nextCategories, gallery_tags: nextTags, gallery_metadata: nextMetadata, cover_path: nextCoverPath}).eq("id", entry.id);
    if (updateError) { setError("移除圖片失敗：" + updateError.message); return; }
    const {error: storageError} = await supabase.storage.from("archive-media").remove([path]);
    if (storageError) setError("圖片已從紀錄移除，但雲端檔案清理失敗：" + storageError.message);
    const updated = {...entry, gallery_paths: nextPaths, gallery_categories: nextCategories, gallery_tags: nextTags, gallery_metadata: nextMetadata, cover_path: nextCoverPath};
    setSelectedEntry(current => current?.id === entry.id ? updated : current);
    setEntries(current => current.map(item => item.id === entry.id ? updated : item));
    setNotice("相簿圖片已移除。");
  }

  useEffect(() => {
    if (lightboxIndex === null || !selectedEntry) return;
    function onKeyDown(event: KeyboardEvent) {
      const count = selectedEntry?.gallery_paths?.length ?? 0;
      if (!count) return;
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") setLightboxIndex(index => index === null ? null : (index + 1) % count);
      if (event.key === "ArrowLeft") setLightboxIndex(index => index === null ? null : (index - 1 + count) % count);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, selectedEntry]);

  async function exportBackup() {
    const blob = new Blob([JSON.stringify(entries,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href=url; a.download="milklove-archive-backup.json"; a.click(); URL.revokeObjectURL(url);
  }

  return <main>
    <header className="siteHeader"><div className="brand"><span className="milk">MILK</span><span className="love">LOVE</span><span className="archive">ARCHIVE</span></div>
      <div className="headerActions">{isAdmin ? <><span className="adminLabel">管理者模式</span><button className="ghost" onClick={exportBackup}>匯出備份</button><button className="ghost" onClick={signOut}>登出</button></> : <button className="ghost" onClick={()=>setLoginOpen(true)}>管理者登入</button>}</div>
    </header>
    <section className="hero"><div className="eyebrow">A FAN-MADE DIGITAL ARCHIVE</div><h1>Every moment,<br/><em>kept in bloom.</em></h1>
      <p>收藏 Milk Pansa、Love Pattranite 與 MuvMuv 的活動足跡、官方物料、作品與品牌合作。把每一個重要時刻，整理成值得回看的紀錄。</p>
      <div className="stats"><div><b>{String(entries.length).padStart(2,"0")}</b><small>ARCHIVE ENTRIES</small></div><div><b>∞</b><small>MOMENTS TO KEEP</small></div></div>
    </section>
    <section className="content">
      <div className="toolbar"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="搜尋活動、品牌、關鍵字…" aria-label="搜尋"/>
        <select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">所有分類</option>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select>
        {isAdmin && <button className="primary" onClick={startNew}>＋ 新增紀錄</button>}
      </div>
      <nav className="tabs">{[{value:"all",label:"全部活動"},...subjects].map(s=>{const active=view===s.value;const tone=s.value==="all"?{bg:active?"#edf4ed":"#fff",border:active?"#cbdccf":"#e4e8e1",color:active?"#55745c":"#7d887e"}:subjectPalette[s.value as Subject];return <button key={s.value} className={active?"selected":""} onClick={()=>setView(s.value as typeof view)} style={{background:active?tone.bg:"#fff",borderColor:active?tone.border:"#e4e8e1",color:active?tone.color:"#7d887e"}}>{s.label}</button>})}</nav>
      {error && <div className="alert error">{error}</div>}{notice && <div className="alert">{notice}</div>}
      {activityTagFilter && <div style={{display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap",margin:"0 0 16px",padding:"10px 13px",border:"1px solid #d9dfd6",borderRadius:"12px",background:"#f5f8f3",color:"#66866b"}}>正在篩選標籤：<strong>#{activityTagFilter}</strong><button type="button" onClick={()=>setActivityTagFilter("")} style={{border:0,background:"transparent",color:"#66866b",textDecoration:"underline",cursor:"pointer"}}>清除篩選</button></div>}
      <section style={{margin:"18px 0 22px",border:"1px solid #e4e8e1",borderRadius:"16px",padding:"14px",background:"#fbfcfa"}}>
        <button type="button" onClick={() => setShowTagOverview(open => !open)} aria-expanded={showTagOverview} style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",border:0,background:"transparent",padding:"2px 0",color:"#66866b",fontSize:"1rem",fontWeight:600,cursor:"pointer"}}>
          <span>標籤總覽</span><span>{showTagOverview ? "收合 −" : "查看標籤 ＋"}</span>
        </button>
        {showTagOverview && <div style={{marginTop:"14px"}}>
          <div style={{display:"flex",flexWrap:"wrap",gap:"7px",marginBottom:"15px"}}>
            {[{value:"all",label:"全部活動"}, ...subjects].map(item => {const active=tagOverviewSubject===item.value;const tone=item.value==="all"?{bg:"#edf4ed",border:"#cbdccf",color:"#55745c"}:subjectPalette[item.value as Subject];return <button type="button" key={item.value} onClick={() => setTagOverviewSubject(item.value as "all"|Subject)} style={{border:`1px solid ${active?tone.border:"#e4e8e1"}`,borderRadius:"999px",padding:"7px 11px",background:active?tone.bg:"#fff",color:active?tone.color:"#7d887e",fontSize:".8rem",fontWeight:active?700:400,cursor:"pointer"}}>{item.label}</button>})}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,260px),1fr))",gap:"16px"}}>
          <div>
            <h3 style={{fontSize:".9rem",margin:"0 0 9px",color:"#66866b"}}>活動標籤 · {tagOverview.activity.length}</h3>
            {tagOverview.activity.length ? <div style={{display:"flex",flexWrap:"wrap",gap:"7px"}}>{tagOverview.activity.map(({tag,count}) => <button type="button" key={tag} onClick={() => openTagFilter(tag)} style={{border:"1px solid #d9dfd6",borderRadius:"999px",padding:"7px 10px",background:"#fff",color:"#66866b",cursor:"pointer",fontSize:".8rem"}}>#{tag} <span style={{opacity:.7}}>· {count}</span></button>)}</div> : <p style={{margin:0,color:"#8a9289",fontSize:".82rem"}}>目前尚無活動標籤。</p>}
          </div>
          <div>
            <h3 style={{fontSize:".9rem",margin:"0 0 9px",color:"#9a8290"}}>圖片標籤 · {tagOverview.gallery.length}</h3>
            {tagOverview.gallery.length ? <div style={{display:"flex",flexWrap:"wrap",gap:"7px"}}>{tagOverview.gallery.map(({tag,count}) => <button type="button" key={tag} onClick={() => openTagFilter(tag)} style={{border:"1px solid #e5dce1",borderRadius:"999px",padding:"7px 10px",background:"#fff",color:"#9a8290",cursor:"pointer",fontSize:".8rem"}}>#{tag} <span style={{opacity:.7}}>· {count}</span></button>)}</div> : <p style={{margin:0,color:"#8a9289",fontSize:".82rem"}}>目前尚無圖片標籤。</p>}
          </div>
          </div>
        </div>}
      </section>
      <section aria-label="年度活動統計" style={{margin:"0 0 24px",border:"1px solid #e4e8e1",borderRadius:"16px",padding:"16px",background:"linear-gradient(135deg,#fbfcfa 0%,#fff9fb 100%)"}}>
        <button type="button" onClick={() => setAnnualStatsOpen(open => !open)} aria-expanded={annualStatsOpen} aria-controls="annual-stats-content" style={{display:"flex",width:"100%",justifyContent:"space-between",alignItems:"center",gap:"10px",textAlign:"left",border:0,padding:0,background:"transparent",color:"inherit",cursor:"pointer"}}>
          <span>
            <span style={{display:"block",fontFamily:"Georgia,serif",fontSize:"1.35rem",fontWeight:700,color:"#29362e"}}>年度活動統計</span>
            <span style={{display:"block",marginTop:"4px",fontSize:".8rem",color:"#8a9289"}}>{view === "all" ? "僅統計「活動」主分類的年度紀錄" : `${subjects.find(item => item.value === view)?.label ?? ""} 的活動年度統計`}</span>
          </span>
          <span style={{display:"flex",alignItems:"center",gap:"10px",flexShrink:0}}>
            <span style={{fontSize:".75rem",letterSpacing:".06em",color:"#8a9289"}}>{annualStats.length} YEARS</span>
            <span aria-hidden="true" style={{fontSize:"1.45rem",lineHeight:1,fontWeight:600,color:"#66866b"}}>{annualStatsOpen ? "−" : "+"}</span>
          </span>
        </button>
        {annualStatsOpen && <div id="annual-stats-content" style={{marginTop:"14px"}}>
        {annualStats.length === 0 ? <p style={{margin:0,color:"#8a9289",fontSize:".88rem"}}>目前還沒有可統計的活動紀錄。</p> :
          <>
          <div aria-label="選擇統計年度" style={{display:"flex",flexWrap:"wrap",gap:"7px",marginBottom:"11px"}}>
            {annualStats.map(([year,stats]) => <button key={year} type="button" onClick={() => setSelectedStatsYear(year)} aria-pressed={(selectedStatsYear || annualStats[0][0]) === year} style={{border:"1px solid",borderColor:(selectedStatsYear || annualStats[0][0]) === year ? "#9bb69b" : "#e4e8e1",borderRadius:"999px",padding:"7px 12px",background:(selectedStatsYear || annualStats[0][0]) === year ? "#edf4ec" : "#fff",color:(selectedStatsYear || annualStats[0][0]) === year ? "#54795a" : "#7d887e",fontWeight:(selectedStatsYear || annualStats[0][0]) === year ? 700 : 400,cursor:"pointer"}}>
              {year} <span style={{fontSize:".72rem",opacity:.75}}>· {stats.entries}</span>
            </button>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr)",gap:"10px"}}>
            {annualStats.filter(([year]) => year === (annualStats.some(([itemYear]) => itemYear === selectedStatsYear) ? selectedStatsYear : annualStats[0][0])).map(([year,stats]) => <article key={year} style={{border:"1px solid #e4e8e1",borderRadius:"13px",padding:"13px",background:"#fff"}}>
              <div style={{fontFamily:"Georgia,serif",fontSize:"1.35rem",fontWeight:700,color:"#66866b",marginBottom:"9px"}}>{year}</div>
              <div style={{background:"#f3f7f1",borderRadius:"10px",padding:"10px 12px",marginBottom:"11px"}}>
                <strong style={{display:"block",fontSize:"1.35rem",color:"#456d4b"}}>{stats.entries}</strong>
                <span style={{fontSize:".75rem",color:"#788478"}}>年度活動總數</span>
              </div>
              <div style={{fontSize:".76rem",fontWeight:700,color:"#66866b",marginBottom:"7px"}}>各專區活動數量</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:"5px",marginBottom:"12px"}}>
                {subjects.filter(subject => stats.subjects[subject.value] > 0).map(subject => {const tone=subjectPalette[subject.value];return <span key={subject.value} style={{border:`1px solid ${tone.border}`,borderRadius:"999px",padding:"5px 8px",fontSize:".72rem",fontWeight:650,color:tone.color,background:tone.bg}}>{subject.label} · {stats.subjects[subject.value]}</span>})}
              </div>
              <div style={{borderTop:"1px solid #f0eeec",paddingTop:"10px"}}>
                <div style={{fontSize:".76rem",fontWeight:700,color:"#9a8290",marginBottom:"7px"}}>活動類型（點擊即可篩選）</div>
                {Object.keys(stats.activityTags).length === 0
                  ? <span style={{fontSize:".75rem",color:"#969b95"}}>尚未設定活動標籤</span>
                  : <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
                      {Object.entries(stats.activityTags)
                        .sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]))
                        .map(([tag,count]) => <button key={tag} type="button" onClick={() => {
                          setCategory("all");
                          setSearch("");
                          setActivityTagFilter(tag);
                          setSelectedEntry(null);
                          setShowTagOverview(false);
                        }} disabled={count === 0} style={{border:"1px solid #d9e2d7",borderRadius:"999px",padding:"7px 10px",fontSize:".74rem",color:count === 0 ? "#a8ada7" : "#66866b",background:count === 0 ? "#f7f7f5" : "#fbfdf9",cursor:count === 0 ? "default" : "pointer"}}>
                          #{tag} · {count}
                        </button>)}
                    </div>}
              </div>
              {year !== "日期未提供" && <a href={`#archive-year-${year}`} style={{display:"inline-block",marginTop:"10px",fontSize:".76rem",color:"#66866b",textDecoration:"underline"}}>查看 {year} 年紀錄</a>}
            </article>)}
          </div>
          </>}
        </div>}
      </section>
      <div className="sectionTitle"><h2>{archiveDisplay === "timeline" ? "Event Timeline" : "Annual Calendar"}</h2><span>{filtered.length} RECORDS</span></div>
      <div role="group" aria-label="瀏覽模式" style={{display:"flex",gap:"7px",margin:"0 0 18px"}}>
        <button type="button" onClick={() => setArchiveDisplay("timeline")} aria-pressed={archiveDisplay==="timeline"} style={{border:"1px solid #d9dfd6",borderRadius:"999px",padding:"8px 14px",background:archiveDisplay==="timeline"?"#edf4ec":"#fff",color:"#66866b",fontWeight:archiveDisplay==="timeline"?700:400,cursor:"pointer"}}>時間軸</button>
        <button type="button" onClick={() => setArchiveDisplay("calendar")} aria-pressed={archiveDisplay==="calendar"} style={{border:"1px solid #e5dce1",borderRadius:"999px",padding:"8px 14px",background:archiveDisplay==="calendar"?"#fff0f5":"#fff",color:"#9a8290",fontWeight:archiveDisplay==="calendar"?700:400,cursor:"pointer"}}>年度日曆</button>
      </div>
      {archiveDisplay === "calendar" && !loading && <section aria-label="年度活動日曆" style={{marginBottom:"28px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"12px",flexWrap:"wrap",marginBottom:"14px"}}>
          <div style={{fontFamily:"Georgia,serif",fontSize:"1.45rem",fontWeight:700,color:"#66866b"}}>{activeCalendarYear}</div>
          <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
            {availableCalendarYears.map(year => <button key={year} type="button" onClick={() => setCalendarYear(year)} aria-pressed={activeCalendarYear===year} style={{border:"1px solid #d9dfd6",borderRadius:"999px",padding:"6px 10px",background:activeCalendarYear===year?"#edf4ec":"#fff",color:"#66866b",cursor:"pointer"}}>{year}</button>)}
          </div>
        </div>
        <div role="group" aria-label="日曆專區快速篩選" style={{display:"flex",flexWrap:"wrap",gap:"7px",margin:"0 0 14px"}}>
          {[{value:"all",label:"全部專區"}, ...subjects].map(item => {
            const active = calendarSubjectFilter === item.value;
            const tone = item.value === "all" ? {bg:"#edf4ed",border:"#cbdccf",color:"#55745c"} : subjectPalette[item.value as Subject];
            return <button key={item.value} type="button" aria-pressed={active} onClick={() => { setCalendarSubjectFilter(item.value as "all"|Subject); setSelectedCalendarDate(""); }} style={{border:`1px solid ${active?tone.border:"#e4e8e1"}`,borderRadius:"999px",padding:"7px 11px",background:active?tone.bg:"#fff",color:active?tone.color:"#7d887e",fontSize:".8rem",fontWeight:active?700:400,cursor:"pointer"}}>{item.label}</button>;
          })}
        </div>
        <div style={{margin:"0 0 14px",padding:"12px",border:"1px solid #e4e8e1",borderRadius:"13px",background:"#fff"}}>
          <label htmlFor="calendar-archive-search" style={{display:"block",fontSize:".78rem",fontWeight:700,color:"#66866b",marginBottom:"7px"}}>日曆快速搜尋</label>
          <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
            <input id="calendar-archive-search" value={calendarSearch} onChange={event => { setCalendarSearch(event.target.value); setSelectedCalendarDate(""); }} placeholder="搜尋活動名稱、品牌、地點或標籤…" style={{flex:1,minWidth:0,border:"1px solid #d9dfd6",borderRadius:"9px",padding:"10px 12px",fontSize:".88rem",background:"#fcfdfb"}} />
            {calendarSearch && <button type="button" onClick={() => { setCalendarSearch(""); setSelectedCalendarDate(""); }} style={{border:"1px solid #e5dce1",borderRadius:"9px",padding:"9px 12px",background:"#fff",color:"#9a8290",cursor:"pointer"}}>清除</button>}
          </div>
          {calendarSearch.trim() && <div aria-live="polite" style={{marginTop:"10px",display:"grid",gap:"6px"}}>
            <div style={{fontSize:".75rem",color:"#8a9289"}}>找到 {calendarSearchResults.length} 筆符合目前專區及其他篩選條件的活動，選擇一筆即可定位日期。</div>
            {calendarSearchResults.length===0 ? <p style={{margin:0,fontSize:".82rem",color:"#8a9289"}}>沒有找到符合的活動。</p> : calendarSearchResults.slice(0,8).map(entry => <button key={entry.id} type="button" onClick={() => { if (entry.event_date) { setCalendarYear(entry.event_date.slice(0,4)); setSelectedCalendarDate(entry.event_date); } setTimeout(() => document.getElementById(`calendar-month-${entry.event_date?.slice(5,7)}`)?.scrollIntoView({behavior:"smooth",block:"center"}),80); }} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"10px",padding:"8px 10px",border:"1px solid #e7ebe4",borderRadius:"9px",background:"#fbfdf9",textAlign:"left",cursor:"pointer"}}>
              <span style={{minWidth:0}}><strong style={{display:"block",fontSize:".82rem",color:"#4f6f55"}}>{entry.title}</strong><span style={{fontSize:".7rem",color:"#9a8290"}}>{entry.event_date || "日期未提供"} · {entrySubjects(entry).map(subject => subjects.find(option => option.value===subject)?.label).filter(Boolean).join("、")}</span></span><span aria-hidden="true" style={{color:"#b18a9d"}}>›</span>
            </button>)}
            {calendarSearchResults.length>8 && <span style={{fontSize:".7rem",color:"#8a9289"}}>僅顯示前 8 筆，請輸入更精確的關鍵字縮小範圍。</span>}
          </div>}
        </div>
        {availableCalendarYears.length===0 ? <div className="empty">目前沒有可顯示日期的活動。</div> : <>
          <section aria-label={`${activeCalendarYear} 年度活動總覽`} style={{border:"1px solid #e4e8e1",borderRadius:"14px",padding:"14px",marginBottom:"14px",background:"linear-gradient(135deg,#fbfdf9 0%,#fff8fb 100%)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:"10px",flexWrap:"wrap",marginBottom:"12px"}}>
              <div><h3 style={{margin:0,fontFamily:"Georgia,serif",fontSize:"1.05rem",color:"#526f57"}}>年度總覽</h3><p style={{margin:"3px 0 0",fontSize:".72rem",color:"#8a9289"}}>依目前專區、分類及搜尋條件統計</p></div>
              <div style={{textAlign:"right"}}><strong style={{fontFamily:"Georgia,serif",fontSize:"1.65rem",color:"#54795a"}}>{calendarYearOverview.total}</strong><span style={{display:"block",fontSize:".7rem",color:"#8a9289"}}>全年活動</span></div>
            </div>
            <div style={{fontSize:".76rem",fontWeight:700,color:"#788478",marginBottom:"8px"}}>每月活動數量</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(6,minmax(0,1fr))",gap:"8px 7px",marginBottom:"14px"}}>
              {calendarYearOverview.monthCounts.map(item => <div key={item.month} style={{minWidth:0,textAlign:"center"}}>
                <div style={{height:"54px",display:"flex",alignItems:"end",justifyContent:"center",marginBottom:"4px"}}><div title={`${item.month} 月：${item.count} 場`} style={{width:"min(24px,70%)",height:`${item.count ? Math.max(8, item.count / calendarYearOverview.peak * 48) : 3}px`,borderRadius:"6px 6px 2px 2px",background:item.count?"linear-gradient(180deg,#e9b8cc 0%,#b9d8bd 100%)":"#ecefeb"}} /></div>
                <strong style={{display:"block",fontSize:".7rem",color:"#647568"}}>{item.count}</strong><span style={{fontSize:".64rem",color:"#9a8290"}}>{item.month}月</span>
              </div>)}
            </div>
            <div style={{fontSize:".76rem",fontWeight:700,color:"#788478",marginBottom:"8px"}}>各專區年度分布</div>
            <div style={{display:"grid",gap:"8px"}}>
              {calendarYearOverview.subjectCounts.map(item => {
                const color = item.value === "milk" ? "#B9D8BD" : item.value === "love" ? "#E9B8CC" : item.value === "muvmuv" ? "#F3C18F" : item.value === "milklove" ? "linear-gradient(90deg,#B9D8BD,#E9B8CC)" : "linear-gradient(90deg,#B9D8BD,#E9B8CC 55%,#F3C18F)";
                return <div key={item.value} style={{display:"grid",gridTemplateColumns:"minmax(88px,auto) minmax(0,1fr) 28px",alignItems:"center",gap:"8px"}}><span style={{fontSize:".7rem",color:"#68766b"}}>{item.label}</span><div style={{height:"8px",borderRadius:"99px",background:"#f0f1ed",overflow:"hidden"}}><div style={{height:"100%",width:`${calendarYearOverview.total ? item.count / calendarYearOverview.total * 100 : 0}%`,background:color,borderRadius:"99px"}} /></div><strong style={{fontSize:".7rem",color:"#68766b",textAlign:"right"}}>{item.count}</strong></div>;
              })}
              {calendarYearOverview.subjectCounts.every(item => item.count === 0) && <span style={{fontSize:".75rem",color:"#8a9289"}}>目前沒有專區活動紀錄。</span>}
            </div>
          </section>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,280px),1fr))",gap:"12px"}}>
            {calendarMonths.map(({month,mondayOffset,days}) => <article id={`calendar-month-${String(month).padStart(2,"0")}`} key={month} style={{border:"1px solid #e4e8e1",borderRadius:"14px",padding:"12px",background:"#fff",minWidth:0}}>
              <h3 style={{margin:"0 0 10px",fontFamily:"Georgia,serif",fontSize:"1.05rem",color:"#66866b"}}>{String(month).padStart(2,"0")} 月</h3>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",gap:"3px",textAlign:"center",fontSize:".68rem",color:"#9a8290",marginBottom:"5px"}}>
                {["一","二","三","四","五","六","日"].map(day => <span key={day}>{day}</span>)}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",gap:"3px"}}>
                {Array.from({length:mondayOffset},(_,index)=><span key={`blank-${index}`} />)}
                {days.map(({day,date,entries:dayEntries}) => <button key={date} type="button" aria-pressed={selectedCalendarDate===date} aria-label={`${date}，${dayEntries.length} 場活動`} onClick={() => setSelectedCalendarDate(date)} style={{minHeight:"54px",borderRadius:"9px",padding:"5px 2px",background:selectedCalendarDate===date?"linear-gradient(135deg,#dcebdc 0%,#f9e1eb 100%)":dayEntries.length?"linear-gradient(145deg,#e6f1e4 0%,#fceaf1 100%)":"#fafaf8",border:selectedCalendarDate===date?"2.5px solid #b66f91":dayEntries.length?"2px solid #9bbd9c":"1px solid transparent",boxShadow:selectedCalendarDate===date?"0 0 0 2px rgba(182,111,145,.13)":dayEntries.length?"inset 0 0 0 1px rgba(255,255,255,.75)":"none",overflow:"hidden",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-start",gap:"3px"}}>
                  <span style={{fontSize:".76rem",fontWeight:dayEntries.length?800:400,color:dayEntries.length?"#426c49":"#929990"}}>{day}</span>
                  {dayEntries.length>0 && <><span aria-hidden="true" style={{display:"flex",gap:"3px",justifyContent:"center",alignItems:"center",flexWrap:"wrap"}}>{Array.from(new Set(dayEntries.flatMap(entry => entrySubjects(entry)))).map(subject => <i key={subject} style={{width:"8px",height:"8px",borderRadius:subject==="milklove"||subject==="fluffy_family"?"3px":"50%",background:subject==="milk"?"#B9D8BD":subject==="love"?"#E9B8CC":subject==="muvmuv"?"#F3C18F":subject==="milklove"?"linear-gradient(135deg,#B9D8BD 0%,#E9B8CC 100%)":"linear-gradient(135deg,#B9D8BD 0%,#E9B8CC 55%,#F3C18F 100%)",boxShadow:"0 0 0 1px rgba(255,255,255,.95)"}} />)}</span><span style={{fontSize:".58rem",fontWeight:800,color:"#8d5c70"}}>{dayEntries.length} 場</span></>}
                </button>)}
              </div>
              {selectedCalendarDate && selectedCalendarDate.slice(5,7)===String(month).padStart(2,"0") && <section aria-live="polite" style={{marginTop:"14px",padding:"13px",border:"1.5px solid #d9b8c8",borderRadius:"12px",background:"linear-gradient(135deg,#f0f7ed 0%,#fff2f7 100%)"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"8px",flexWrap:"wrap",marginBottom:"10px"}}>
                  <h4 style={{margin:0,fontFamily:"Georgia,serif",fontSize:"1rem",color:"#54795a"}}>{selectedCalendarDate} <span style={{fontFamily:"inherit",fontSize:".8rem",color:"#9a8290"}}>當日活動</span></h4>
                  <button type="button" onClick={() => setSelectedCalendarDate("")} style={{border:"1px solid #d9b8c8",borderRadius:"999px",padding:"5px 10px",background:"#fff",color:"#8d7884",cursor:"pointer"}}>收起</button>
                </div>
                {(() => { const selectedDayEntries = calendarEntries.filter(entry => entry.event_date === selectedCalendarDate); return selectedDayEntries.length===0 ? <p style={{margin:0,color:"#8a9289",fontSize:".86rem"}}>當天沒有活動。</p> : <div style={{display:"grid",gap:"8px"}}>{selectedDayEntries.map(entry => <button key={entry.id} type="button" onClick={() => setSelectedEntry(entry)} style={{display:"flex",alignItems:"center",gap:"10px",width:"100%",padding:"8px",border:"1px solid #e5e9e2",borderRadius:"10px",background:"#fff",textAlign:"left",cursor:"pointer"}}>
                  {entry.cover_path && <img src={publicImage(entry.cover_path) ?? undefined} alt="" style={{width:"48px",height:"48px",objectFit:"cover",borderRadius:"7px",flexShrink:0}} />}
                  <span style={{minWidth:0,display:"block"}}><strong style={{display:"block",fontSize:".86rem",color:"#4f6f55",lineHeight:1.35}}>{entry.title}</strong><span style={{display:"block",fontSize:".68rem",color:"#9a8290",marginTop:"4px"}}>{entrySubjects(entry).map(subject => subjects.find(option => option.value===subject)?.label).filter(Boolean).join(" · ")}</span></span>
                  <span aria-hidden="true" style={{marginLeft:"auto",color:"#b18a9d"}}>›</span>
                </button>)}</div>; })()}
              </section>}
            </article>)}
          </div>
          </>}
        <p style={{fontSize:".75rem",color:"#8a9289",margin:"12px 2px 0"}}>有活動的日期會以更明顯的綠粉底色、橘色圓點及活動數量標示。點擊日期可在該月份月曆下方查看當天全部活動，點擊活動可開啟完整活動資訊。日曆會沿用目前的專區、分類、關鍵字及標籤篩選。</p>
      </section>}
      {archiveDisplay === "timeline" && <>
      {!loading && yearIndex.length > 0 && <nav aria-label="年度活動索引" style={{display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap",margin:"0 0 18px"}}>
        <span style={{fontSize:".78rem",letterSpacing:".08em",color:"#66866b",marginRight:"4px"}}>年度索引</span>
        {yearIndex.map(([year,count]) => <button key={year} type="button" onClick={() => setSelectedTimelineYear(year)} aria-pressed={activeTimelineYear===year} style={{display:"inline-flex",alignItems:"center",gap:"7px",padding:"8px 13px",border:`1px solid ${activeTimelineYear===year?"#c8d9c8":"#d9dfd6"}`,borderRadius:"999px",background:activeTimelineYear===year?"#edf4ec":"#fff",color:"#66866b",fontSize:".9rem",cursor:"pointer"}}>
          <strong>{year}</strong><span style={{fontSize:".75rem",color:"#8a9289"}}>{count}</span>
        </button>)}
      </nav>}
      {!loading && activeTimelineYear && <nav aria-label={`${activeTimelineYear} 年月份快速導航`} style={{display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap",margin:"0 0 26px"}}>
        <span style={{fontSize:".78rem",letterSpacing:".08em",color:"#9a8290",marginRight:"4px"}}>{activeTimelineYear} 年月份</span>
        {monthIndex.map(({month,count}) => <a key={`${activeTimelineYear}-${month}`} href={count ? `#archive-month-${activeTimelineYear}-${month}` : undefined} aria-disabled={count===0} style={{display:"inline-flex",alignItems:"center",gap:"6px",padding:"7px 11px",border:"1px solid #e5e1df",borderRadius:"999px",background:count?"#fff":"#f8f8f6",color:count?"#6f7770":"#b7bbb5",textDecoration:"none",fontSize:".82rem",pointerEvents:count?"auto":"none",opacity:count?1:.62}}>
          <strong>{month} 月</strong><span style={{fontSize:".72rem",color:"#9a928d"}}>{count}</span>
        </a>)}
      </nav>}
      {loading ? <div className="empty">正在載入活動資料…</div> : filtered.length===0 ? <div className="empty">目前沒有符合條件的公開活動。</div> :
        <div className="timeline" style={{display:"flex",flexDirection:"column",gap:"30px"}}>
          {displayedTimelineGroups.map((group, groupIndex) => <section id={group.year === "日期未提供" ? "archive-year-undated" : `archive-month-${group.year}-${group.month}`} key={`${group.year}-${group.month || "undated"}`} style={{display:"grid",gridTemplateColumns:"minmax(76px, 110px) minmax(0, 1fr)",gap:"16px",scrollMarginTop:"24px"}}>
            {group.year !== "日期未提供" && (groupIndex === 0 || displayedTimelineGroups[groupIndex - 1].year !== group.year) && <span id={`archive-year-${group.year}`} style={{position:"absolute",scrollMarginTop:"24px"}} />}
            <div style={{borderRight:"1px solid #d9dfd6",paddingRight:"12px"}}>
              <strong style={{display:"block",fontSize:"1.15rem",color:"#66866b"}}>{group.year}</strong>
              <span style={{fontSize:".82rem",color:"#9a8290"}}>{group.month ? `${group.month} 月` : "未定日期"}</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:"14px"}}>
              {group.entries.map(entry => <article className="card" key={entry.id} onClick={() => setSelectedEntry(entry)} style={{cursor:"pointer",minWidth:0,overflow:"hidden",border:"1px solid #e7ebe4",borderRadius:"16px",background:"#fff",boxShadow:"0 4px 16px rgba(55,75,58,.045)"}}>
                <div className="cover" style={{height:"auto",aspectRatio:"auto",minHeight:"0",overflow:"visible",background:"linear-gradient(145deg,#f0f5ef 0%,#fbf0f4 100%)",borderRadius:"14px 14px 0 0",padding:"8px"}}>{publicImage(entry.cover_path) ? <img src={publicImage(entry.cover_path)!} alt={entry.title} loading="lazy" style={{display:"block",width:"100%",height:"auto",maxHeight:"none",aspectRatio:"auto",objectFit:"contain",objectPosition:"center",borderRadius:"10px"}}/> : <span>ML</span>}<i style={{position:"absolute",top:"16px",left:"16px",background:"rgba(255,255,255,.94)",border:"1px solid #e7ebe4",borderRadius:"999px",padding:"5px 9px",fontStyle:"normal",fontSize:".7rem",color:"#657568"}}>{categories.find(c=>c.value===entry.category)?.label}</i></div>
                <div className="cardBody" style={{padding:"14px 15px 15px"}}>
                  <small style={{display:"block",marginBottom:"7px",letterSpacing:".045em",fontWeight:700,color:"#9a8290"}}>{entry.event_date || "日期未提供"}</small>
                  <h3 style={{display:"-webkit-box",WebkitBoxOrient:"vertical",WebkitLineClamp:2,overflow:"hidden",margin:"0 0 10px",fontSize:"1.02rem",lineHeight:1.45,color:"#34443a"}}>{entry.title}</h3>
                  <div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"10px"}}>{entrySubjects(entry).map(value => { const palette:Record<Subject,{bg:string;border:string;color:string}> = {milklove:{bg:"linear-gradient(100deg,#e2efe1,#f8e5ed)",border:"#d9e5d8",color:"#657d68"},milk:{bg:"#e5f0e4",border:"#c9dfc8",color:"#55785a"},love:{bg:"#fae8ef",border:"#efd0dc",color:"#a36f85"},muvmuv:{bg:"#fff0df",border:"#f1d6b7",color:"#a87948"},fluffy_family:{bg:"linear-gradient(100deg,#e5f0e4,#fae8ef,#fff0df)",border:"#eadccf",color:"#88745d"}}; const tone=palette[value]; return <span key={value} style={{display:"inline-flex",alignItems:"center",border:`1px solid ${tone.border}`,borderRadius:"999px",padding:"4px 8px",background:tone.bg,color:tone.color,fontSize:".69rem",fontWeight:650}}>{subjects.find(option=>option.value===value)?.label}</span>; })}</div>
                  {(entry.brand_or_organizer || entry.location) && <div style={{display:"grid",gap:"4px",marginBottom:"12px",fontSize:".76rem",color:"#788478"}}>{entry.brand_or_organizer && <span style={{display:"flex",gap:"6px",alignItems:"baseline"}}><strong style={{color:"#9a8290",fontWeight:600}}>品牌／主辦</strong><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{entry.brand_or_organizer}</span></span>}{entry.location && <span style={{display:"flex",gap:"6px",alignItems:"baseline"}}><strong style={{color:"#9a8290",fontWeight:600}}>地點</strong><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{entry.location}</span></span>}</div>}
                  <div className="cardActions" onClick={e => e.stopPropagation()} style={{borderTop:"1px solid #f0f1ed",paddingTop:"10px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"8px"}}>
                    <span style={{fontSize:".78rem",color:"#66866b",fontWeight:600}}>查看活動詳情 ↗</span>
                    {isAdmin && <><button onClick={()=>startEdit(entry)}>編輯</button><button className="dangerText" onClick={()=>deleteEntry(entry)}>刪除</button>{!entry.is_published && <span className="draft">草稿</span>}</>}
                  </div>
                </div>
              </article>)}
            </div>
          </section>)}
        </div>}
      </>}
    </section>
    <footer>MILKLOVE ARCHIVE · FAN-MADE, UNOFFICIAL · NOT AFFILIATED WITH GMMTV</footer>
    {loginOpen && <div className="overlay" onClick={()=>setLoginOpen(false)}><form className="dialog" onSubmit={signIn} onClick={e=>e.stopPropagation()}>
      <div className="dialogTop"><h2>管理者登入</h2><button type="button" onClick={()=>setLoginOpen(false)}>×</button></div>
      <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label>
      <label>密碼<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label>
      <button className="primary wide" type="submit">登入管理後台</button>
      <p className="hint">此網站不提供公開註冊。只有已授權的管理者帳號可以管理資料。</p>
    </form></div>}
    
    {modal && <div className="overlay" onClick={()=>setModal(false)}><form className="dialog large" onSubmit={saveEntry} onClick={e=>e.stopPropagation()}>
      <div className="dialogTop"><h2>{editing?"編輯紀錄":"新增紀錄"}</h2><button type="button" onClick={()=>setModal(false)}>×</button></div>
      <label>紀錄名稱 *<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      <div className="twoCols"><div><label>所屬專區（可複選）</label><div style={{display:"flex",flexWrap:"wrap",gap:"7px",marginTop:"7px"}}>{subjects.map(s=>{const selected=(form.subjects ?? [form.subject]).includes(s.value);return <button key={s.value} type="button" aria-pressed={selected} onClick={()=>{const current=form.subjects ?? [form.subject];const next=selected?current.filter(value=>value!==s.value):[...current,s.value];setForm({...form,subjects:next,subject:next[0] || form.subject});}} style={{border:selected?"1px solid #789b7d":"1px solid #deded8",background:selected?"#e8f2e8":"#fff",color:selected?"#456d4b":"#747b73",borderRadius:"999px",padding:"8px 12px",fontSize:".82rem"}}>{selected?"✓ ":"＋ "}{s.label}</button>})}</div><span className="hint">可同時選擇多個專區；Fluffy Family 用於 MilkLove 與 MuvMuv 一起出席的活動。</span></div>
      <label>主分類<select value={form.category} onChange={e=>{setForm({...form,category:e.target.value as Category,activity_tags:""});setCustomTagDraft("");}}>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></label></div>
      <div style={{ margin: "4px 0 12px" }}>
        <label style={{ display: "block", marginBottom: "8px" }}>{categories.find(item => item.value === form.category)?.label ?? "分類"}標籤（可複選）</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
          {(categoryTagOptions[form.category] ?? []).map(tag => {
            const selected = form.activity_tags.split(",").map((item: string) => item.trim()).includes(tag);
            return <button key={tag} type="button" onClick={() => toggleActivityTag(tag)} aria-pressed={selected} style={{ border: selected ? "1px solid #789b7d" : "1px solid #deded8", background: selected ? "#e8f2e8" : "#fff", color: selected ? "#456d4b" : "#747b73", borderRadius: "999px", padding: "7px 11px", fontSize: ".8rem" }}>{selected ? "✓ " : "＋ "}{tag}</button>;
          })}
        </div>
        <span className="hint" style={{ display: "block", marginTop: "7px" }}>只顯示目前主分類的固定標籤；可複選。切換主分類時，先前選取的標籤會清除。</span>
        {customTags.filter(item => item.category === form.category).length > 0 && <div style={{ marginTop: "12px" }}>
          <span className="hint" style={{ display: "block", marginBottom: "7px" }}>此分類的自訂標籤（可複選）</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
            {customTags.filter(item => item.category === form.category).map(item => {
              const selected = form.activity_tags.split(",").map((value: string) => value.trim().toLowerCase()).includes(item.tag_name.toLowerCase());
              return <div key={item.id} style={{ display: "inline-flex", alignItems: "center", border: selected ? "1px solid #789b7d" : "1px solid #cbdccf", background: selected ? "#e8f2e8" : "#f7faf6", borderRadius: "999px", overflow: "hidden" }}>
                <button type="button" onClick={() => toggleActivityTag(item.tag_name)} aria-pressed={selected} style={{ border: 0, background: "transparent", color: "#55745c", padding: "7px 10px 7px 11px", fontSize: ".8rem" }}>{selected ? "✓ " : "＋ "}{item.tag_name}</button>
                {isAdmin && <button type="button" onClick={() => void deleteCustomTag(item)} aria-label={`刪除自訂標籤 ${item.tag_name}`} title="從自訂標籤清單刪除" style={{ border: 0, borderLeft: "1px solid #cbdccf", background: "transparent", color: "#a45d68", padding: "7px 10px", fontSize: ".9rem", lineHeight: 1 }}>×</button>}
              </div>;
            })}
          </div>
        </div>}
        <div style={{ display: "flex", gap: "8px", marginTop: "12px", alignItems: "center" }}>
          <input value={customTagDraft} onChange={e=>setCustomTagDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();void addCustomActivityTag();}}} placeholder="新增此分類的自訂標籤" style={{ flex: 1, minWidth: 0 }}/>
          <button type="button" className="ghost" onClick={()=>void addCustomActivityTag()}>新增標籤</button>
        </div>
        {form.activity_tags.split(",").map((item: string) => item.trim()).filter(Boolean).filter((tag: string) => !(categoryTagOptions[form.category] ?? []).includes(tag) && !customTags.some(saved => saved.category === form.category && saved.tag_name.toLowerCase() === tag.toLowerCase())).length > 0 && <div style={{display:"flex",flexWrap:"wrap",gap:"7px",marginTop:"10px"}}>
          {form.activity_tags.split(",").map((item: string) => item.trim()).filter(Boolean).filter((tag: string) => !(categoryTagOptions[form.category] ?? []).includes(tag) && !customTags.some(saved => saved.category === form.category && saved.tag_name.toLowerCase() === tag.toLowerCase())).map((tag: string) => <button key={tag} type="button" onClick={()=>toggleActivityTag(tag)} style={{border:"1px solid #cbdccf",background:"#f2f7f1",color:"#55745c",borderRadius:"999px",padding:"7px 11px",fontSize:".8rem"}}>✓ {tag} ×</button>)}
        </div>}
      </div>
      <div className="twoCols"><label>活動／發布日期<input type="date" value={form.event_date} onChange={e=>setForm({...form,event_date:e.target.value})}/></label>
      <label>品牌／主辦單位<input value={form.brand_or_organizer} onChange={e=>setForm({...form,brand_or_organizer:e.target.value})}/></label></div>
      <label>地點<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label>
      <label>封面圖片上傳<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e:ChangeEvent<HTMLInputElement>)=>setImageFile(e.target.files?.[0]??null)}/></label>
      <label>活動相簿（可一次選擇多張圖片）<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e:ChangeEvent<HTMLInputElement>)=>setGalleryFiles(Array.from(e.target.files ?? []))}/></label>
      {galleryFiles.length > 0 && <p className="hint">已選擇 {galleryFiles.length} 張相簿圖片，儲存時會一起上傳。</p>}
      <div style={{ padding: "14px", border: "1px solid #e3e8e0", borderRadius: "12px", background: "#fbfcfa" }}><strong style={{ display: "block", color: "#526d57", fontSize: ".88rem", marginBottom: "10px" }}>官方平台連結</strong>{([ ["x","X"], ["instagram","Instagram"], ["youtube","YouTube"], ["tiktok","TikTok"] ] as const).map(([key,label]) => <label key={key} style={{ marginBottom: "9px" }}>{label}<input type="url" value={form.source_links?.[key] ?? ""} onChange={e=>setForm({...form,source_links:{...(form.source_links ?? {}),[key]:e.target.value}})} placeholder="https://..."/></label>)}<label style={{ marginTop: "5px" }}>其他官方來源連結<input type="url" value={form.source_url} onChange={e=>setForm({...form,source_url:e.target.value})} placeholder="https://..."/></label><span className="hint">只需填寫有發布內容的平台，空白欄位不會顯示。</span></div>
      <label>詳細說明<textarea rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="check"><input type="checkbox" checked={form.is_published} onChange={e=>setForm({...form,is_published:e.target.checked})}/> 儲存後公開顯示</label>
      <button className="primary wide" disabled={saving}>{saving?"儲存中…":"儲存並同步雲端"}</button>
    </form></div>}
    {selectedEntry && (
  <div
    ref={detailScrollRef}
    className="overlay"
    onClick={() => { setSelectedEntry(null); setGalleryFilter("all"); }}
    style={{ position: "fixed", inset: 0, zIndex: 1000, overflowY: "auto", overflowX: "hidden", padding: "0", background: "#f8f8f5", display: "block", alignItems: "stretch", justifyContent: "flex-start", WebkitOverflowScrolling: "touch" }}
  >
    <div
      onClick={e => e.stopPropagation()}
      style={{
        background: "#f8f8f5",
        width: "100%",
        maxWidth: "980px",
        minHeight: "100vh",
        overflow: "visible",
        margin: "0 auto",
        color: "#29372f"
      }}
    >
      <div style={{ position: "sticky", top: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "max(12px, env(safe-area-inset-top)) 20px 12px", background: "rgba(248,248,245,.97)", borderBottom: "1px solid #e5e8e1", backdropFilter: "blur(12px)" }}>
        <span style={{ fontSize: ".72rem", letterSpacing: ".12em", color: "#89928a" }}>MILKLOVE ARCHIVE</span>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {isAdmin && <button type="button" className="primary" onClick={() => { const entry = selectedEntry; setSelectedEntry(null); startEdit(entry); }} style={{ minHeight: "42px", padding: "9px 16px", whiteSpace: "nowrap" }}>編輯活動</button>}
          <button type="button" aria-label="關閉活動詳情" onClick={() => { setSelectedEntry(null); setGalleryFilter("all"); setGallerySearch(""); setGalleryTagFilter(""); }} style={{ border: "1px solid #dce4da", borderRadius: "999px", background: "#fff", color: "#66866b", width: "42px", height: "42px", display: "grid", placeItems: "center", fontSize: "28px", lineHeight: 1, cursor: "pointer", flexShrink: 0 }}>×</button>
        </div>
      </div>
      <div style={{ padding: "clamp(18px, 4vw, 38px)" }}>
        <div style={{ marginBottom: "22px" }}>
          <p style={{ margin: "0 0 9px", color: "#8b9a8b", fontSize: ".78rem", letterSpacing: ".16em", textTransform: "uppercase" }}>ARCHIVE DETAIL · {selectedEntry.event_date || "UNDATED"}</p>
          <h1 style={{ margin: 0, fontFamily: "Georgia, serif", fontSize: "clamp(1.8rem, 5vw, 3rem)", lineHeight: 1.15, color: "#29372f" }}>{selectedEntry.title}</h1>
        </div>

      {selectedEntry.cover_path && publicImage(selectedEntry.cover_path) && (
        <img
          src={publicImage(selectedEntry.cover_path)!}
          alt={selectedEntry.title}
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            maxHeight: "none",
            objectFit: "contain",
            objectPosition: "center",
            background: "#eef1eb",
            borderRadius: "16px",
            marginBottom: "24px"
          }}
        />
      )}

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", gap: "10px", margin: "0 0 20px" }}>
        {[
          ["活動日期", selectedEntry.event_date || "未提供"],
          ["所屬專區", entrySubjects(selectedEntry).map(value => subjects.find(item => item.value === value)?.label || value).join(" · ")],
          ["紀錄分類", categories.find(item => item.value === selectedEntry.category)?.label || selectedEntry.category],
          ["品牌／主辦單位", selectedEntry.brand_or_organizer || "未提供"],
          ["活動地點", selectedEntry.location || "未提供"]
        ].map(([label, value]) => <div key={label} style={{ padding: "14px 15px", border: "1px solid #e3e8e0", borderRadius: "12px", background: "#fff" }}><span style={{ display: "block", color: "#8a958a", fontSize: ".76rem", marginBottom: "5px" }}>{label}</span><strong style={{ fontSize: ".94rem", fontWeight: 600, color: "#3e5944" }}>{value}</strong></div>)}
      </section>
      {(Object.entries(selectedEntry.source_links ?? {}).filter(([, url]) => typeof url === "string" && url.trim()) as [string,string][]).length > 0 || selectedEntry.source_url ? <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "13px", margin: "2px 0 22px" }}>{([ ["x","X"], ["instagram","Instagram"], ["youtube","YouTube"], ["tiktok","TikTok"] ] as const).map(([key,label]) => { const url = selectedEntry.source_links?.[key]; if (!url?.trim()) return null; const circleStyle = { width: "62px", height: "62px", borderRadius: "50%", border: "4px solid #fff", boxShadow: "0 1px 5px rgba(38,55,43,.18)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", textDecoration: "none", flex: "0 0 auto" }; return <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={`開啟 ${label} 官方連結`} title={label} style={{ ...circleStyle, background: key === "x" ? "#050505" : key === "instagram" ? "linear-gradient(135deg,#6b45c5 0%,#d94383 52%,#f2a34a 100%)" : key === "youtube" ? "#e62117" : "#111" }}>{key === "x" ? <span style={{ fontSize: "39px", lineHeight: 1, fontWeight: 300, fontFamily: "Arial,sans-serif" }}>𝕏</span> : key === "instagram" ? <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg> : key === "youtube" ? <svg viewBox="0 0 24 24" width="35" height="35" fill="currentColor" aria-hidden="true"><path d="M23.2 7a3 3 0 0 0-2.1-2.1C19.2 4.4 12 4.4 12 4.4s-7.2 0-9.1.5A3 3 0 0 0 .8 7 31 31 0 0 0 .3 12a31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-5 31 31 0 0 0-.5-5ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>  : <svg viewBox="-2 -2 36 42" width="30" height="34" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><path d="M18 2h6c.4 4.1 2.5 6.7 6 8v6c-4.1-.1-7.5-1.8-10-4.3v14.1c0 6.1-4.2 10.2-10.1 10.2C4.3 36 0 32.4 0 27.1c0-5.5 4.5-9.5 10.1-9.5 1 0 1.9.1 2.8.4v6.2a6 6 0 0 0-2.8-.7c-2.4 0-4.1 1.5-4.1 3.6 0 2 1.6 3.5 3.8 3.5 2.6 0 4.2-1.8 4.2-4.8V2Z" fill="#25F4EE" transform="translate(-1 1)"/><path d="M18 2h6c.4 4.1 2.5 6.7 6 8v6c-4.1-.1-7.5-1.8-10-4.3v14.1c0 6.1-4.2 10.2-10.1 10.2C4.3 36 0 32.4 0 27.1c0-5.5 4.5-9.5 10.1-9.5 1 0 1.9.1 2.8.4v6.2a6 6 0 0 0-2.8-.7c-2.4 0-4.1 1.5-4.1 3.6 0 2 1.6 3.5 3.8 3.5 2.6 0 4.2-1.8 4.2-4.8V2Z" fill="#FE2C55" transform="translate(1 -1)"/><path d="M18 2h6c.4 4.1 2.5 6.7 6 8v6c-4.1-.1-7.5-1.8-10-4.3v14.1c0 6.1-4.2 10.2-10.1 10.2C4.3 36 0 32.4 0 27.1c0-5.5 4.5-9.5 10.1-9.5 1 0 1.9.1 2.8.4v6.2a6 6 0 0 0-2.8-.7c-2.4 0-4.1 1.5-4.1 3.6 0 2 1.6 3.5 3.8 3.5 2.6 0 4.2-1.8 4.2-4.8V2Z" fill="#fff"/></svg>}</a>; })}{selectedEntry.source_url && <a href={selectedEntry.source_url} target="_blank" rel="noreferrer" aria-label="開啟其他官方來源連結" title="其他官方來源" style={{ width: "62px", height: "62px", borderRadius: "50%", border: "4px solid #fff", boxShadow: "0 1px 5px rgba(38,55,43,.18)", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#fff", color: "#242424", textDecoration: "none", flex: "0 0 auto" }}><svg viewBox="0 0 48 48" width="34" height="34" fill="currentColor" aria-hidden="true"><circle cx="10" cy="24" r="4.2"/><circle cx="24" cy="24" r="4.2"/><circle cx="38" cy="24" r="4.2"/></svg></a>}</div> : null}
      {(selectedEntry.activity_tags ?? []).length > 0 && <section style={{ margin: "0 0 22px" }}><h3 style={{ margin: "0 0 9px", fontSize: ".9rem", color: "#8a958a" }}>活動標籤</h3><div style={{display:"flex",gap:"7px",flexWrap:"wrap"}}>{selectedEntry.activity_tags!.map(tag => <button type="button" key={tag} onClick={() => { setActivityTagFilter(tag); setSelectedEntry(null); }} style={{border:activityTagFilter===tag?"1px solid #789b7d":"1px solid #d9dfd6",borderRadius:"999px",padding:"7px 12px",fontSize:".8rem",color:"#66866b",background:activityTagFilter===tag?"#e8f2e8":"#fff",cursor:"pointer"}}>#{tag}</button>)}</div></section>}
      <section style={{ margin: "0 0 24px", padding: "18px", borderRadius: "14px", background: "#fff", border: "1px solid #e6e9e3" }}><h3 style={{ margin: "0 0 10px", fontFamily: "Georgia, serif", fontSize: "1.25rem" }}>活動紀錄</h3><p style={{ whiteSpace: "pre-wrap", lineHeight: 1.8, color: "#59665d", margin: 0 }}>{selectedEntry.description || "暫無詳細說明"}</p></section>
      {isAdmin && (
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", margin: "18px 0" }}>
          <button
            type="button"
            className="primary"
            onClick={() => {
              const entry = selectedEntry;
              setSelectedEntry(null);
              startEdit(entry);
            }}
          >
            編輯這筆紀錄
          </button>
          <button
            type="button"
            className="dangerText"
            onClick={async () => {
              const entry = selectedEntry;
              await deleteEntry(entry);
              setSelectedEntry(null);
            }}
          >
            刪除紀錄
          </button>
        </div>
      )}

      {(selectedEntry.gallery_paths ?? []).length > 0 && (
        <section style={{ margin: "18px 0" }}>
          <h3 style={{ marginBottom: "14px", fontFamily: "Georgia, serif", fontSize: "1.45rem" }}>活動相簿 <span style={{ fontFamily: "inherit", fontSize: ".85rem", color: "#89928a" }}>· {(selectedEntry.gallery_paths ?? []).length} ITEMS</span></h3>
          <label style={{ display: "block", maxWidth: "260px", margin: "0 0 12px", color: "#66866b", fontSize: ".9rem" }}>
            篩選圖片
            <select value={galleryFilter} onChange={event => setGalleryFilter(event.target.value)} style={{ width: "100%", marginTop: "5px" }}>
              <option value="all">全部圖片</option>
              <option value="poster">官方海報</option>
              <option value="event">活動現場</option>
              <option value="promo">宣傳物料</option>
              <option value="behind">幕後花絮</option>
              <option value="other">其他</option>
            </select>
          </label>
          <label style={{ display: "block", maxWidth: "360px", margin: "0 0 12px", color: "#66866b", fontSize: ".9rem" }}>
            搜尋這筆活動的圖片
            <input value={gallerySearch} onChange={event => setGallerySearch(event.target.value)} placeholder="輸入圖片名稱、來源或備註…" style={{ width: "100%", marginTop: "5px" }} />
          </label>
          {Array.from(new Set((selectedEntry.gallery_paths ?? []).flatMap(path => selectedEntry.gallery_tags?.[path] ?? []))).length > 0 && <div style={{display:"flex",gap:"6px",flexWrap:"wrap",margin:"0 0 12px"}}><span style={{fontSize:".82rem",color:"#788078",alignSelf:"center"}}>依標籤篩選：</span>{Array.from(new Set((selectedEntry.gallery_paths ?? []).flatMap(path => selectedEntry.gallery_tags?.[path] ?? []))).map(tag => <button type="button" key={tag} onClick={() => setGalleryTagFilter(current => current===tag?"":tag)} style={{border:galleryTagFilter===tag?"1px solid #c58fa9":"1px solid #e5e1df",borderRadius:"999px",padding:"5px 9px",fontSize:".75rem",color:"#96647e",background:galleryTagFilter===tag?"#faedf3":"#fff"}}>#{tag}</button>)}</div>}
          {galleryTagFilter && <p style={{fontSize:".8rem",color:"#96647e",margin:"0 0 10px"}}>目前圖片標籤：#{galleryTagFilter} <button type="button" onClick={()=>setGalleryTagFilter("")} style={{border:0,background:"transparent",color:"inherit",textDecoration:"underline"}}>清除</button></p>}
          <p style={{ color: "#788078", fontSize: ".82rem", margin: "0 0 10px" }}>
            顯示 {(selectedEntry.gallery_paths ?? []).filter(path => (galleryFilter === "all" || (selectedEntry.gallery_categories?.[path] ?? "other") === galleryFilter) && (!galleryTagFilter || (selectedEntry.gallery_tags?.[path] ?? []).includes(galleryTagFilter)) && gallerySearchMatches(path)).length} / {(selectedEntry.gallery_paths ?? []).length} 張圖片
          </p>
          {(selectedEntry.gallery_paths ?? []).filter(path => (galleryFilter === "all" || (selectedEntry.gallery_categories?.[path] ?? "other") === galleryFilter) && (!galleryTagFilter || (selectedEntry.gallery_tags?.[path] ?? []).includes(galleryTagFilter)) && gallerySearchMatches(path)).length === 0 ? (
            <p style={{ color: "#788078", padding: "12px 0" }}>沒有符合搜尋條件的圖片，請試試其他關鍵字。</p>
          ) : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px" }}>
            {(selectedEntry.gallery_paths ?? []).map((path, index) => ({ path, index })).filter(({path}) => (galleryFilter === "all" || (selectedEntry.gallery_categories?.[path] ?? "other") === galleryFilter) && (!galleryTagFilter || (selectedEntry.gallery_tags?.[path] ?? []).includes(galleryTagFilter)) && gallerySearchMatches(path)).map(({path, index}) => {
              const imageUrl = publicImage(path);
              if (!imageUrl) return null;
              return <div key={`${path}-${index}`} style={{ position: "relative" }}>
                <button type="button" onClick={() => setLightboxIndex(index)} aria-label={`放大查看第 ${index + 1} 張圖片`} style={{ display: "block", width: "100%", padding: 0, border: 0, background: "transparent", cursor: "zoom-in" }}>
                  <img src={imageUrl} alt={`${selectedEntry.title} 相簿圖片 ${index + 1}`} style={{ display: "block", width: "100%", height: "auto", maxHeight: "none", aspectRatio: "auto", objectFit: "contain", objectPosition: "center", background: "#f1f2ee", borderRadius: "10px" }} />
                </button>
                <div style={{ marginTop: "6px", display: "grid", gap: "6px" }}>
                  <span style={{ fontSize: ".76rem", color: "#788078" }}>{({ poster: "官方海報", event: "活動現場", promo: "宣傳物料", behind: "幕後花絮", other: "其他" } as Record<string, string>)[selectedEntry.gallery_categories?.[path] ?? "other"] ?? "其他"}</span>
                  {(selectedEntry.gallery_tags?.[path] ?? []).length > 0 && <div style={{display:"flex",gap:"5px",flexWrap:"wrap"}}>{(selectedEntry.gallery_tags?.[path] ?? []).map(tag => <button type="button" key={tag} onClick={() => setGalleryTagFilter(current => current===tag?"":tag)} style={{border:galleryTagFilter===tag?"1px solid #c58fa9":"1px solid #e5e1df",borderRadius:"999px",padding:"3px 7px",fontSize:".7rem",color:"#9a8290",background:galleryTagFilter===tag?"#faedf3":"#fff"}}>#{tag}</button>)}</div>}
                  {selectedEntry.gallery_metadata?.[path]?.name && <strong style={{ fontSize: ".88rem" }}>{selectedEntry.gallery_metadata[path].name}</strong>}
                  {selectedEntry.gallery_metadata?.[path]?.source_url && <a href={selectedEntry.gallery_metadata[path].source_url} target="_blank" rel="noreferrer" style={{ fontSize: ".78rem" }}>查看這張圖片的來源</a>}
                  {selectedEntry.gallery_metadata?.[path]?.notes && <p style={{ margin: 0, fontSize: ".82rem", whiteSpace: "pre-wrap", color: "#788078" }}>{selectedEntry.gallery_metadata[path].notes}</p>}
                  {isAdmin && <>
                    <label style={{ fontSize: ".78rem", color: "#66866b" }}>圖片名稱
                      <input key={`${path}-name-${selectedEntry.gallery_metadata?.[path]?.name ?? ""}`} defaultValue={selectedEntry.gallery_metadata?.[path]?.name ?? ""} placeholder="例如：Fancon 主視覺海報" onBlur={event => { const value = event.currentTarget.value.trim(); if (value !== (selectedEntry.gallery_metadata?.[path]?.name ?? "")) void updateGalleryMetadata(selectedEntry, path, "name", value); }} style={{ width: "100%", marginTop: "3px" }} />
                    </label>
                    <label style={{ fontSize: ".78rem", color: "#66866b" }}>圖片來源網址
                      <input key={`${path}-url-${selectedEntry.gallery_metadata?.[path]?.source_url ?? ""}`} type="url" defaultValue={selectedEntry.gallery_metadata?.[path]?.source_url ?? ""} placeholder="https://..." onBlur={event => { const value = event.currentTarget.value.trim(); if (value !== (selectedEntry.gallery_metadata?.[path]?.source_url ?? "")) void updateGalleryMetadata(selectedEntry, path, "source_url", value); }} style={{ width: "100%", marginTop: "3px" }} />
                    </label>
                    <label style={{ fontSize: ".78rem", color: "#66866b" }}>圖片備註
                      <textarea key={`${path}-notes-${selectedEntry.gallery_metadata?.[path]?.notes ?? ""}`} defaultValue={selectedEntry.gallery_metadata?.[path]?.notes ?? ""} placeholder="補充圖片資訊…" rows={2} onBlur={event => { const value = event.currentTarget.value.trim(); if (value !== (selectedEntry.gallery_metadata?.[path]?.notes ?? "")) void updateGalleryMetadata(selectedEntry, path, "notes", value); }} style={{ width: "100%", marginTop: "3px" }} />
                    </label>
                    <label style={{ fontSize: ".78rem", color: "#66866b" }}>圖片分類
                      <select value={selectedEntry.gallery_categories?.[path] ?? "other"} onChange={event => void updateGalleryCategory(selectedEntry, path, event.target.value)} style={{ width: "100%", marginTop: "3px" }}>
                        <option value="poster">官方海報</option>
                        <option value="event">活動現場</option>
                        <option value="promo">宣傳物料</option>
                        <option value="behind">幕後花絮</option>
                        <option value="other">其他</option>
                      </select>
                    </label>
                    <div style={{ fontSize: ".78rem", color: "#66866b" }}>
                      <span style={{ display: "block", marginBottom: "7px" }}>圖片標籤（可複選）</span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {galleryTagOptions.map(tag => {
                          const selected = (selectedEntry.gallery_tags?.[path] ?? []).includes(tag);
                          return <button key={tag} type="button" aria-pressed={selected} onClick={() => { const current = selectedEntry.gallery_tags?.[path] ?? []; const next = selected ? current.filter(item => item !== tag) : [...current, tag]; void updateGalleryTags(selectedEntry, path, next); }} style={{ border: selected ? "1px solid #c58fa9" : "1px solid #e5e1df", background: selected ? "#faedf3" : "#fff", color: selected ? "#96647e" : "#817b7e", borderRadius: "999px", padding: "6px 9px", fontSize: ".72rem" }}>{selected ? "✓ " : "＋ "}{tag}</button>;
                        })}
                      </div>
                      <span style={{ display: "block", marginTop: "6px", fontSize: ".72rem", color: "#8a9289" }}>點選標籤加入，再點一次即可取消。</span>
                    </div>
                    <button type="button" onClick={() => void setGalleryImageAsCover(selectedEntry, path)} style={{ border: selectedEntry.cover_path === path ? "1px solid #789b7d" : "1px solid #d9dfd6", borderRadius: "999px", padding: "7px 10px", background: selectedEntry.cover_path === path ? "#e8f2e8" : "#fff", color: "#66866b", cursor: "pointer", fontSize: ".78rem" }}>{selectedEntry.cover_path === path ? "✓ 目前活動封面" : "設為活動封面"}</button>
                    <button type="button" className="dangerText" onClick={() => void removeGalleryImage(selectedEntry, path)}>移除圖片</button>
                  </>}
                </div>
              </div>;
            })}
          </div>}
        </section>
      )}

    </div>
  </div>
  </div>
)}
    {selectedEntry && lightboxIndex !== null && (selectedEntry.gallery_paths ?? []).length > 0 && (() => {
      const paths = selectedEntry.gallery_paths ?? [];
      const safeIndex = Math.min(lightboxIndex, paths.length - 1);
      const imageUrl = publicImage(paths[safeIndex]);
      if (!imageUrl) return null;
      const go = (direction: number) => setLightboxIndex((safeIndex + direction + paths.length) % paths.length);
      return <div role="dialog" aria-modal="true" aria-label="活動相簿圖片瀏覽" onClick={() => setLightboxIndex(null)} onTouchStart={event => { touchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { if (touchStartX.current === null) return; const delta = event.changedTouches[0].clientX - touchStartX.current; if (Math.abs(delta) > 45) go(delta < 0 ? 1 : -1); touchStartX.current = null; }} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(15, 18, 17, .94)", display: "flex", alignItems: "center", justifyContent: "center", padding: "18px", touchAction: "pan-y" }}>
        <button type="button" onClick={() => setLightboxIndex(null)} aria-label="關閉圖片" style={{ position: "absolute", top: "max(16px, env(safe-area-inset-top))", right: "18px", zIndex: 2, border: 0, borderRadius: "999px", width: "44px", height: "44px", background: "rgba(255,255,255,.16)", color: "#fff", fontSize: "30px", cursor: "pointer" }}>×</button>
        {paths.length > 1 && <button type="button" onClick={event => { event.stopPropagation(); go(-1); }} aria-label="上一張" style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", zIndex: 2, border: 0, borderRadius: "999px", width: "44px", height: "44px", background: "rgba(255,255,255,.18)", color: "#fff", fontSize: "28px", cursor: "pointer" }}>‹</button>}
        <div onClick={event => event.stopPropagation()} style={{ width: "100%", maxWidth: "1000px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
          <img src={imageUrl} alt={`${selectedEntry.title} 相簿圖片 ${safeIndex + 1}`} style={{ maxWidth: "100%", maxHeight: "78vh", objectFit: "contain", borderRadius: "8px" }} />
          <span style={{ color: "#fff", fontSize: ".9rem", letterSpacing: ".08em" }}>{safeIndex + 1} / {paths.length}</span>
        </div>
        {paths.length > 1 && <button type="button" onClick={event => { event.stopPropagation(); go(1); }} aria-label="下一張" style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", zIndex: 2, border: 0, borderRadius: "999px", width: "44px", height: "44px", background: "rgba(255,255,255,.18)", color: "#fff", fontSize: "28px", cursor: "pointer" }}>›</button>}
      </div>;
    })()}
  </main>;
}

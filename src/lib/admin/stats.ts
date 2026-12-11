import { getAdminReadClient } from "../supabase/admin";
import { isSupabaseConfigured } from "../supabase/client";
import { SEED_EVENTS, SEED_GALLERY, SEED_PROFESSIONALS } from "../events/seedData";
import { ConsultationBooking } from "../supabase/types";

export interface DashboardStats {
  totalEvents: number;
  upcomingEvents: number;
  completedEvents: number;
  archivedEvents: number;
  draftEvents: number;
  galleryPhotos: number;
  pendingBookings: number;
  confirmedBookings: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!isSupabaseConfigured()) {
    const now = new Date();
    const total = SEED_EVENTS.length;
    const upcoming = SEED_EVENTS.filter(
      (e) => e.is_published && !e.is_cancelled && !e.is_archived && new Date(e.end_at) >= now
    ).length;
    const completed = SEED_EVENTS.filter(
      (e) => e.is_published && !e.is_cancelled && !e.is_archived && new Date(e.end_at) < now
    ).length;
    const archived = SEED_EVENTS.filter((e) => e.is_archived).length;
    const drafts = SEED_EVENTS.filter((e) => !e.is_published).length;
    const galleryPhotos = SEED_GALLERY.length;

    return {
      totalEvents: total,
      upcomingEvents: upcoming,
      completedEvents: completed,
      archivedEvents: archived,
      draftEvents: drafts,
      galleryPhotos,
      pendingBookings: 2,
      confirmedBookings: 5,
    };
  }

  try {
    const supabase = await getAdminReadClient();
    const nowIso = new Date().toISOString();

    const [
      { count: totalEvents },
      { count: upcomingEvents },
      { count: completedEvents },
      { count: archivedEvents },
      { count: draftEvents },
      { count: galleryPhotos },
      { count: pendingBookings },
      { count: confirmedBookings },
    ] = await Promise.all([
      supabase.from("events").select("*", { count: "exact", head: true }),
      supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("is_published", true)
        .eq("is_archived", false)
        .eq("is_cancelled", false)
        .gte("end_at", nowIso),
      supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("is_published", true)
        .eq("is_archived", false)
        .eq("is_cancelled", false)
        .lt("end_at", nowIso),
      supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("is_archived", true),
      supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("is_published", false),
      supabase.from("gallery_images").select("*", { count: "exact", head: true }),
      supabase
        .from("consultation_bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "Pending"),
      supabase
        .from("consultation_bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "Confirmed"),
    ]);

    return {
      totalEvents: totalEvents ?? 0,
      upcomingEvents: upcomingEvents ?? 0,
      completedEvents: completedEvents ?? 0,
      archivedEvents: archivedEvents ?? 0,
      draftEvents: draftEvents ?? 0,
      galleryPhotos: galleryPhotos ?? 0,
      pendingBookings: pendingBookings ?? 0,
      confirmedBookings: confirmedBookings ?? 0,
    };
  } catch (err) {
    console.error("Error computing dashboard stats from Supabase:", err);
    return {
      totalEvents: 0,
      upcomingEvents: 0,
      completedEvents: 0,
      archivedEvents: 0,
      draftEvents: 0,
      galleryPhotos: 0,
      pendingBookings: 0,
      confirmedBookings: 0,
    };
  }
}

export interface AdminOverviewExtras {
  galleryPhotos: number;
  pendingBookings: number;
  confirmedBookings: number;
  recentBookings: ConsultationBooking[];
}

export async function getAdminOverviewExtras(): Promise<AdminOverviewExtras> {
  if (!isSupabaseConfigured()) {
    return {
      galleryPhotos: SEED_GALLERY.length,
      pendingBookings: 1,
      confirmedBookings: 1,
      recentBookings: [
        {
          id: "b-sample-1",
          booking_reference: "NEW-2026-1042",
          client_name: "Aarav Mehra",
          email: "aarav.mehra@example.com",
          phone: "+91 98260 12345",
          professional_id: SEED_PROFESSIONALS[0]?.id || null,
          service: "Counselling",
          mode: "Online Video Consultation",
          start_at: "2026-11-15T10:00:00+05:30",
          end_at: "2026-11-15T10:50:00+05:30",
          message: "Looking for guidance around career anxiety and emotional pacing.",
          status: "Pending",
          created_at: "2026-11-08T10:00:00Z",
          updated_at: "2026-11-08T10:00:00Z",
          professional_name: SEED_PROFESSIONALS[0]?.name,
        },
        {
          id: "b-sample-2",
          booking_reference: "NEW-2026-1039",
          client_name: "Sneha Kapur",
          email: "sneha.k@example.com",
          phone: "+91 98930 54321",
          professional_id: SEED_PROFESSIONALS[1]?.id || null,
          service: "Hypnotherapy",
          mode: "In-Person (Indore Clinic)",
          start_at: "2026-11-16T11:00:00+05:30",
          end_at: "2026-11-16T11:50:00+05:30",
          message: "Chronic insomnia and somatic nervous system stress.",
          status: "Confirmed",
          created_at: "2026-11-08T11:00:00Z",
          updated_at: "2026-11-08T11:00:00Z",
          professional_name: SEED_PROFESSIONALS[1]?.name,
        },
      ],
    };
  }

  try {
    const supabase = await getAdminReadClient();
    const [
      { count: galleryPhotos },
      { count: pendingBookings },
      { count: confirmedBookings },
      { data: recentData },
    ] = await Promise.all([
      supabase.from("gallery_images").select("*", { count: "exact", head: true }),
      supabase
        .from("consultation_bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "Pending"),
      supabase
        .from("consultation_bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "Confirmed"),
      supabase
        .from("consultation_bookings")
        .select("*, professionals(name)")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    type BookingRowWithProf = ConsultationBooking & {
      professionals?: { name?: string } | null;
    };

    const recentBookings = ((recentData as BookingRowWithProf[]) || []).map((item) => ({
      ...item,
      professional_name: item.professionals?.name,
    }));

    return {
      galleryPhotos: galleryPhotos ?? 0,
      pendingBookings: pendingBookings ?? 0,
      confirmedBookings: confirmedBookings ?? 0,
      recentBookings,
    };
  } catch (err) {
    console.error("Error loading overview booking/gallery stats:", err);
    return {
      galleryPhotos: 0,
      pendingBookings: 0,
      confirmedBookings: 0,
      recentBookings: [],
    };
  }
}

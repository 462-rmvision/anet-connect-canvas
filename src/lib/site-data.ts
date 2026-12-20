import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
export type Plan = Tables["plans"]["Row"];
export type PlanCategory = Tables["plan_categories"]["Row"];
export type Banner = Tables["banners"]["Row"];
export type InstagramPost = Tables["instagram_posts"]["Row"];
export type Notice = Tables["notices"]["Row"];

export const SETTING_DEFAULTS = {
  phone: "(75) 99891-2061",
  whatsapp: "5575998912061",
  email: "a_net@outlook.com.br",
  instagram: "anettelecom_oficial",
  address: "",
  hours: "",
  customer_portal_url: "",
  hero_title: "Sua vida conectada merece uma internet melhor.",
  hero_subtitle:
    "Mais velocidade, estabilidade e conexão para acompanhar você em todos os momentos.",
  about_intro: "",
  about_history: "",
  about_commitment: "",
  footer_description: "",
  accent_color: "#FF6A00",
  hero_image: "",
};
export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, string>;

export type SiteData = {
  settings: Settings;
  categories: PlanCategory[];
  plans: Plan[];
  banners: Banner[];
  posts: InstagramPost[];
  notices: Notice[];
};

const isSettingKey = (k: string): k is SettingKey => k in SETTING_DEFAULTS;

export async function fetchSiteData(): Promise<SiteData> {
  const settings: Settings = { ...SETTING_DEFAULTS };
  try {
    const [s, c, p, b, i, n] = await Promise.all([
      supabase.from("site_settings").select("key, value"),
      supabase.from("plan_categories").select("*").eq("active", true).order("sort_order"),
      supabase
        .from("plans")
        .select("*")
        .eq("active", true)
        .order("sort_order")
        .order("price_cents"),
      supabase.from("banners").select("*").eq("active", true).order("sort_order"),
      supabase
        .from("instagram_posts")
        .select("*")
        .eq("active", true)
        .order("sort_order")
        .limit(6),
      supabase
        .from("notices")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
    for (const row of s.data ?? []) {
      if (isSettingKey(row.key)) settings[row.key] = row.value;
    }
    return {
      settings,
      categories: c.data ?? [],
      plans: p.data ?? [],
      banners: b.data ?? [],
      posts: i.data ?? [],
      notices: n.data ?? [],
    };
  } catch (error) {
    console.error("Failed to load site data", error);
    return { settings, categories: [], plans: [], banners: [], posts: [], notices: [] };
  }
}

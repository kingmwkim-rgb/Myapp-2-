import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://tkxqdgyxfrckznmwlmqf.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_uxgolPMKRyj9KeX6QJsJkg_1iUEn2xp';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface ListingRow {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
  created_at: string;
}

export interface NewListingInput {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
}

export async function fetchListings(): Promise<{ data: ListingRow[]; error: string | null }> {
  const { data, error } = await supabase
    .from('listings')
    .select('id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []) as ListingRow[], error: null };
}

export async function insertListing(
  input: NewListingInput
): Promise<{ data: ListingRow | null; error: string | null }> {
  const payload = {
    title: input.title,
    price_krw: input.price_krw,
    category: input.category,
    seller_name: input.seller_name,
    campus_zone: input.campus_zone,
    urgency_badge: input.urgency_badge,
    image_url: input.image_url,
  };

  const { data, error } = await supabase
    .from('listings')
    .insert([payload])
    .select('id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at')
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ListingRow, error: null };
}

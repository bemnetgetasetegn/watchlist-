'use server';

import { createClient } from '@supabase/supabase-js';
import { generateInviteCode } from '@/lib/couple';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function createCouple(himName: string, herName: string) {
  const supabase = getSupabase();
  // Generate unique invite code
  let inviteCode = '';
  let unique = false;
  while (!unique) {
    inviteCode = generateInviteCodeServer();
    const { data } = await supabase.from('couples').select('id').eq('invite_code', inviteCode).single();
    if (!data) unique = true;
  }

  const { data, error } = await supabase
    .from('couples')
    .insert({ invite_code: inviteCode, him_name: himName, her_name: herName })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function joinCouple(inviteCode: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('couples')
    .select('*')
    .eq('invite_code', inviteCode.toUpperCase())
    .single();

  if (error || !data) throw new Error('Invalid invite code. Please check and try again.');
  return data;
}

export async function getCoupleById(coupleId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('couples')
    .select('*')
    .eq('id', coupleId)
    .single();
  if (error) return null;
  return data;
}

export async function updateCoupleNames(coupleId: string, himName: string, herName: string) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('couples')
    .update({ him_name: himName, her_name: herName })
    .eq('id', coupleId);
  if (error) throw error;
}

function generateInviteCodeServer(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

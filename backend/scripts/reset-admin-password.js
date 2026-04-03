/**
 * Run: node scripts/reset-admin-password.js
 * This updates the admin password hash in Supabase directly.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { supabaseAdmin } = require('../src/config/supabase');

const EMAIL = 'admin@havemore.com';
const PASSWORD = 'Admin@123';

async function main() {
  console.log('🔐 Generating bcrypt hash for:', PASSWORD);
  const hash = await bcrypt.hash(PASSWORD, 12);
  console.log('   Hash:', hash);

  // Verify the hash works
  const verify = await bcrypt.compare(PASSWORD, hash);
  console.log('   Verify:', verify ? '✅ OK' : '❌ FAILED');

  if (!verify) {
    console.error('Hash verification failed — aborting!');
    process.exit(1);
  }

  console.log('\n📡 Looking up admin:', EMAIL);
  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('admins')
    .select('id, email, is_active')
    .eq('email', EMAIL)
    .single();

  if (fetchError || !existing) {
    console.error('❌ Admin not found:', fetchError?.message || 'no row');
    console.log('\n💡 Trying to INSERT a new admin row...');

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from('admins')
      .insert({
        id: '22222222-2222-2222-2222-222222222222',
        shop_id: '11111111-1111-1111-1111-111111111111',
        email: EMAIL,
        password_hash: hash,
        role: 'owner',
        is_active: true,
      })
      .select()
      .single();

    if (insertError) {
      console.error('❌ INSERT failed:', insertError.message);
      // Try upsert
      const { error: upsertError } = await supabaseAdmin
        .from('admins')
        .upsert({
          id: '22222222-2222-2222-2222-222222222222',
          shop_id: '11111111-1111-1111-1111-111111111111',
          email: EMAIL,
          password_hash: hash,
          role: 'owner',
          is_active: true,
        });
      if (upsertError) {
        console.error('❌ UPSERT also failed:', upsertError.message);
      } else {
        console.log('✅ Upserted successfully');
      }
    } else {
      console.log('✅ Admin inserted:', inserted.id);
    }
    return;
  }

  console.log('   Found:', existing.id, '| active:', existing.is_active);

  // Update hash
  const { error: updateError } = await supabaseAdmin
    .from('admins')
    .update({ password_hash: hash, is_active: true })
    .eq('email', EMAIL);

  if (updateError) {
    console.error('❌ Update failed:', updateError.message);
  } else {
    console.log('\n✅ Password hash updated successfully!');
    console.log('   Email:', EMAIL);
    console.log('   Password:', PASSWORD);
    console.log('\n🎉 You can now login at /admin/login');
  }
}

main().catch(console.error);

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function makeUserAdmin(email) {
  try {
    console.log(`🔍 Looking for user with email: ${email}`)
    
    // First, check if user exists in our users table
    const { data: existingUser, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()
    
    if (userError && userError.code !== 'PGRST116') {
      console.error('❌ Error checking users table:', userError.message)
      return
    }
    
    if (!existingUser) {
      console.error(`❌ User with email ${email} not found. Please make sure they have signed up first.`)
      return
    }
    
    console.log(`✅ Found user: ${existingUser.email} (ID: ${existingUser.id})`)
    
    // Update user to admin
    console.log('📝 Updating user to admin...')
    const { error: updateError } = await supabase
      .from('users')
      .update({ is_admin: true })
      .eq('id', existingUser.id)
    
    if (updateError) {
      console.error('❌ Error updating user:', updateError.message)
      return
    }
    
    console.log(`🎉 Successfully made ${email} an admin!`)
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
  }
}

// Get email from command line argument
const email = process.argv[2]

if (!email) {
  console.error('❌ Please provide an email address')
  console.log('Usage: node scripts/make-admin.js <email>')
  process.exit(1)
}

makeUserAdmin(email)

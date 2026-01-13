import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('Function invoked!', {
    method: req.method,
    url: req.url,
    hasAuth: !!req.headers.get('Authorization'),
    hasApiKey: !!req.headers.get('apikey')
  })

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('Starting auth check...')

    // Get the authorization header
    const authHeader = req.headers.get('Authorization')
    console.log('Auth header:', authHeader ? 'present' : 'missing')

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header missing' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create admin client with service role
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verify the JWT and get user
    // Extract the token from the Bearer header
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)

    console.log('Auth check:', { user: user?.id, authError })

    if (!user) {
      console.error('No user found:', authError)
      return new Response(
        JSON.stringify({ error: 'Unauthorized', detail: authError?.message }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Use admin client to check role (bypasses RLS issues)
    const { data: adminUser, error: adminCheckError } = await supabaseAdmin
      .from('admin_users')
      .select('role')
      .eq('id', user.id)
      .single()

    console.log('Admin check:', { adminUser, adminCheckError })

    if (!adminUser || adminUser.role !== 'master_admin') {
      console.error('Not a master admin:', { adminUser, adminCheckError })
      return new Response(
        JSON.stringify({ error: 'Only master admins can invite new admins', detail: adminCheckError?.message }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get request data
    const { email, role } = await req.json()

    if (!email || !role) {
      return new Response(
        JSON.stringify({ error: 'Email and role are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (role !== 'admin' && role !== 'master_admin') {
      return new Response(
        JSON.stringify({ error: 'Invalid role. Must be "admin" or "master_admin"' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate invitation token
    const invitationToken = crypto.randomUUID()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7) // Expires in 7 days

    // Create invitation record
    const { data: invitation, error: inviteError } = await supabaseAdmin
      .from('admin_invitations')
      .insert({
        email,
        role,
        token: invitationToken,
        invited_by: user.id,
        expires_at: expiresAt.toISOString(),
        status: 'pending'
      })
      .select()
      .single()

    if (inviteError) {
      console.error('Error creating invitation:', inviteError)
      return new Response(
        JSON.stringify({ error: 'Failed to create invitation' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate the invitation URL
    const inviteUrl = `${Deno.env.get('PUBLIC_SITE_URL') || 'https://purdueforchrist.org'}/admin/accept-invite?token=${invitationToken}`

    // Try to send email if Resend API key is configured
    let emailSent = false
    let emailError = null
    const resendApiKey = Deno.env.get('RESEND_API_KEY')

    if (resendApiKey) {
      try {
        // Fetch email template from database
        const { data: template, error: templateError } = await supabaseAdmin
          .from('email_templates')
          .select('subject, body')
          .eq('name', 'admin_invitation')
          .single()

        if (templateError) {
          console.error('Error fetching email template:', templateError)
          emailError = 'Email template not found'
        } else {
          // Replace variables in template
          const roleDisplay = role === 'master_admin' ? 'Master Admin' : 'Admin'
          const emailSubject = template.subject
          const emailBody = template.body
            .replace(/\{\{role\}\}/g, roleDisplay)
            .replace(/\{\{invitation_url\}\}/g, inviteUrl)
            .replace(/\{\{expires_at\}\}/g, expiresAt.toLocaleDateString())

          const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: Deno.env.get('EMAIL_FROM') || 'Purdue for Christ Admin <noreply@purdueforchrist.org>',
              to: email,
              subject: emailSubject,
              html: emailBody,
            }),
          })

          if (emailResponse.ok) {
            emailSent = true
            console.log('Email sent successfully to:', email)
          } else {
            const errorData = await emailResponse.json()
            emailError = errorData.message || 'Failed to send email'
            console.error('Failed to send email:', errorData)
          }
        }
      } catch (error) {
        emailError = error.message
        console.error('Error sending email:', error)
      }
    }

    // Return success with appropriate message
    return new Response(
      JSON.stringify({
        success: true,
        message: emailSent
          ? `Invitation sent to ${email}`
          : `Invitation created for ${email}`,
        invitation: {
          email,
          role,
          expires_at: expiresAt.toISOString(),
          invitation_url: inviteUrl,
          email_sent: emailSent,
          note: emailSent
            ? 'Email sent successfully!'
            : resendApiKey
              ? `Email sending failed: ${emailError}. Please copy and send this URL manually.`
              : 'Email service not configured. Please copy and send this URL manually to the invitee.'
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

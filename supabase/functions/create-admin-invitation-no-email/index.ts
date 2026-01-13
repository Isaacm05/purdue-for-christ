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
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: Deno.env.get('EMAIL_FROM') || 'Purdue for Christ Admin <noreply@purdueforchrist.org>',
            to: email,
            subject: 'You\'ve been invited to join Purdue for Christ Admin',
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
              </head>
              <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                  <h1 style="margin: 0; color: #000; font-size: 28px; font-weight: bold;">Purdue for Christ</h1>
                  <p style="margin: 10px 0 0 0; color: #000; font-size: 16px;">Admin Invitation</p>
                </div>

                <div style="background: #ffffff; padding: 40px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 8px 8px;">
                  <h2 style="margin: 0 0 20px 0; color: #333; font-size: 24px;">You've been invited!</h2>

                  <p style="margin: 0 0 20px 0; font-size: 16px;">
                    You've been invited to join the Purdue for Christ admin team as a <strong>${role === 'master_admin' ? 'Master Admin' : 'Admin'}</strong>.
                  </p>

                  <p style="margin: 0 0 30px 0; font-size: 16px;">
                    Click the button below to accept your invitation and create your account:
                  </p>

                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${inviteUrl}" style="display: inline-block; background: linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%); color: #000; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; font-size: 16px;">
                      Accept Invitation
                    </a>
                  </div>

                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #666; border-top: 1px solid #e5e5e5; padding-top: 20px;">
                    Or copy and paste this link into your browser:<br>
                    <a href="${inviteUrl}" style="color: #D4AF37; word-break: break-all;">${inviteUrl}</a>
                  </p>

                  <p style="margin: 20px 0 0 0; font-size: 14px; color: #666;">
                    This invitation will expire on <strong>${expiresAt.toLocaleDateString()}</strong>.
                  </p>

                  <p style="margin: 20px 0 0 0; font-size: 12px; color: #999;">
                    If you didn't expect this invitation, you can safely ignore this email.
                  </p>
                </div>

                <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
                  <p>Purdue for Christ Admin System</p>
                </div>
              </body>
              </html>
            `,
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

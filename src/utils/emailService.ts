import { supabase } from '../lib/supabase';

// Resend API configuration
const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY || '';
const RESEND_API_URL = 'https://api.resend.com/emails';
const FROM_EMAIL = import.meta.env.VITE_FROM_EMAIL || 'P4C <noreply@purdueforchrist.org>';

/**
 * Replace template variables with actual values
 * @param template - Template string with {{variable}} placeholders
 * @param variables - Object with variable values
 */
function replaceVariables(template: string, variables: Record<string, string>): string {
  let result = template;
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value || '');
  });
  return result;
}

/**
 * Get an email template from the database and format it with variables
 * @param templateName - Name of the template to fetch
 * @param variables - Variables to replace in the template
 */
export async function getFormattedEmailTemplate(
  templateName: string,
  variables: Record<string, string>
): Promise<{ subject: string; body: string } | null> {
  try {
    const { data, error } = await supabase
      .from('email_templates')
      .select('subject, body')
      .eq('name', templateName)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      subject: replaceVariables(data.subject, variables),
      body: replaceVariables(data.body, variables),
    };
  } catch (error) {
    console.error('Error fetching email template:', error);
    return null;
  }
}

/**
 * Send an email using a template via Resend API
 */
export async function sendTemplatedEmail(
  templateName: string,
  to: string | string[],
  variables: Record<string, string>
): Promise<boolean> {
  try {
    const template = await getFormattedEmailTemplate(templateName, variables);

    if (!template) {
      console.error('Template not found:', templateName);
      return false;
    }

    // Call Resend API
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: Array.isArray(to) ? to : [to],
        subject: template.subject,
        html: template.body,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Resend API error:', errorData);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Send a plain email (without template) via Resend API
 */
export async function sendEmail(
  to: string | string[],
  subject: string,
  html: string
): Promise<boolean> {
  try {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Resend API error:', errorData);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

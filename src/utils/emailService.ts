import { supabase } from '../lib/supabase';

/**
 * Replace template variables with actual values
 * @param template - Template string with {{variable}} placeholders
 * @param variables - Object with variable values
 */
function replaceVariables(template: string, variables: Record<string, string>): string {
  let result = template;
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value);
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
 * Send an email using a template
 * NOTE: This is a placeholder. In production, this would call your email service API
 * (Resend, SendGrid, etc.) to actually send the email.
 *
 * For now, it just logs what would be sent and returns success.
 */
export async function sendTemplatedEmail(
  templateName: string,
  to: string,
  variables: Record<string, string>
): Promise<boolean> {
  try {
    const template = await getFormattedEmailTemplate(templateName, variables);

    if (!template) {
      console.error('Template not found:', templateName);
      return false;
    }

    // TODO: Replace this with actual email service integration
    // Example with Resend:
    // const response = await fetch('https://api.resend.com/emails', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${RESEND_API_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     from: 'P4C <noreply@purdueforchrist.com>',
    //     to: [to],
    //     subject: template.subject,
    //     text: template.body,
    //   }),
    // });

    console.log('📧 Email would be sent:');
    console.log('To:', to);
    console.log('Subject:', template.subject);
    console.log('Body:', template.body);
    console.log('---');

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

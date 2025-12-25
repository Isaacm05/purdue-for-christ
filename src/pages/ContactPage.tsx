import React, { useState } from 'react';
import { Mail, Instagram, MapPin, CheckCircle } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';
import { sendTemplatedEmail } from '../utils/emailService';

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Bot protection - reject if honeypot is filled
    if (honeypot) {
      console.log('Bot detected');
      setSubmitting(false);
      return;
    }

    try {
      const { error: insertError } = await supabase
        .from('contact_submissions')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            subject: formData.subject,
            message: formData.message,
            type: 'general',
            status: 'unread',
          },
        ]);

      if (insertError) {
        throw insertError;
      }

      // Notify Admins
      const { data: adminRecipients } = await supabase
        .from('notification_recipients')
        .select('email')
        .eq('form_type', 'contact_submission');

      if (adminRecipients && adminRecipients.length > 0) {
        await Promise.all(adminRecipients.map(recipient => 
          sendTemplatedEmail('contact_submission_notification', recipient.email, {
            name: formData.name,
            email: formData.email,
            subject: formData.subject,
            message: formData.message
          })
        ));
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting contact form:', err);
      setError('Something went wrong. Please try emailing us directly at purdueforchrist@gmail.com');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-20 md:py-28 overflow-hidden">
          <DecorativeRectangle top="60px" right="10%" width={100} height={100} rotation={12} />
          <DecorativeRectangle bottom="40px" left="8%" width={80} height={80} rotation={-8} opacity={0.15} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6 tracking-tight">
              Contact <span className="text-gold">Us</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
              Have a question or want to connect? We'd love to hear from you.
            </p>
          </div>
        </section>

        {/* Contact Info + Form */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Contact Info */}
              <div className="lg:col-span-1 space-y-8">
                <div>
                  <h2 className="font-heading font-bold text-2xl text-gray-900 mb-6">
                    Get in Touch
                  </h2>
                  <p className="text-gray-600 leading-relaxed">
                    Whether you have a question about P4C, want to get involved, or just want to say hi — reach out!
                  </p>
                </div>

                <div className="space-y-6">
                  <a
                    href="mailto:purdueforchrist@gmail.com"
                    className="flex items-center gap-4 p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
                      <Mail className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-gray-900">Email</p>
                      <p className="text-gray-600 text-sm">purdueforchrist@gmail.com</p>
                    </div>
                  </a>

                  <a
                    href="https://www.instagram.com/purdue_worship/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
                      <Instagram className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-gray-900">Instagram</p>
                      <p className="text-gray-600 text-sm">@purdueforchrist</p>
                    </div>
                  </a>

                  <div className="flex items-center gap-4 p-4 bg-white rounded-lg">
                    <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-gray-900">Location</p>
                      <p className="text-gray-600 text-sm">Purdue University, West Lafayette, IN</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="lg:col-span-2">
                <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm">
                  {submitted ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-gold" />
                      </div>
                      <h3 className="font-heading font-bold text-2xl text-gray-900 mb-4">
                        Message Sent!
                      </h3>
                      <p className="text-gray-600 mb-8">
                        Thanks for reaching out. We'll get back to you soon.
                      </p>
                      <BlobButton onClick={() => setSubmitted(false)} variant="outline">
                        Send Another Message
                      </BlobButton>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Honeypot field - hidden from users, catches bots */}
                      <input
                        type="text"
                        name="website"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        style={{ position: 'absolute', left: '-9999px' }}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Name *</label>
                          <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            className="w-full p-4 blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                            placeholder="Your name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Email *</label>
                          <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            className="w-full p-4 blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                            placeholder="you@purdue.edu"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Subject *</label>
                        <input
                          type="text"
                          value={formData.subject}
                          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                          required
                          className="w-full p-4 blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                          placeholder="What's this about?"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Message *</label>
                        <textarea
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          required
                          rows={5}
                          className="w-full p-4 blob-input border-2 border-gold/30 focus:border-gold focus:outline-none resize-none"
                          placeholder="Your message..."
                        />
                      </div>

                      {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                          {error}
                        </div>
                      )}

                      <div className="pt-4">
                        <BlobButton type="submit" size="lg" className="w-full md:w-auto" disabled={submitting}>
                          {submitting ? 'Sending...' : 'Send Message'}
                        </BlobButton>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

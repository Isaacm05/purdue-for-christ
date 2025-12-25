import React, { useState } from 'react';
import { Book, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';
import { sendTemplatedEmail } from '../utils/emailService';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
];

export function FreeBiblePage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: '',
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
      // Insert into Supabase
      const { error: insertError } = await supabase
        .from('free_bible_requests')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            phone: formData.phone || null,
            notes: formData.notes || null,
            status: 'pending',
          },
        ]);

      if (insertError) {
        throw insertError;
      }

      // Notify Admins
      const { data: adminRecipients } = await supabase
        .from('notification_recipients')
        .select('email')
        .eq('form_type', 'free_bible_request');

      if (adminRecipients && adminRecipients.length > 0) {
        await Promise.all(adminRecipients.map(recipient =>
          sendTemplatedEmail('free_bible_request_notification', recipient.email, {
            name: formData.name,
            email: formData.email,
            phone: formData.phone || 'Not provided',
            notes: formData.notes || 'None'
          })
        ));
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting Bible request:', err);
      setError('Something went wrong. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-20">
          <section className="min-h-[80vh] flex items-center justify-center px-6">
            <div className="text-center max-w-lg">
              <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle className="w-10 h-10 text-gold" />
              </div>
              <h1 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 mb-4">
                Request Received!
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Thank you for your request! We've sent you a confirmation email. Someone from P4C will reach out soon to coordinate getting you a free Bible. In the meantime, check out our resources on how to read and study Scripture.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <BlobButton to="/resources">
                  Explore Resources
                </BlobButton>
                <BlobButton to="/" variant="outline">
                  Back to Home
                </BlobButton>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-gold/20 py-20 md:py-28 overflow-hidden">
          <DecorativeRectangle top="40px" right="10%" width={120} height={120} rotation={12} opacity={0.3} />
          <DecorativeRectangle bottom="40px" left="5%" width={100} height={100} rotation={-8} opacity={0.2} />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gold rounded-full mb-6">
              <Book className="w-10 h-10 text-white" />
            </div>
            <h1 className="font-heading text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight">
              Get a <span className="text-gold">Free Bible</span>
            </h1>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
              Everyone should have access to God's Word. If you need a Bible, we'd love to give you one—completely free, no strings attached.
            </p>
          </div>
        </section>

        {/* Form Section */}
        <section className="bg-white py-20 px-6">
          <div className="max-w-2xl mx-auto">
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

              {/* Personal Info */}
              <div className="space-y-4">
                <h3 className="font-heading font-bold text-xl text-gray-900 mb-4">Your Information</h3>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none"
                    placeholder="Your full name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Phone <span className="font-normal text-gray-400">(optional)</span></label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none"
                      placeholder="(555) 555-5555"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="space-y-4 pt-6 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Anything else we should know? <span className="font-normal text-gray-400">(optional)</span></label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none resize-none"
                    placeholder="Questions, prayer requests, or anything else..."
                  />
                </div>
                <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                  <strong>Note:</strong> We'll coordinate with you via email to arrange a time to meet on campus and hand you a Bible. We look forward to connecting with you!
                </p>
              </div>

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* Submit */}
              <div className="pt-6">
                <BlobButton type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Request My Free Bible'}
                </BlobButton>
                <p className="text-center text-sm text-gray-500 mt-4">
                  We'll never spam you or share your information.
                </p>
              </div>
            </form>
          </div>
        </section>

        {/* Learn to Read Section */}
        <section className="bg-gray-100 py-16 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-1">
                  <h2 className="font-heading font-bold text-2xl text-gray-900 mb-3">
                    New to the Bible?
                  </h2>
                  <p className="text-gray-600 mb-4">
                    We have resources to help you get started reading and understanding Scripture. Check out our guide on how to read the Bible!
                  </p>
                  <Link 
                    to="/resources#how-to-read"
                    className="inline-flex items-center gap-2 text-gold font-bold hover:underline"
                  >
                    Learn How to Read the Bible <ArrowRight className="w-4 h-4" />
                  </Link>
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

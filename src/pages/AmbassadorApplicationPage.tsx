import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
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

export function AmbassadorApplicationPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    ministry: '',
    involvement: '',
    motivation: '',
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
        .from('ambassador_applications')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            phone: formData.phone || null,
            ministry: formData.ministry,
            involvement: formData.involvement,
            motivation: formData.motivation,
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
        .eq('form_type', 'ambassador_application');

      if (adminRecipients && adminRecipients.length > 0) {
        await Promise.all(adminRecipients.map(recipient => 
          sendTemplatedEmail('ambassador_application_notification', recipient.email, {
            name: formData.name,
            ministry: formData.ministry,
            motivation: formData.motivation
          })
        ));
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting ambassador application:', err);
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
                Application Received!
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Thank you for your interest in becoming an ambassador! We'll review your application and get back to you soon.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <BlobButton to="/join">
                  Back to Join P4C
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
        <section className="relative bg-white py-20 md:py-28 overflow-hidden">
          <DecorativeRectangle top="60px" right="10%" width={120} height={120} rotation={12} />
          <DecorativeRectangle bottom="40px" left="5%" width={100} height={100} rotation={-8} opacity={0.15} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6 tracking-tight">
              Become an <span className="text-gold">Ambassador</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Help connect your ministry to the greater Church at Purdue. Be a bridge-builder and represent your community in the P4C network.
            </p>
          </div>
        </section>

        {/* What is an Ambassador */}
        <section className="bg-gray-100 py-16 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
              <h2 className="font-heading font-bold text-2xl md:text-3xl text-gold mb-6">
                What is an Ambassador?
              </h2>
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  Ambassadors are students who represent their ministries within the Purdue for Christ network. They serve as liaisons between their ministry and the broader Christian community on campus.
                </p>
                <p>
                  <strong>Responsibilities include:</strong>
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Attending monthly P4C general meetings (first Saturday of each month)</li>
                  <li>Sharing updates about your ministry's events and initiatives</li>
                  <li>Facilitating collaboration between ministries</li>
                  <li>Helping students find the right ministry fit</li>
                  <li>Praying for the Church at Purdue</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Application Form */}
        <section className="bg-white py-20 px-6">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-heading font-bold text-3xl text-gray-900 mb-8 text-center">
              Ambassador Application
            </h2>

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
                  <label className="block text-sm font-bold text-gray-700 mb-2">Full Name *</label>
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
                      placeholder="your@purdue.edu"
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

              {/* Ministry Info */}
              <div className="space-y-4 pt-6 border-t border-gray-200">
                <h3 className="font-heading font-bold text-xl text-gray-900 mb-4">Ministry Information</h3>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Which ministry do you represent? *</label>
                  <input
                    type="text"
                    name="ministry"
                    value={formData.ministry}
                    onChange={handleChange}
                    required
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none"
                    placeholder="e.g., Cru, Salt Company, Chi Alpha"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">How are you involved in this ministry? *</label>
                  <textarea
                    name="involvement"
                    value={formData.involvement}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none resize-none"
                    placeholder="Describe your role and involvement (e.g., student leader, small group leader, regular attender)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Why do you want to be an ambassador? *</label>
                  <textarea
                    name="motivation"
                    value={formData.motivation}
                    onChange={handleChange}
                    required
                    rows={4}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-gold focus:outline-none resize-none"
                    placeholder="Share your heart for unity and collaboration among ministries at Purdue"
                  />
                </div>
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
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </BlobButton>
                <p className="text-center text-sm text-gray-500 mt-4">
                  We'll review your application and follow up via email.
                </p>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import React, { useState } from 'react';
import { Share2, Compass, Heart, CheckCircle } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangles, DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BrushStrokeText } from '../components/shared/BrushStrokeText';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';
import { sendTemplatedEmail } from '../utils/emailService';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
];

const howToHelp = [
  {
    icon: Share2,
    title: 'Share This Site',
    description: 'Send your student the link to explore ministries that fit their interests.',
  },
  {
    icon: Compass,
    title: 'Encourage Exploration',
    description: 'Remind them it\'s okay to visit different groups to find the right fit.',
  },
  {
    icon: Heart,
    title: 'Pray for Them',
    description: 'Pray for their spiritual journey and the community they\'ll find.',
  },
];

export function ParentsPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    parentName: '',
    studentName: '',
    studentEmail: '',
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
      // Save to database
      const { error: insertError } = await supabase
        .from('parent_referrals')
        .insert([
          {
            parent_name: formData.parentName,
            student_name: formData.studentName,
            student_email: formData.studentEmail,
            message: formData.message || null,
          },
        ]);

      if (insertError) throw insertError;

      // Send email to student using template
      try {
        await sendTemplatedEmail('parent_referral_student', formData.studentEmail, {
          student_name: formData.studentName,
          parent_name: formData.parentName,
        });

        // Notify Admins
        const { data: adminRecipients } = await supabase
          .from('notification_recipients')
          .select('email')
          .eq('form_type', 'parent_referral');

        if (adminRecipients && adminRecipients.length > 0) {
          await Promise.all(adminRecipients.map(recipient => 
            sendTemplatedEmail('parent_referral_notification', recipient.email, {
              parent_name: formData.parentName,
              student_name: formData.studentName,
              message: formData.message || 'No message provided'
            })
          ));
        }
      } catch (emailError) {
        console.error('Failed to send email (data saved):', emailError);
      }

      setSubmitted(true);
    } catch (err: any) {
      console.error('Error submitting parent referral:', err);
      setError(`Something went wrong: ${err.message || 'Please try again.'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-20 md:py-32 overflow-hidden">
          <DecorativeRectangles variant="minimal" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6 tracking-tight">
              Connect Your <span className="text-gold">Boilermaker</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
              Help your student find Christian community at Purdue.
            </p>
          </div>
        </section>

        {/* Why It Matters */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-2xl md:text-3xl leading-relaxed font-heading font-medium text-gray-800">
              <BrushStrokeText variant={1}>Faith community matters</BrushStrokeText>{' '}
              during college. Your student is navigating new challenges, making lifelong friends, and discovering who they are. Being part of a Christian community provides{' '}
              <BrushStrokeText variant={2}>support, accountability</BrushStrokeText>, and a place to{' '}
              <BrushStrokeText variant={3}>grow in faith</BrushStrokeText>{' '}
              during these formative years.
            </p>
          </div>
        </section>

        {/* How to Help */}
        <section className="bg-white py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900">
                How You Can Help
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              {howToHelp.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className={`group relative p-8 min-h-[280px] flex flex-col cursor-pointer ${idx === 1 ? 'md:mt-12' : ''}`}
                  >
                    <div
                      className="absolute inset-0 bg-gold/20 transition-all duration-500 ease-out group-hover:bg-gold/90 z-0"
                      style={{ borderRadius: BLOB_SHAPES[idx] }}
                    />
                    <div
                      className="absolute inset-0 bg-gold/10 transition-all duration-700 ease-out group-hover:scale-105 z-[-1]"
                      style={{ borderRadius: BLOB_SHAPES[(idx + 1) % 3], transform: 'rotate(1deg)' }}
                    />
                    
                    <div className="relative z-10">
                      <div className="w-12 h-12 mb-4 text-gold group-hover:text-white transition-colors">
                        <Icon className="w-full h-full" />
                      </div>
                      <h3 className="font-heading font-bold text-2xl text-gray-900 mb-3 group-hover:text-white transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed group-hover:text-white/90 transition-colors">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Resources for Parents */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-16">
              Resources for Parents
            </h2>

            <div className="flex flex-col md:flex-row justify-center items-center gap-6 md:gap-8">
              <BlobButton to="/ministries" variant="outline" size="lg" className="w-64">
                Ministry Directory
              </BlobButton>
              <BlobButton to="/resources#parents" variant="outline" size="lg" className="w-64">
                Resources
              </BlobButton>
              <BlobButton to="/contact" variant="outline" size="lg" className="w-64">
                Contact P4C
              </BlobButton>
            </div>
          </div>
        </section>

        {/* Student Referral Form */}
        <section className="bg-white py-20 px-6 md:px-12">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-4">
                Want us to reach out to your student?
              </h2>
              <p className="text-lg text-gray-600">
                We can send them a personal invite to explore Christian community at Purdue.
              </p>
            </div>

            {submitted ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-gold" />
                </div>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-4">
                  Thank you!
                </h3>
                <p className="text-gray-600">
                  We've sent an email to your student. They'll hear from us soon!
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-6 bg-white p-8 rounded-2xl border-2 border-gray-100 shadow-sm"
              >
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

                <div>
                  <label htmlFor="parentName" className="block text-sm font-bold text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="parentName"
                    value={formData.parentName}
                    onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gold focus:border-gold outline-none transition-shadow"
                    placeholder="Your name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="studentName" className="block text-sm font-bold text-gray-700 mb-2">
                      Student's Name
                    </label>
                    <input
                      type="text"
                      id="studentName"
                      value={formData.studentName}
                      onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gold focus:border-gold outline-none transition-shadow"
                      placeholder="Student's name"
                    />
                  </div>
                  <div>
                    <label htmlFor="studentEmail" className="block text-sm font-bold text-gray-700 mb-2">
                      Student's Email
                    </label>
                    <input
                      type="email"
                      id="studentEmail"
                      value={formData.studentEmail}
                      onChange={(e) => setFormData({ ...formData, studentEmail: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gold focus:border-gold outline-none transition-shadow"
                      placeholder="student@purdue.edu"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-bold text-gray-700 mb-2">
                    Message <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gold focus:border-gold outline-none transition-shadow resize-none"
                    placeholder="Anything you'd like us to know..."
                  />
                </div>

                {/* Error Display */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                <div className="pt-4 flex justify-center">
                  <BlobButton type="submit" size="lg" className="w-full md:w-auto min-w-[200px]" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send Invite'}
                  </BlobButton>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

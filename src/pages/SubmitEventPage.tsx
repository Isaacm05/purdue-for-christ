import React, { useState } from 'react';
import { Calendar, CheckCircle, ChevronDown } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';

const EVENT_TYPES = ['Worship Night', 'Bible Study', 'Social/Fellowship', 'Service Project', 'Conference', 'Other'];
const MINISTRIES = ['Campus House', 'Cru', 'Navigators', 'RUF', 'InterVarsity', 'BCM', 'P4C Collective', 'Other'];

export function SubmitEventPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    eventName: '',
    ministry: '',
    eventType: '',
    date: '',
    time: '',
    location: '',
    description: '',
    contactEmail: '',
    website: '',
    submitterName: '',
    submitterEmail: '',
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
        .from('events')
        .insert([
          {
            title: formData.eventName,
            ministry: formData.ministry,
            date: formData.date,
            time: formData.time,
            location: formData.location,
            description: formData.description,
            website: formData.website || null,
          },
        ]);

      if (insertError) {
        throw insertError;
      }

      // TODO: Send notification to admin

      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting event:', err);
      setError('Something went wrong. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
                Event Submitted!
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Thanks for sharing your event. We'll review it and add it to the calendar soon.
              </p>
              <BlobButton to="/events">
                Back to Events
              </BlobButton>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="bg-white py-20 px-6 relative overflow-hidden">
          <DecorativeRectangle top="40px" right="10%" width={100} height={100} rotation={12} opacity={0.2} />
          <DecorativeRectangle bottom="40px" left="5%" width={80} height={80} rotation={-6} opacity={0.1} />

          <div className="max-w-4xl mx-auto text-center relative z-10">

            <h1 className="font-heading text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight">
              Submit an <span className="text-gold">Event</span>
            </h1>

            <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Let other students know about your ministry's upcoming gatherings.
            </p>
          </div>
        </section>

        {/* Form */}
        <section className="bg-gray-200 py-20 px-6 md:px-8">
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Honeypot field - hidden from users, catches bots */}
              <input
                type="text"
                name="website_url"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ position: 'absolute', left: '-9999px' }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              {/* Event Details */}
              <div className="space-y-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">1</span>
                  Event Details
                </h3>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Event Name *</label>
                  <input
                    type="text"
                    name="eventName"
                    value={formData.eventName}
                    onChange={handleChange}
                    required
                    className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    placeholder="e.g. YHWH Night"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Hosting Ministry *</label>
                    <div className="relative">
                      <select
                        name="ministry"
                        value={formData.ministry}
                        onChange={handleChange}
                        required
                        className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="">Select ministry</option>
                        {MINISTRIES.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gold pointer-events-none" size={20} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Event Type *</label>
                    <div className="relative">
                      <select
                        name="eventType"
                        value={formData.eventType}
                        onChange={handleChange}
                        required
                        className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="">Select type</option>
                        {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gold pointer-events-none" size={20} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    required
                    className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none resize-none"
                    placeholder="Tell people what to expect..."
                  />
                </div>
              </div>

              {/* When & Where */}
              <div className="space-y-6 pt-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">2</span>
                  When & Where
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Date *</label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Time *</label>
                    <input
                      type="text"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="e.g. 7:00 PM"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Location *</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    placeholder="e.g. Stewart Center 302"
                  />
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-6 pt-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">3</span>
                  Contact Info
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Contact Email *</label>
                    <input
                      type="email"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="event@ministry.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Event Website <span className="font-normal text-gray-400">(optional)</span></label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="https://"
                    />
                  </div>
                </div>
              </div>

              {/* Submitter Info */}
              <div className="space-y-6 pt-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">4</span>
                  Your Information
                  <span className="text-sm font-normal text-gray-400 ml-auto">(Private)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Your Name *</label>
                    <input
                      type="text"
                      name="submitterName"
                      value={formData.submitterName}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Your Email *</label>
                    <input
                      type="email"
                      name="submitterEmail"
                      value={formData.submitterEmail}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* Submit */}
              <div className="pt-8 flex flex-col items-center gap-4">
                <BlobButton type="submit" size="lg" className="w-full md:w-auto min-w-[280px]" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Event'}
                </BlobButton>
                <p className="text-gray-500 text-sm">Events are reviewed before being published.</p>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import React, { useState, useRef } from 'react';
import { Upload, Check, ChevronDown, X, CheckCircle, Image } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';
import { sendTemplatedEmail } from '../utils/emailService';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function SubmitMinistryPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    ministryName: '',
    description: '',
    smallGroups: '',
    smallGroupsOther: '',
    meetingDay: '',
    meetingTime: '',
    address: '',
    room: '',
    contactEmail: '',
    websiteUrl: '',
    instagram: '',
    submitterName: '',
    submitterEmail: '',
    submitterRole: '',
    interestedInAmbassador: false,
  });
  const [picture, setPicture] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      // Determine type (ministry or church) from URL or default to ministry
      const isChurch = window.location.pathname.includes('church');
      const meetingLocation = formData.room
        ? `${formData.address}, ${formData.room}`
        : formData.address;

      const campusGroups = formData.smallGroups === 'other'
        ? [formData.smallGroupsOther]
        : formData.smallGroups ? [formData.smallGroups] : [];

      const { error: insertError } = await supabase
        .from('ministry_submissions')
        .insert([
          {
            ministry_name: formData.ministryName,
            type: isChurch ? 'church' : 'ministry',
            description: formData.description,
            meeting_time: `${formData.meetingDay} ${formData.meetingTime}`,
            meeting_location: meetingLocation,
            website: formData.websiteUrl || null,
            instagram: formData.instagram || null,
            contact_name: formData.submitterName,
            contact_email: formData.submitterEmail || formData.contactEmail,
            contact_phone: null,
            campus_groups: campusGroups.length > 0 ? campusGroups : null,
            status: 'pending',
          },
        ]);

      if (insertError) {
        throw insertError;
      }

      // TODO: Handle picture upload to storage

      // Notify Admins
      const { data: adminRecipients } = await supabase
        .from('notification_recipients')
        .select('email')
        .eq('form_type', 'ministry_submission');

      if (adminRecipients && adminRecipients.length > 0) {
        await Promise.all(adminRecipients.map(recipient =>
          sendTemplatedEmail('ministry_submission_notification', recipient.email, {
            ministry_name: formData.ministryName,
            contact_name: formData.submitterName,
            contact_email: formData.submitterEmail || formData.contactEmail,
            description: formData.description
          })
        ));
      }

      // If interested in ambassador, add to ambassador applications
      if (formData.interestedInAmbassador) {
        const { error: ambassadorError } = await supabase
          .from('ambassador_applications')
          .insert([
            {
              name: formData.submitterName,
              email: formData.submitterEmail || formData.contactEmail,
              ministry: formData.ministryName,
              motivation: `Submitted via ministry form for ${formData.ministryName}`,
              status: 'pending',
            },
          ]);

        if (ambassadorError) {
          console.error('Error creating ambassador application:', ambassadorError);
        } else {
          // Send confirmation email to user
          try {
            await sendTemplatedEmail('ministry_ambassador_interest', formData.submitterEmail || formData.contactEmail, {
              name: formData.submitterName,
              email: formData.submitterEmail || formData.contactEmail,
              ministry: formData.ministryName
            });
          } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
          }

          // Notify admins about ambassador application
          const { data: ambassadorRecipients } = await supabase
            .from('notification_recipients')
            .select('email')
            .eq('form_type', 'ambassador_application');

          if (ambassadorRecipients && ambassadorRecipients.length > 0) {
            await Promise.all(ambassadorRecipients.map(recipient =>
              sendTemplatedEmail('ambassador_application_notification', recipient.email, {
                name: formData.submitterName,
                ministry: formData.ministryName,
                motivation: `Submitted via ministry form for ${formData.ministryName}`
              })
            ));
          }
        }
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting ministry:', err);
      setError('Something went wrong. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: (e.target as HTMLInputElement).checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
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
                Thank you!
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Your ministry has been submitted for review. We'll reach out if we have any questions.
              </p>
              <BlobButton to="/ministries">
                Back to Ministries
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
          <DecorativeRectangle top="40px" right="10%" width={128} height={128} rotation={12} opacity={0.2} />
          <DecorativeRectangle bottom="40px" left="5%" width={96} height={96} rotation={-6} opacity={0.1} filled />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h1 className="font-heading text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight">
              Add Your{' '}
              <span className="relative inline-block text-gold">
                Ministry
              </span>
            </h1>

            <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Join the network of vibrant ministries serving students at Purdue. All submissions are reviewed before publishing.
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

              {/* Ministry Details */}
              <div className="space-y-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">1</span>
                  Ministry Details
                </h3>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Ministry Name *</label>
                  <input
                    type="text"
                    name="ministryName"
                    value={formData.ministryName}
                    onChange={handleChange}
                    required
                    className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none text-gray-800"
                    placeholder="e.g. Grace Youth Fellowship"
                  />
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
                    placeholder="Tell us about your ministry's mission and activities..."
                  />
                  <p className="text-sm text-gray-500">Max 300 characters</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Do you offer small groups? *</label>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="smallGroups"
                        value="no"
                        checked={formData.smallGroups === 'no'}
                        onChange={(e) => {
                          setFormData({ ...formData, smallGroups: e.target.value, smallGroupsOther: '' });
                        }}
                        required
                        className="mt-1 w-4 h-4 text-gold border-gray-300 focus:ring-gold"
                      />
                      <span className="text-gray-700">No, we do not offer small groups.</span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="smallGroups"
                        value="bible-studies"
                        checked={formData.smallGroups === 'bible-studies'}
                        onChange={(e) => {
                          setFormData({ ...formData, smallGroups: e.target.value, smallGroupsOther: '' });
                        }}
                        required
                        className="mt-1 w-4 h-4 text-gold border-gray-300 focus:ring-gold"
                      />
                      <span className="text-gray-700">Yes, they are bible studies.</span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="smallGroups"
                        value="life-groups"
                        checked={formData.smallGroups === 'life-groups'}
                        onChange={(e) => {
                          setFormData({ ...formData, smallGroups: e.target.value, smallGroupsOther: '' });
                        }}
                        required
                        className="mt-1 w-4 h-4 text-gold border-gray-300 focus:ring-gold"
                      />
                      <span className="text-gray-700">Yes, they are life groups.</span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="smallGroups"
                        value="house-churches"
                        checked={formData.smallGroups === 'house-churches'}
                        onChange={(e) => {
                          setFormData({ ...formData, smallGroups: e.target.value, smallGroupsOther: '' });
                        }}
                        required
                        className="mt-1 w-4 h-4 text-gold border-gray-300 focus:ring-gold"
                      />
                      <span className="text-gray-700">Yes, they are house churches.</span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="smallGroups"
                        value="other"
                        checked={formData.smallGroups === 'other'}
                        onChange={(e) => {
                          setFormData({ ...formData, smallGroups: e.target.value });
                        }}
                        required
                        className="mt-1 w-4 h-4 text-gold border-gray-300 focus:ring-gold"
                      />
                      <span className="text-gray-700">Other:</span>
                    </label>
                    {formData.smallGroups === 'other' && (
                      <div className="ml-7">
                        <input
                          type="text"
                          name="smallGroupsOther"
                          value={formData.smallGroupsOther}
                          onChange={handleChange}
                          required
                          className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                          placeholder="Please specify..."
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Logistics */}
              <div className="space-y-6 pt-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">2</span>
                  Logistics & Contact
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Meeting Day *</label>
                    <div className="relative">
                      <select
                        name="meetingDay"
                        value={formData.meetingDay}
                        onChange={handleChange}
                        required
                        className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="">Select day</option>
                        {DAYS.map(day => <option key={day} value={day}>{day}</option>)}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gold pointer-events-none" size={20} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Meeting Time *</label>
                    <input
                      type="text"
                      name="meetingTime"
                      value={formData.meetingTime}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="e.g. 7:00 PM"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Address *</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="e.g. 610 Purdue Mall"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Room <span className="font-normal text-gray-400">(optional)</span></label>
                    <input
                      type="text"
                      name="room"
                      value={formData.room}
                      onChange={handleChange}
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="e.g. Room 302"
                    />
                  </div>
                </div>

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
                      placeholder="contact@ministry.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">Website <span className="font-normal text-gray-400">(optional)</span></label>
                    <input
                      type="url"
                      name="websiteUrl"
                      value={formData.websiteUrl}
                      onChange={handleChange}
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="https://"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Instagram <span className="font-normal text-gray-400">(optional)</span></label>
                  <input
                    type="text"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    placeholder="@yourministry"
                  />
                </div>
              </div>

              {/* Ministry Picture Upload */}
              <div className="space-y-6 pt-6">
                <h3 className="text-xl font-heading font-bold text-gray-800 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">3</span>
                  Ministry Picture <span className="font-normal text-gray-400 text-base">(optional)</span>
                </h3>

                <div
                  className={`relative w-full h-48 blob-upload transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer ${isDragging ? 'bg-gold/10 scale-[1.02]' : 'bg-white hover:bg-gray-50'}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.[0]) setPicture(e.dataTransfer.files[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && setPicture(e.target.files[0])}
                  />

                  {picture ? (
                    <div className="flex flex-col items-center gap-3 z-10">
                      <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center text-gold">
                        <Check size={32} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">{picture.name}</p>
                        <p className="text-sm text-gray-500">{(picture.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setPicture(null); }}
                        className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 p-6">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-2">
                        <Image size={24} />
                      </div>
                      <p className="font-bold text-gray-700">Upload a picture of your ministry</p>
                      <p className="text-sm text-gray-400">PNG, JPG or GIF (max. 3MB)</p>
                    </div>
                  )}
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

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">Your Role in Ministry *</label>
                  <input
                    type="text"
                    name="submitterRole"
                    value={formData.submitterRole}
                    onChange={handleChange}
                    required
                    className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                    placeholder="e.g. Student Leader, President, Staff"
                  />
                </div>

                {/* Ambassador Interest */}
                <div className="pt-4">
                  <label className="flex items-start gap-4 cursor-pointer group">
                    <div className="relative shrink-0 mt-1">
                      <input
                        type="checkbox"
                        name="interestedInAmbassador"
                        checked={formData.interestedInAmbassador}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded border-2 transition-colors flex items-center justify-center ${
                        formData.interestedInAmbassador 
                          ? 'bg-gold border-gold' 
                          : 'border-gray-300 group-hover:border-gold/50'
                      }`}>
                        {formData.interestedInAmbassador && <Check size={16} className="text-white" />}
                      </div>
                    </div>
                    <div>
                      <span className="font-bold text-gray-800 block">
                        Interested in becoming a P4C Ambassador?
                      </span>
                      <span className="text-sm text-gray-500">
                        Ambassadors serve as reliable contacts between P4C and their ministry, helping advance the cause of Reaching Purdue for Christ Together.
                      </span>
                    </div>
                  </label>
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
                  {submitting ? 'Submitting...' : 'Submit Ministry'}
                </BlobButton>
                <p className="text-gray-500 text-sm">We'll review and reach out if needed.</p>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

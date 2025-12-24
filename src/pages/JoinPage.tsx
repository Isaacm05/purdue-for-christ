import React from 'react';
import { Calendar, Clock, MapPin, Mail } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BrushStrokeText } from '../components/shared/BrushStrokeText';
import { BlobButton } from '../components/shared/BlobButton';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
];

const ministryAmbassadors = [
  { ministry: 'Acts2Fellowship', names: ['Ethan Portscheller'] },
  { ministry: 'Beta Upsilon Chi', names: ['Mitchell Carpenter'] },
  { ministry: 'Bridges', names: ['Ethan Baird'] },
  { ministry: 'Chi Alpha', names: ['Jordan Rang'] },
  { ministry: 'Christian Student Center', names: ['Alex Ruch'] },
  { ministry: 'Christian Pharmacists Fellowship International', names: ['Adison Smith'] },
  { ministry: 'Cooperative Christisans Council', names: ['Marli Ransom'] },
  { ministry: 'Cru', names: ['Esther McCaig'] },
  { ministry: 'Delight', names: ['Elaina Carr'] },
  { ministry: 'Greek IV', names: ['Robbie Welp'] },
  { ministry: 'Joshua House', names: ['Trey Henson'] },
  { ministry: 'Next Generation Young Adult Minsitry', names: ['Drake Shadle'] },
  { ministry: 'Purdue Bible Fellowship', names: ['Kent Hamstra'] },
  { ministry: 'Purdue Young Group', names: ['Simon Lugenbuhl'] },
  { ministry: 'Ratio Christi', names: ['Levi Brush'] },
  { ministry: 'Ruth House', names: ['Cami Clouser'] },
  { ministry: 'Salt Company', names: ['Grant Kauffman', 'Natalia Hombs', 'Isaac Mei'] },
  { ministry: 'Stewart Cooperative', names: ['Ella Crane'] },
  { ministry: 'The Porch', names: ['Sydney Hillard'] },
  { ministry: 'Unhurried', names: ['Kaity Hofmann'] },
  { ministry: 'Young Life', names: ['EJ Camacho'] },
  { ministry: 'Ambassadors-at-Large', names: ['Adrian Calderon', 'Leonard Fan'] },
];

const staffAmbassadors = [
  { ministry: 'Acts2Fellowship', name: 'Roy Lo' },
  { ministry: 'China Outreach Ministry', name: 'Alden Oulman' },
  { ministry: 'Grace Campus Fellowship', name: 'Andrew Bovenmyer' },
  { ministry: 'International Students Incorporated', name: 'Steve Flammini' },
];

export function JoinPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-20 md:py-32 overflow-hidden">
          <DecorativeRectangle top="60px" right="10%" width={120} height={120} rotation={12} />
          <DecorativeRectangle bottom="40px" left="5%" width={100} height={100} rotation={-8} opacity={0.15} />
          <DecorativeRectangle top="40%" left="15%" width={60} height={60} rotation={45} opacity={0.1} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6 tracking-tight">
              Join <span className="text-gold">Purdue for Christ</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed mb-8">
              Be part of something bigger than any one ministry. Help us{' '}
              <BrushStrokeText variant={1}>reach Purdue for Christ</BrushStrokeText> — together.
            </p>
            <BlobButton href="https://groupme.com/join_group/99554526/GnRK5dsB" size="lg">
              P4C GroupMe
            </BlobButton>
          </div>
        </section>

        {/* The Meetings */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 mb-12 text-center">
              The Meetings
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Meeting Details */}
              <div className="relative bg-gold/20 p-8 md:p-12 shadow-lg" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-8">
                  General Meeting Details
                </h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center shrink-0">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-heading font-bold text-lg text-gray-900 mb-1">When</p>
                      <p className="text-gray-700 text-base">The First Saturday of Every Month</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-heading font-bold text-lg text-gray-900 mb-1">Time</p>
                      <p className="text-gray-700 text-base">11:00am - 12:30pm</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-heading font-bold text-lg text-gray-900 mb-1">Location</p>
                      <p className="text-gray-700 text-base">Joshua House Third Floor: 24 N Russell St, West Lafayette, IN</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Image with blob frame */}
              <div className="relative">
                <div className="relative overflow-hidden shadow-2xl border-4 border-gold" style={{ borderRadius: BLOB_SHAPES[1] }}>
                  <img
                    src="/meetings-image.jpg"
                    alt="P4C Meeting"
                    className="w-full h-auto max-h-[400px] object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ministry Ambassadors */}
        <section className="bg-white py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 mb-4 text-center">
              Ministry Ambassadors
            </h2>
            <p className="text-center text-gray-600 mb-6 max-w-3xl mx-auto">
              Each ministry can have as many ambassadors as are called. Below are the senior ambassadors from their respective ministries.
            </p>
            <div className="text-center mb-12">
              <p className="text-lg text-gray-700 leading-relaxed mb-6 max-w-2xl mx-auto">
                Does your ministry have an ambassador? Join them! If they don't, help connect your ministry to the Church at Purdue by becoming an ambassador.
              </p>
              <BlobButton to="/be-an-ambassador" size="lg">
                Apply to Be an Ambassador
              </BlobButton>
            </div>
            
            {/* Ministry Ambassadors List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 mb-16">
              {ministryAmbassadors.map((ambassador, idx) => (
                <div key={idx} className="border-b border-gray-200 pb-4">
                  <h4 className="font-heading font-bold text-lg text-gray-900 mb-1">
                    {ambassador.ministry}
                  </h4>
                  <div className="text-gray-600">
                    {ambassador.names.map((name, nameIdx) => (
                      <p key={nameIdx}>{name}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Staff Ambassadors Subsection */}
            <div>
              <h3 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-4 text-center">
                Staff Ambassadors
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 max-w-4xl mx-auto">
                {staffAmbassadors.map((ambassador, idx) => (
                  <div key={idx} className="border-b border-gray-200 pb-4">
                    <h4 className="font-heading font-bold text-lg text-gray-900 mb-1">
                      {ambassador.ministry}
                    </h4>
                    <p className="text-gray-600">
                      {ambassador.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="bg-white py-20 px-6 md:px-12">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 mb-6">
              Questions About Ambassadorship?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Reach out to us and we'll help you get connected.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <BlobButton href="mailto:purdueforchrist@gmail.com" size="lg">
                <Mail className="w-5 h-5 mr-2" />
                Contact Us
              </BlobButton>
              <BlobButton to="/contact" variant="outline" size="lg">
                Contact Form
              </BlobButton>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

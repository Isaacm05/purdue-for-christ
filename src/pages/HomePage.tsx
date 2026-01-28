import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangles, DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BrushStrokeText } from '../components/shared/BrushStrokeText';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
];

const values = [
  { title: 'Unity', desc: 'Breaking down walls between ministries to worship and serve as one body.' },
  { title: 'Mobilization', desc: 'Equipping students to reach their peers with the hope of the gospel.' },
  { title: 'Kingdom Impact', desc: "Seeing God move powerfully across Purdue's campus through collective action." },
];

interface Event {
  id: string;
  title: string;
  ministry?: string;
  date: string;
  time?: string;
  location?: string;
}

const resources = [
  { title: 'Resources', desc: 'Find community and relationship building resources.', link: '/resources' },
  { title: 'Ministry Directory', desc: 'Explore Christian ministries serving Purdue students.', link: '/ministries' },
  { title: 'Event Calendar', desc: 'Stay connected with upcoming events across campus ministries.', link: '/events' },
];

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function HomePage() {
  const [scrollY, setScrollY] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      // Create local date string YYYY-MM-DD to avoid UTC timezone issues
      const today = new Date();
      const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .gte('date', localDate)
        .order('date', { ascending: true })
        .limit(3);

      if (error) throw error;
      setUpcomingEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const scale = 1 + Math.min(scrollY / 1000, 0.5);
  const descriptionOpacity = Math.max(1 - scrollY / 300, 0);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="relative min-h-screen flex flex-col justify-center px-6 md:px-12 pt-20 bg-white overflow-hidden">
          <DecorativeRectangle top="80px" left="40px" width={128} height={128} rotation={12} />
          <DecorativeRectangle top="128px" right="128px" width={80} height={80} rotation={-6} opacity={0.15} />
          <DecorativeRectangle top="33%" left="25%" width={64} height={64} rotation={45} opacity={0.1} />
          <DecorativeRectangle bottom="160px" right="80px" width={96} height={96} rotation={-12} />
          <DecorativeRectangle bottom="33%" left="64px" width={112} height={112} rotation={6} opacity={0.15} />

          <div className="max-w-7xl mx-auto w-full relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="flex flex-col gap-6 relative z-20">
                <div style={{ transform: `scale(${scale})`, transition: 'transform 0.1s ease-out' }} className="origin-left">
                  <h1 className="font-heading font-bold leading-[0.9] tracking-tight text-gray-900">
                    <span className="text-6xl md:text-7xl lg:text-8xl block">Reach</span>
                    <span className="text-6xl md:text-7xl lg:text-8xl block mt-2">Purdue</span>
                    <span className="text-6xl md:text-7xl lg:text-8xl text-gold block">For Christ</span>
                  </h1>
                </div>
                <p 
                  className="text-lg md:text-xl text-gray-600 max-w-xl leading-relaxed transition-opacity duration-300"
                  style={{ opacity: descriptionOpacity }}
                >
                  Uniting Christian ministries at Purdue University to mobilize the body of Christ.
                </p>
                <div className="flex flex-wrap gap-4 mt-4" style={{ opacity: descriptionOpacity }}>
                  <BlobButton to="/ministries" size="lg">
                    Find a Ministry
                  </BlobButton>
                  <BlobButton to="/about" variant="outline" size="lg">
                    Learn More
                  </BlobButton>
                </div>
              </div>

              <div className="relative lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:w-[45%] z-10">
                <div className="relative overflow-hidden border-2 border-gold shadow-2xl animate-float">
                  <img src="/p4c-community-photo.png" alt="P4C Community" className="w-full h-auto" />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gold/20 z-0" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 left-6 md:left-12 animate-bounce">
            <ArrowDown className="w-5 h-5 text-gray-400" />
          </div>
        </section>

        {/* Mission Statement */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-2xl md:text-4xl text-gray-900 leading-tight tracking-tight">
              We exist to <BrushStrokeText variant={1}>unite</BrushStrokeText> and{' '}
              <BrushStrokeText variant={2}>mobilize</BrushStrokeText> the body of Christ at Purdue.
            </h2>
          </div>
        </section>

        {/* Value Props */}
        <section className="bg-white py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {values.map((item, idx) => (
                <div
                  key={idx}
                  className="group relative p-8 min-h-[280px] flex flex-col justify-between cursor-pointer animate-fade-in-up"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div
                    className="absolute inset-0 bg-gold/20 transition-all duration-500 ease-out group-hover:bg-gold/90 group-hover:scale-[1.02] z-0"
                    style={{ borderRadius: BLOB_SHAPES[idx] }}
                  />
                  <div
                    className="absolute inset-0 bg-gold/10 transition-all duration-700 ease-out group-hover:scale-105 z-[-1]"
                    style={{ borderRadius: BLOB_SHAPES[(idx + 1) % 3], transform: 'rotate(1deg)' }}
                  />
                  
                  <div className="relative z-10">
                    <span className="text-xs font-bold tracking-widest mb-3 block text-gray-600 group-hover:text-white transition-colors">
                      0{idx + 1}
                    </span>
                    <h3 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-3 group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed group-hover:text-white/90 transition-colors">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Upcoming Events */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 tracking-tight">
                Upcoming Events
              </h2>
              <Link to="/events" className="text-gold hover:text-gray-900 transition-colors flex items-center gap-2 uppercase tracking-wide text-xs font-bold pb-1 border-b-2 border-gold hover:border-gray-900">
                View Full Calendar <Calendar className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {upcomingEvents.map((event, idx) => (
                <div
                  key={event.id}
                  className="group relative p-8 min-h-[280px] flex flex-col cursor-pointer animate-fade-in-up"
                  style={{ animationDelay: `${idx * 0.15}s` }}
                >
                  <div
                    className="absolute inset-0 bg-gold/20 transition-all duration-400 ease-out group-hover:bg-gold/90 z-0"
                    style={{ borderRadius: BLOB_SHAPES[idx] }}
                  />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      {/* Parse date manually to avoid timezone issues */}
                      {(() => {
                        const [, m, d] = event.date.split('-').map(Number);
                        return (
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-1 group-hover:text-white/80 transition-colors">
                              {MONTHS[m - 1]}
                            </span>
                            <span className="text-3xl font-heading font-bold text-gray-900 group-hover:text-white transition-colors">
                              {d}
                            </span>
                          </div>
                        );
                      })()}
                      {event.ministry && (
                        <span className="text-[10px] font-bold tracking-widest uppercase bg-gray-900/5 px-2 py-1 rounded text-gray-600 group-hover:bg-white/20 group-hover:text-white transition-colors">
                          {event.ministry}
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading font-bold text-xl md:text-2xl text-gray-900 mb-3 group-hover:text-white transition-colors">
                      {event.title}
                    </h3>

                    <div className="mt-auto flex flex-col gap-2 border-t border-gray-900/10 pt-4 group-hover:border-white/20 transition-colors">
                      {event.time && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 group-hover:text-white/90 transition-colors">
                          <Clock className="w-4 h-4" />
                          <span>{event.time}</span>
                        </div>
                      )}
                      {event.location && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 group-hover:text-white/90 transition-colors">
                          <MapPin className="w-4 h-4" />
                          <span>{event.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="bg-white py-20 px-6 md:px-12 border-y border-gray-200">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-gold mb-8 tracking-tight">
              Our Story
            </h2>
            <div className="space-y-5">
              <p className="text-lg md:text-xl text-gray-900 leading-relaxed">
                Purdue for Christ began with a simple belief:{' '}
                <BrushStrokeText variant={1}>God was ready to move</BrushStrokeText>{' '}
                at Purdue if His people were ready.
              </p>
              <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                In August 2023, students from across ministries gathered for{' '}
                <BrushStrokeText variant={2}>YHWH Night</BrushStrokeText> — a
                cross-ministry worship night centered not on asking anything of God,
                but simply worshiping Him for who He is. That night,{' '}
                <BrushStrokeText variant={3}>something new was born</BrushStrokeText>.
              </p>
              <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                What started as one night of worship became a movement. Today, P4C
                exists to{' '}
                <BrushStrokeText variant={4}>unite and mobilize the body of Christ</BrushStrokeText>{' '}
                at Purdue — building relationships, inspiring outreach, and reaching
                campus together.
              </p>
            </div>
            <div className="mt-8">
              <BlobButton to="/about" variant="outline">
                Read More About Us
              </BlobButton>
            </div>
          </div>
        </section>

        {/* Resources Preview */}
        <section className="bg-gray-200 py-20 px-6 md:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 tracking-tight">
                Resources
              </h2>
              <Link to="/resources" className="text-gold hover:text-gray-900 transition-colors flex items-center gap-2 uppercase tracking-wide text-xs font-bold pb-1 border-b-2 border-gold hover:border-gray-900">
                View All Resources <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {resources.map((res, idx) => (
                <Link
                  key={idx}
                  to={res.link}
                  className="group relative p-6 md:p-8 min-h-[160px] animate-fade-in-up"
                  style={{ animationDelay: `${idx * 0.15}s` }}
                >
                  <div
                    className="absolute inset-0 bg-gold/25 transition-all duration-400 ease-out group-hover:bg-gold/90 z-0"
                    style={{ borderRadius: BLOB_SHAPES[idx] }}
                  />
                  <div className="relative z-10">
                    <h3 className="font-heading font-bold text-xl text-gray-900 mb-2 group-hover:text-white transition-colors">
                      {res.title}
                    </h3>
                    <p className="text-sm text-gray-600 group-hover:text-white/90 transition-colors">
                      {res.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-white py-20 px-6 md:px-12 border-t border-gray-200">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-3xl md:text-5xl text-gray-900 tracking-tight mb-6">
              Join the <span className="text-gold">Movement</span>
            </h2>
            <p className="text-base text-gray-600 mb-10 max-w-2xl mx-auto">
              Connect with Christian ministries and
              get involved at Purdue.
            </p>

            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <BlobButton to="/ministries" size="lg">
                Explore Ministries
              </BlobButton>
              <BlobButton to="/join" variant="outline" size="lg">
                Get Involved
              </BlobButton>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

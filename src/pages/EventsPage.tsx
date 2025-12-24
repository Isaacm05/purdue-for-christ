import React, { useState } from 'react';
import { Calendar, Clock, MapPin, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';

interface Event {
  id: number;
  title: string;
  ministry: string;
  date: Date;
  time: string;
  location: string;
  description: string;
  website?: string;
  ministryId?: string;
}

const events: Event[] = [
  { id: 1, title: 'Weekly Worship Night', ministry: 'P4C Collective', date: new Date(2025, 0, 22), time: '7:00 PM', location: 'Stewart Center 302', description: 'Join us for worship and fellowship with students from across campus. All are welcome to this time of praise and community.', website: 'https://purdueforchrist.org' },
  { id: 2, title: 'Prayer Walk', ministry: 'Campus House', date: new Date(2025, 0, 25), time: '8:00 AM', location: 'Engineering Fountain', description: 'Walking the campus to pray for students, faculty, and the university. Meet at the fountain and we\'ll walk together.', ministryId: 'campus-house' },
  { id: 3, title: 'Community Dinner', ministry: 'Cru', date: new Date(2025, 0, 27), time: '6:30 PM', location: 'PMU Ballrooms', description: 'Free dinner and community building. Open to everyone! Great opportunity to meet new people and enjoy a meal together.', ministryId: 'cru' },
  { id: 4, title: 'Bible Study Kickoff', ministry: 'Navigators', date: new Date(2025, 1, 1), time: '8:00 PM', location: 'WALC 1018', description: 'Starting a new study through the book of Romans. All are welcome, no prior Bible knowledge needed.', ministryId: 'navigators' },
  { id: 5, title: 'Service Saturday', ministry: 'P4C Collective', date: new Date(2025, 1, 8), time: '9:00 AM', location: 'Meet at PMU', description: 'Serving the Lafayette community together. Lunch provided. We\'ll be working with local nonprofits on various projects.', website: 'https://purdueforchrist.org/events/service-saturday' },
  { id: 6, title: 'Worship & Prayer', ministry: 'BCM', date: new Date(2025, 1, 12), time: '7:30 PM', location: 'BCM House', description: 'An evening dedicated to worship and intercession for campus. Come expecting God to move!', ministryId: 'bcm' },
  { id: 7, title: 'YHWH Night', ministry: 'P4C Collective', date: new Date(2025, 1, 15), time: '7:00 PM', location: 'Elliott Hall of Music', description: 'Join hundreds of students from across campus ministries for a powerful night of unified worship. This semester\'s YHWH Night will feature worship teams from multiple ministries coming together to lead us in praise.', website: 'https://purdueforchrist.org/yhwh-night' },
  { id: 8, title: 'Small Group Leaders Training', ministry: 'RUF', date: new Date(2025, 1, 18), time: '6:00 PM', location: 'RUF House', description: 'Training session for current and prospective small group leaders. Learn best practices for facilitating discussions and shepherding your group.', ministryId: 'ruf' },
  { id: 9, title: 'Outreach Day', ministry: 'Other', date: new Date(2025, 1, 22), time: '2:00 PM', location: 'Memorial Mall', description: 'Join us as we share the Gospel with students on campus. Training provided beforehand for those who want it.' },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function EventsPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 0, 1)); // January 2025
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and total days
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Get events for current month
  const monthEvents = events.filter(e => 
    e.date.getMonth() === month && e.date.getFullYear() === year
  );

  // Get events for a specific day
  const getEventsForDay = (day: number) => {
    return monthEvents.filter(e => e.date.getDate() === day);
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Generate calendar days
  const calendarDays = [];
  
  // Empty cells for days before the first day of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-16 md:py-24 overflow-hidden">
          <DecorativeRectangle top="80px" right="64px" width={112} height={112} rotation={12} />
          <DecorativeRectangle bottom="64px" left="96px" width={80} height={80} rotation={-6} opacity={0.15} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-heading font-bold tracking-tight mb-6 text-gray-900">
              Events
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Join us for worship, outreach, and community gatherings across campus.
            </p>
          </div>
        </section>

        {/* Calendar */}
        <section className="bg-gray-100 py-12 px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={prevMonth}
                className="p-3 hover:bg-gray-200 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </button>
              
              <h2 className="font-heading font-bold text-2xl md:text-3xl text-gray-900">
                {MONTHS[month]} {year}
              </h2>
              
              <button
                onClick={nextMonth}
                className="p-3 hover:bg-gray-200 rounded-full transition-colors"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {/* Days of week header */}
              <div className="grid grid-cols-7 border-b border-gray-200">
                {DAYS_OF_WEEK.map(day => (
                  <div key={day} className="py-3 text-center text-sm font-bold text-gray-500 uppercase tracking-wide">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar days */}
              <div className="grid grid-cols-7">
                {calendarDays.map((day, index) => {
                  const dayEvents = day ? getEventsForDay(day) : [];
                  const hasEvents = dayEvents.length > 0;
                  
                  return (
                    <div
                      key={index}
                      className={`min-h-[100px] md:min-h-[120px] border-b border-r border-gray-100 p-2 ${
                        day === null ? 'bg-gray-50' : 'bg-white'
                      }`}
                    >
                      {day !== null && (
                        <>
                          <span className={`inline-block w-8 h-8 text-center leading-8 text-sm font-medium rounded-full ${
                            hasEvents ? 'bg-gold/20 text-gold font-bold' : 'text-gray-700'
                          }`}>
                            {day}
                          </span>
                          
                          <div className="mt-1 space-y-1">
                            {dayEvents.slice(0, 2).map(event => (
                              <button
                                key={event.id}
                                onClick={() => setSelectedEvent(event)}
                                className="w-full text-left px-2 py-1 text-xs bg-gold/20 hover:bg-gold/40 rounded truncate transition-colors font-medium text-gray-800"
                              >
                                {event.title}
                              </button>
                            ))}
                            {dayEvents.length > 2 && (
                              <button
                                onClick={() => setSelectedEvent(dayEvents[2])}
                                className="text-xs text-gold font-bold hover:underline"
                              >
                                +{dayEvents.length - 2} more
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Upcoming Events List */}
        <section className="bg-white py-16 px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-8">
              Upcoming Events
            </h2>
            
            <div className="space-y-4">
              {events.slice(0, 6).map(event => (
                <button
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className="w-full flex items-center gap-4 md:gap-6 p-4 md:p-6 bg-gray-50 hover:bg-gold/10 rounded-xl transition-colors text-left group"
                >
                  {/* Date */}
                  <div className="shrink-0 w-16 text-center">
                    <span className="block text-xs font-bold text-gold uppercase">
                      {MONTHS[event.date.getMonth()].slice(0, 3)}
                    </span>
                    <span className="block text-3xl font-heading font-bold text-gray-900">
                      {event.date.getDate()}
                    </span>
                  </div>
                  
                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-bold text-lg text-gray-900 group-hover:text-gold transition-colors truncate">
                      {event.title}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {event.ministry} • {event.time} • {event.location}
                    </p>
                  </div>
                  
                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gold transition-colors shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Calendar CTA */}
        <section className="bg-gray-100 py-16 px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-4">
              Want the full calendar?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Subscribe to stay updated on all events across campus ministries.
            </p>
            <BlobButton href="#" size="lg">
              <Calendar className="w-5 h-5 mr-2" />
              Subscribe to Calendar
            </BlobButton>
          </div>
        </section>

        {/* Submit Event */}
        <section className="bg-white py-16 px-4 md:px-8 border-t border-gray-200">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-4">
              Hosting an event?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Let other students know about your ministry's upcoming gatherings.
            </p>
            <BlobButton to="/submit-event" variant="outline" size="lg">
              Submit an Event
            </BlobButton>
          </div>
        </section>
      </main>

      <Footer />

      {/* Event Detail Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gold/20 p-6 relative">
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-4 right-4 p-2 hover:bg-white/50 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
                
                <div className="flex items-start gap-4">
                  <div className="text-center">
                    <span className="block text-xs font-bold text-gold uppercase">
                      {MONTHS[selectedEvent.date.getMonth()].slice(0, 3)}
                    </span>
                    <span className="block text-4xl font-heading font-bold text-gray-900">
                      {selectedEvent.date.getDate()}
                    </span>
                  </div>
                  <div>
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-gold mb-1">
                      {selectedEvent.ministry}
                    </span>
                    <h2 className="font-heading font-bold text-2xl text-gray-900">
                      {selectedEvent.title}
                    </h2>
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-6">
                <p className="text-gray-600 leading-relaxed mb-6">
                  {selectedEvent.description}
                </p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Clock className="w-5 h-5 text-gold" />
                    <span>{selectedEvent.time}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <MapPin className="w-5 h-5 text-gold" />
                    <span>{selectedEvent.location}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  {selectedEvent.website ? (
                    <BlobButton href={selectedEvent.website} target="_blank" rel="noopener noreferrer" className="flex-1">
                      Event Website
                    </BlobButton>
                  ) : selectedEvent.ministryId && selectedEvent.ministry !== 'Other' ? (
                    <BlobButton to={`/ministries?id=${selectedEvent.ministryId}`} className="flex-1">
                      View Ministry
                    </BlobButton>
                  ) : null}
                  <BlobButton onClick={() => setSelectedEvent(null)} variant="outline" className={selectedEvent.website || (selectedEvent.ministryId && selectedEvent.ministry !== 'Other') ? 'flex-1' : 'w-full'}>
                    Close
                  </BlobButton>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

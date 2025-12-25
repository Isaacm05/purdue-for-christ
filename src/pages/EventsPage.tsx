import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';
import { downloadICalendar } from '../utils/icalGenerator';

interface Event {
  id: string;
  title: string;
  ministry?: string;
  date: string;
  time?: string;
  location?: string;
  description: string;
  image_url?: string;
  recurrence?: string;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function EventsPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      // Get start of current month in local time to ensure calendar is populated correctly
      const today = new Date();
      const startOfMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .gte('date', startOfMonth)
        .order('date', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and total days
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Filter for upcoming events (today or future)
  const upcomingEvents = events.filter(e => {
    const [y, m, d] = e.date.split('-').map(Number);
    const eventDate = new Date(y, m - 1, d); // Local midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return eventDate >= today;
  });

  // Get events for current month
  const monthEvents = events.filter(e => {
    const [y, m, d] = e.date.split('-').map(Number);
    return m - 1 === month && y === year;
  });

  // Get events for a specific day
  const getEventsForDay = (day: number) => {
    return monthEvents.filter(e => {
      const [_, __, d] = e.date.split('-').map(Number);
      return d === day;
    });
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

            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading events...</p>
              </div>
            ) : upcomingEvents.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No upcoming events. Check back soon!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.slice(0, 6).map(event => {
                  const [y, m, d] = event.date.split('-').map(Number);
                  return (
                    <button
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className="w-full flex items-center gap-4 md:gap-6 p-4 md:p-6 bg-gray-50 hover:bg-gold/10 rounded-xl transition-colors text-left group"
                    >
                      {/* Date */}
                      <div className="shrink-0 w-16 text-center">
                        <span className="block text-xs font-bold text-gold uppercase">
                          {MONTHS[m - 1].slice(0, 3)}
                        </span>
                        <span className="block text-3xl font-heading font-bold text-gray-900">
                          {d}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading font-bold text-lg text-gray-900 group-hover:text-gold transition-colors truncate">
                          {event.title}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">
                          {event.ministry && `${event.ministry} • `}{event.time && `${event.time} • `}{event.location || 'TBA'}
                        </p>
                      </div>

                      {/* Arrow */}
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gold transition-colors shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Calendar CTA */}
        <section className="bg-gray-100 py-16 px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-4">
              Want the full calendar?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Download calendar file to add all events to Google Calendar, Apple Calendar, or Outlook.
            </p>
            <BlobButton onClick={() => downloadICalendar(events)} size="lg">
              <Download className="w-5 h-5 mr-2" />
              Download Calendar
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
                      {MONTHS[parseInt(selectedEvent.date.split('-')[1]) - 1].slice(0, 3)}
                    </span>
                    <span className="block text-4xl font-heading font-bold text-gray-900">
                      {parseInt(selectedEvent.date.split('-')[2])}
                    </span>
                  </div>
                  <div>
                    {selectedEvent.ministry && (
                      <span className="inline-block text-xs font-bold uppercase tracking-widest text-gold mb-1">
                        {selectedEvent.ministry}
                      </span>
                    )}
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
                  {selectedEvent.image_url && (
                    <BlobButton href={selectedEvent.image_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                      View Image
                    </BlobButton>
                  )}
                  <BlobButton onClick={() => setSelectedEvent(null)} variant="outline" className={selectedEvent.image_url ? 'flex-1' : 'w-full'}>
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

// Generate iCal format for calendar subscriptions
interface Event {
  id: string;
  title: string;
  ministry?: string;
  date: string;
  time?: string;
  location?: string;
  description: string;
  website?: string;
}

export function generateICalendar(events: Event[]): string {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  let ical = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Purdue for Christ//Events Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:P4C Events',
    'X-WR-TIMEZONE:America/Indiana/Indianapolis',
    'X-WR-CALDESC:Purdue for Christ events and gatherings',
  ];

  events.forEach(event => {
    const eventDate = new Date(event.date);

    // Parse time if available
    let startDateTime = eventDate;
    if (event.time) {
      const [hours, minutes] = event.time.split(':').map(Number);
      startDateTime = new Date(eventDate);
      startDateTime.setHours(hours || 0, minutes || 0, 0, 0);
    }

    // End time is 1 hour after start by default
    const endDateTime = new Date(startDateTime);
    endDateTime.setHours(endDateTime.getHours() + 1);

    const formatDateTime = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}${month}${day}`;
    };

    // Escape special characters in text
    const escape = (text: string) => {
      return text
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\n/g, '\\n');
    };

    let summary = escape(event.title);
    if (event.ministry) {
      summary = `${escape(event.ministry)}: ${summary}`;
    }

    let description = escape(event.description);
    if (event.website) {
      description += `\\n\\nMore info: ${event.website}`;
    }

    ical.push('BEGIN:VEVENT');
    ical.push(`UID:${event.id}@purdueforchrist.org`);
    ical.push(`DTSTAMP:${timestamp}`);

    if (event.time) {
      // Time-based event
      ical.push(`DTSTART:${formatDateTime(startDateTime)}`);
      ical.push(`DTEND:${formatDateTime(endDateTime)}`);
    } else {
      // All-day event
      ical.push(`DTSTART;VALUE=DATE:${formatDate(eventDate)}`);
      const nextDay = new Date(eventDate);
      nextDay.setDate(nextDay.getDate() + 1);
      ical.push(`DTEND;VALUE=DATE:${formatDate(nextDay)}`);
    }

    ical.push(`SUMMARY:${summary}`);
    ical.push(`DESCRIPTION:${description}`);

    if (event.location) {
      ical.push(`LOCATION:${escape(event.location)}`);
    }

    ical.push('STATUS:CONFIRMED');
    ical.push('SEQUENCE:0');
    ical.push('END:VEVENT');
  });

  ical.push('END:VCALENDAR');

  return ical.join('\r\n');
}

export function downloadICalendar(events: Event[], filename: string = 'p4c-events.ics') {
  const icalContent = generateICalendar(events);
  const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

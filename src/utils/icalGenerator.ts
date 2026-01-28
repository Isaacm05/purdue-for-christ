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
    // Parse date manually to avoid timezone issues
    // new Date(string) interprets as UTC, causing off-by-one errors in western timezones
    const [year, month, day] = event.date.split('-').map(Number);
    const eventDate = new Date(year, month - 1, day);

    // Parse time if available
    let startDateTime = eventDate;
    if (event.time) {
      const [hours, minutes] = event.time.split(':').map(Number);
      startDateTime = new Date(year, month - 1, day, hours || 0, minutes || 0, 0, 0);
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
      // All-day event - use local date components to avoid timezone issues
      const dateStr = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
      ical.push(`DTSTART;VALUE=DATE:${dateStr}`);
      // End date for all-day events is exclusive, so use next day
      const nextDay = new Date(year, month - 1, day + 1);
      const nextDateStr = `${nextDay.getFullYear()}${String(nextDay.getMonth() + 1).padStart(2, '0')}${String(nextDay.getDate()).padStart(2, '0')}`;
      ical.push(`DTEND;VALUE=DATE:${nextDateStr}`);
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

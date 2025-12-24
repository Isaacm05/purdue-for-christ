# P4C Website - Remaining Tasks

## ✅ COMPLETED

### Database Integration
- [x] Events aligned with database (frontend/backend)
- [x] HomePage events fetch from database
- [x] EventsPage displays database events with calendar
- [x] Event creation form fixed (required fields match schema)
- [x] Delete All Events functionality added
- [x] Ministries/Churches page fetches from database
- [x] Dynamic filter extraction from database (no hardcoded categories)
- [x] SubmitEventPage saves to database

### Admin Dashboard
- [x] Admin login with Supabase Auth
- [x] Protected routes (stay logged in ~2 weeks)
- [x] `/admin` redirect (login or dashboard)
- [x] Manage Admins page (add/remove without Supabase dashboard)
- [x] Ministry Submissions approval
- [x] Manage Ministries (add/edit/delete directly)
- [x] Events Management (CRUD + bulk delete)
- [x] Bible Requests management
- [x] Contact Messages viewer
- [x] Ambassador Applications approval
- [x] Bible Inventory tracker

### Security
- [x] Bot protection (honeypot) on all public forms:
  - [x] Contact form
  - [x] Free Bible request
  - [x] Ambassador application
  - [x] Ministry submission
  - [x] Event submission
  - [x] Interest form

### UI/UX
- [x] Favicon HTML tags added (images saved to public/)
- [x] Meta description for SEO

---

## 🚧 IN PROGRESS / TODO

### Critical - Frontend/Backend Alignment
1. **Ministries/Churches Page** - NEXT PRIORITY
   - [ ] Fetch ministries from database instead of hardcoded data
   - [ ] Dynamic filter extraction from database (not hardcoded categories)
   - [ ] Update search/filter logic for new data structure
   - [ ] Handle optional fields (contact_email, contact_phone, website, meeting_time, meeting_location)

### High Priority Features
2. **Bot Protection** (Honeypot Method)
   - [ ] Add hidden field to all public forms
   - [ ] Reject submissions if honeypot filled
   - [ ] No CAPTCHA needed - invisible to users!

3. **Image Upload for Events**
   - [ ] Replace image URL text field with drag-and-drop
   - [ ] Integrate with file storage (Supabase Storage or Cloudinary)
   - [ ] Show image preview

### Medium Priority Features
4. **Email Notifications**
   - [ ] Set up email service (Resend or SendGrid)
   - [ ] Notify admin on every form submission:
     - Bible requests
     - Contact form
     - Ministry submissions
     - Event submissions
     - Ambassador applications

5. **Calendar Subscriptions**
   - [ ] Generate iCal feed endpoint
   - [ ] Add "Subscribe" buttons on events page
   - [ ] Support Google Calendar, Apple Calendar, Outlook

6. **Resources CMS**
   - [ ] Admin page to edit existing resource pages
   - [ ] Add new resource pages
   - [ ] Manage library sections (add/remove links)

### Automation Features
7. **Auto-email Parent Form**
   - [ ] When parent submits form, auto-email the student
   - [ ] Welcome email template

8. **Ambassador Auto-Ministry**
   - [ ] When ambassador approved, automatically create their ministry entry
   - [ ] Link ministry to ambassador

---

## 📋 Database Schema Notes

### Events Table (Supabase)
Required fields (NOT NULL):
- `title` - Event name
- `ministry` - Hosting organization
- `time` - Event time
- `location` - Where it's held
- `description` - Event details
- `date` - Event date

Optional fields:
- `ministry_id` - FK to ministries table
- `end_date`, `end_time` - For multi-day events
- `website` - Event-specific URL
- `is_recurring` - Boolean flag
- `recurrence_pattern` - weekly/biweekly/monthly

### Ministries Table (Supabase)
Structure:
- `id` (UUID)
- `name` (TEXT, NOT NULL)
- `type` ('ministry' or 'church')
- `description` (TEXT)
- `contact_email` (TEXT, optional)
- `contact_phone` (TEXT, optional)
- `website` (TEXT, optional)
- `meeting_time` (TEXT, optional)
- `meeting_location` (TEXT, optional)
- `filters` (TEXT[], array of tags)

---

## 🎯 Instructions for Next Session

### 1. Add Favicon Images
Save these three images to `public/` folder:
- `favicon-32x32.png` - 32x32px version of logo
- `favicon-16x16.png` - 16x16px version of logo
- `apple-touch-icon.png` - 180x180px version for iOS

### 2. Ministries Page Database Integration
File to update: `src/pages/MinistriesPage.tsx` (512 lines)

Key changes needed:
```typescript
// Add at top
import { supabase } from '../lib/supabase';

// Add state
const [ministries, setMinistries] = useState<Ministry[]>([]);
const [loading, setLoading] = useState(true);

// Add useEffect to load
useEffect(() => {
  loadMinistries();
}, []);

const loadMinistries = async () => {
  const { data, error } = await supabase
    .from('ministries')
    .select('*')
    .order('name', { ascending: true });

  if (error) console.error(error);
  setMinistries(data || []);
  setLoading(false);
};

// Extract unique filters dynamically
const allFilters = useMemo(() => {
  const filterSet = new Set<string>();
  ministries.forEach(m => {
    if (m.filters) {
      m.filters.forEach(f => filterSet.add(f));
    }
  });
  return ['All', ...Array.from(filterSet).sort()];
}, [ministries]);
```

### 3. Bot Protection Implementation
Add to ALL public forms (contact, free bible, ambassador, ministry submission, event submission):

```typescript
// Add hidden honeypot field
<input
  type="text"
  name="website"
  value={honeypot}
  onChange={(e) => setHoneypot(e.target.value)}
  style={{ position: 'absolute', left: '-9999px' }}
  tabIndex={-1}
  autoComplete="off"
/>

// Check before submission
if (honeypot) {
  console.log('Bot detected');
  return; // Silently reject
}
```

---

## 📊 Current Status

**Production URL**: https://p4c-j8zy4ginm-isaacm05s-projects.vercel.app

**Git Status**: All changes committed and deployed

**Database**: Supabase connected and working

**Remaining Work Estimate**:
- Ministries alignment: 1-2 hours
- Bot protection: 30 min
- Email notifications: 1-2 hours
- Other features: 3-4 hours
- **Total**: ~6-9 hours of development

---

## 🔗 Quick Links

- [Admin Dashboard](https://p4c-j8zy4ginm-isaacm05s-projects.vercel.app/admin/login)
- [Supabase Dashboard](https://supabase.com)
- [Vercel Dashboard](https://vercel.com)
- [Admin Setup Guide](./ADMIN_SETUP_GUIDE.md)

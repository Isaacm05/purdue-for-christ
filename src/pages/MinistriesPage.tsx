import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, ExternalLink, Mail, Users, Clock, MapPin, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';

interface Ministry {
  id: number;
  name: string;
  category: string;
  description: string;
  fullDescription: string;
  meeting: string;
  location?: string;
  website?: string;
  instagram?: string;
  email?: string;
  type: 'ministry' | 'church';
}

const MINISTRIES: Ministry[] = [
  {
    id: 1, name: 'Campus House', category: 'Worship', type: 'church',
    description: 'A non-denominational church right in the heart of campus.',
    fullDescription: 'Campus House is a vibrant, non-denominational church community located in the heart of Purdue\'s campus. We believe in creating a welcoming space where students can encounter Jesus, grow in their faith, and build lasting friendships.',
    meeting: 'Sundays 9:00 AM, 11:00 AM, 5:00 PM',
    location: '251 N Grant St',
    website: 'https://campushouse.org',
    instagram: 'https://instagram.com/campushouse',
    email: 'info@campushouse.org'
  },
  {
    id: 2, name: 'Cru', category: 'Fellowship', type: 'ministry',
    description: 'A caring community passionate about connecting people to Jesus Christ.',
    fullDescription: 'Cru at Purdue is part of a global movement of students passionate about knowing Jesus and making Him known. Through weekly large group meetings, small group Bible studies, and life-changing mission trips, we help students discover how a relationship with Jesus transforms every aspect of life.',
    meeting: 'Thursdays 8:00 PM',
    location: 'WTHR 200',
    website: 'https://purduecru.com',
    instagram: 'https://instagram.com/purduecru',
    email: 'purdue.cru@gmail.com'
  },
  {
    id: 3, name: 'Navigators', category: 'Bible Study', type: 'ministry',
    description: 'To know Christ, make Him known, and help others do the same.',
    fullDescription: 'The Navigators at Purdue focuses on deep, intentional discipleship through life-on-life relationships. Our approach emphasizes personal Bible study, Scripture memory, and one-on-one mentoring relationships.',
    meeting: 'Fridays 7:00 PM',
    website: 'https://navigators.org/purdue',
    instagram: 'https://instagram.com/navspurdue'
  },
  {
    id: 4, name: 'Reformed University Fellowship', category: 'Bible Study', type: 'ministry',
    description: 'RUF is a Christian ministry reaching students for Christ and equipping them to serve.',
    fullDescription: 'Reformed University Fellowship (RUF) is the campus ministry of the Presbyterian Church in America. We exist to reach students with the good news of Jesus Christ, build them up in their faith, and equip them to serve.',
    meeting: 'Wednesdays 7:30 PM',
    website: 'https://ruf.org/purdue',
    instagram: 'https://instagram.com/rufpurdue',
    email: 'ruf.purdue@gmail.com'
  },
  {
    id: 5, name: 'Christian Student Center', category: 'Housing', type: 'ministry',
    description: 'Affordable housing and a vibrant community for Christian men at Purdue.',
    fullDescription: 'The Christian Student Center provides affordable housing for Christian men at Purdue in a community-focused environment. More than just a place to live, CSC is a brotherhood where residents support each other spiritually, academically, and socially.',
    meeting: 'Weekly House Dinners',
    website: 'https://cscpurdue.org',
    instagram: 'https://instagram.com/csc_purdue'
  },
  {
    id: 6, name: 'InterVarsity', category: 'Fellowship', type: 'ministry',
    description: 'An interdenominational ministry focused on scripture study, prayer, and witnessing.',
    fullDescription: 'InterVarsity Christian Fellowship at Purdue is an interdenominational ministry that helps students grow in their love for Jesus, his Word, and his people.',
    meeting: 'Tuesdays 7:00 PM',
    website: 'https://intervarsity.org/purdue',
    instagram: 'https://instagram.com/ivpurdue'
  },
  {
    id: 7, name: 'Baptist Student Foundation', category: 'Service', type: 'ministry',
    description: 'A welcoming home for students to grow in faith through service, worship, and community.',
    fullDescription: 'The Baptist Student Foundation at Purdue has been serving students for decades, providing a home away from home where faith, friendship, and service come together.',
    meeting: 'Sundays 6:00 PM',
    website: 'https://bsfpurdue.org',
    instagram: 'https://instagram.com/bsf_purdue'
  },
  {
    id: 8, name: 'Grace Church', category: 'Worship', type: 'church',
    description: 'A gospel-centered church for all of West Lafayette.',
    fullDescription: 'Grace Church exists to glorify God by making disciples of Jesus Christ through the gospel for all of West Lafayette. We have a vibrant college ministry called Grace Campus.',
    meeting: 'Sundays 9:00 AM, 10:45 AM',
    location: '1200 Horizon Drive',
    website: 'https://gracewl.org',
    email: 'info@gracewl.org'
  },
];

const MINISTRY_CATEGORIES = ['All', 'Worship', 'Bible Study', 'Fellowship', 'Service', 'Housing'];
const CHURCH_CATEGORIES = ['All', 'Worship', 'Bible Study'];

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
  '225px 25px 235px 35px / 35px 245px 25px 215px',
];

// Simple Levenshtein distance for autocorrect
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

// Find closest match for autocorrect suggestion
function findClosestMatch(query: string, ministries: Ministry[]): string | null {
  if (!query || query.length < 3) return null;

  const lowercaseQuery = query.toLowerCase();
  let closestMatch = '';
  let minDistance = Infinity;

  ministries.forEach(m => {
    const ministryName = m.name.toLowerCase();
    const distance = levenshteinDistance(lowercaseQuery, ministryName);

    // Only suggest if distance is reasonable (within 3 edits for longer words)
    if (distance < minDistance && distance <= Math.max(2, query.length / 3)) {
      minDistance = distance;
      closestMatch = m.name;
    }
  });

  // Only return a suggestion if it's not the same as query and we found something close
  return minDistance < Infinity && closestMatch.toLowerCase() !== lowercaseQuery
    ? closestMatch
    : null;
}

export function MinistriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isChurchView = searchParams.get('view') === 'churches';
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedMinistry, setSelectedMinistry] = useState<Ministry | null>(null);

  const categories = isChurchView ? CHURCH_CATEGORIES : MINISTRY_CATEGORIES;
  
  const filteredMinistries = useMemo(() => {
    return MINISTRIES.filter(m => {
      const matchesType = isChurchView ? m.type === 'church' : m.type === 'ministry';
      const matchesCategory = activeCategory === 'All' || m.category === activeCategory;
      const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           m.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesCategory && matchesSearch;
    });
  }, [isChurchView, activeCategory, searchQuery]);

  // Get autocorrect suggestion
  const suggestion = useMemo(() => {
    if (searchQuery && filteredMinistries.length === 0) {
      const allOfType = MINISTRIES.filter(m =>
        isChurchView ? m.type === 'church' : m.type === 'ministry'
      );
      return findClosestMatch(searchQuery, allOfType);
    }
    return null;
  }, [searchQuery, filteredMinistries.length, isChurchView]);

  const toggleView = () => {
    if (isChurchView) {
      searchParams.delete('view');
    } else {
      searchParams.set('view', 'churches');
    }
    setSearchParams(searchParams);
    setActiveCategory('All');
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-20 md:py-32 overflow-hidden">
          <DecorativeRectangle top="10%" left="5%" rotation={-12} width={120} height={90} />
          <DecorativeRectangle top="20%" right="8%" rotation={15} width={100} height={80} />
          <DecorativeRectangle bottom="10%" left="15%" rotation={8} width={140} height={100} />
          <DecorativeRectangle bottom="30%" right="12%" rotation={-5} width={90} height={70} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={isChurchView ? 'church' : 'ministry'}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="text-5xl md:text-7xl font-heading font-bold tracking-tight mb-6 text-gray-900">
                  {isChurchView ? (
                    <>Find Your <span className="text-gold">Church</span></>
                  ) : (
                    <>Find Your <span className="text-gold">Community</span></>
                  )}
                </h1>
                <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                  {isChurchView
                    ? 'Explore Bible-preaching churches in the Lafayette area.'
                    : 'Explore Christian ministries at Purdue and find where you belong.'}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* View Toggle */}
            <div className="mt-10 flex justify-center">
              <button
                onClick={toggleView}
                className="flex items-center gap-3 px-6 py-3 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
              >
                <span className={`font-heading font-medium text-sm uppercase tracking-wide ${!isChurchView ? 'text-gold' : 'text-gray-500'}`}>
                  Ministries
                </span>
                <div className="w-12 h-6 bg-gray-300 rounded-full relative">
                  <div
                    className={`absolute top-1 w-4 h-4 bg-gold rounded-full transition-all ${
                      isChurchView ? 'right-1' : 'left-1'
                    }`}
                  />
                </div>
                <span className={`font-heading font-medium text-sm uppercase tracking-wide ${isChurchView ? 'text-gold' : 'text-gray-500'}`}>
                  Churches
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="bg-gray-200 py-12 px-6 border-y border-gray-300/50">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Search */}
            <div className="relative w-full lg:w-1/3">
              <div
                className="absolute inset-0 bg-white shadow-sm"
                style={{ borderRadius: '255px 15px 225px 25px / 25px 225px 25px 255px' }}
              />
              <div className="relative z-10 flex items-center px-6 py-3">
                <Search className="w-5 h-5 text-gray-400 mr-3" />
                <input
                  type="text"
                  placeholder={`Search ${isChurchView ? 'churches' : 'ministries'}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none focus:ring-0 text-gray-900 placeholder-gray-400 outline-none"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-3 w-full lg:w-auto">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`filter-pill px-5 py-2 font-heading text-sm font-bold uppercase tracking-wide transition-all duration-300 ${
                    activeCategory === category
                      ? 'bg-gold text-black'
                      : 'bg-gold/20 text-gray-700 hover:bg-gold/40'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Ministry Grid */}
        <section className="py-20 px-6 bg-white min-h-[600px]">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {filteredMinistries.length > 0 ? (
                <motion.div
                  key={`${isChurchView}-${activeCategory}-${searchQuery}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
                >
                  {filteredMinistries.map((ministry, index) => (
                    <motion.button
                      key={ministry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => setSelectedMinistry(ministry)}
                      className="group relative w-full min-h-[320px] flex flex-col text-left cursor-pointer"
                    >
                      <div
                        className="absolute inset-0 bg-gold/20 transition-all duration-500 ease-out group-hover:bg-gold/90 group-hover:scale-[1.02] group-hover:-translate-y-1 shadow-sm group-hover:shadow-xl z-0"
                        style={{ borderRadius: BLOB_SHAPES[index % BLOB_SHAPES.length] }}
                      />
                      <div
                        className="absolute inset-0 bg-gold/10 transition-all duration-700 ease-out group-hover:scale-105 z-[-1]"
                        style={{ borderRadius: BLOB_SHAPES[(index + 2) % BLOB_SHAPES.length], transform: 'rotate(1deg)' }}
                      />

                      <div className="relative z-10 p-8 flex flex-col h-full">
                        <span className="inline-block text-xs font-bold uppercase tracking-widest mb-3 text-gray-500 group-hover:text-white transition-colors">
                          {ministry.category}
                        </span>
                        <h3 className="text-2xl font-heading font-bold mb-3 text-gray-900 group-hover:text-white transition-colors">
                          {ministry.name}
                        </h3>
                        <p className="text-gray-600 mb-6 leading-relaxed group-hover:text-white/90 transition-colors flex-grow">
                          {ministry.description}
                        </p>
                        <div className="mt-auto">
                          <p className="text-sm font-medium mb-4 text-gray-500 group-hover:text-white/80 transition-colors">
                            {ministry.meeting}
                          </p>
                          <span className="inline-flex items-center text-sm font-bold uppercase tracking-wide text-gold group-hover:text-white transition-all">
                            Learn More
                            <ChevronRight className="ml-1 w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <div className="inline-block p-8 bg-gray-50 rounded-full mb-6">
                    <Search className="w-12 h-12 text-gray-300" />
                  </div>
                  <h3 className="text-2xl font-heading font-bold text-gray-900 mb-2">
                    No {isChurchView ? 'churches' : 'ministries'} found
                  </h3>
                  {suggestion ? (
                    <p className="text-gray-600 mb-8">
                      Did you mean{' '}
                      <button
                        onClick={() => setSearchQuery(suggestion)}
                        className="text-gold font-bold hover:underline"
                      >
                        {suggestion}
                      </button>
                      ?
                    </p>
                  ) : (
                    <p className="text-gray-500 mb-8">
                      Try adjusting your search or filters.
                    </p>
                  )}
                  <BlobButton onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}>
                    Clear Filters
                  </BlobButton>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        <section className="bg-white py-20 px-6 relative overflow-hidden border-t border-gray-200">
          <DecorativeRectangle top="-10%" left="-5%" rotation={45} width={300} height={300} opacity={0.05} filled />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-8 text-gray-900">
              Don't see your ministry or church?
            </h2>
            <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
              We'd love to include your fellowship, Bible study, or church in our directory.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <BlobButton to="/submit-ministry" size="lg">
                Submit Your Ministry
              </BlobButton>
              <BlobButton to="/submit-church" variant="outline" size="lg">
                Submit Your Church
              </BlobButton>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Ministry Modal */}
      <AnimatePresence>
        {selectedMinistry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedMinistry(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-gold mb-2 block">
                      {selectedMinistry.category}
                    </span>
                    <h2 className="text-3xl font-heading font-bold text-gray-900">
                      {selectedMinistry.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedMinistry(null)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-500" />
                  </button>
                </div>

                <p className="text-gray-600 leading-relaxed mb-8">
                  {selectedMinistry.fullDescription}
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Clock className="w-5 h-5 text-gold" />
                    <span>{selectedMinistry.meeting}</span>
                  </div>
                  {selectedMinistry.location && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <MapPin className="w-5 h-5 text-gold" />
                      <span>{selectedMinistry.location}</span>
                    </div>
                  )}
                  {selectedMinistry.email && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Mail className="w-5 h-5 text-gold" />
                      <a href={`mailto:${selectedMinistry.email}`} className="hover:text-gold transition-colors">
                        {selectedMinistry.email}
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  {selectedMinistry.website && (
                    <a
                      href={selectedMinistry.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gold text-black font-heading font-bold text-sm uppercase tracking-wide blob-button"
                    >
                      Visit Website <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {selectedMinistry.instagram && (
                    <a
                      href={selectedMinistry.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 border-2 border-gray-900 text-gray-900 font-heading font-bold text-sm uppercase tracking-wide blob-button hover:bg-gray-900 hover:text-white"
                    >
                      Instagram
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

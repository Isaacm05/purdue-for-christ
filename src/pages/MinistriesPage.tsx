import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, ExternalLink, Mail, Users, Clock, MapPin, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { supabase } from '../lib/supabase';

interface Ministry {
  id: string;
  name: string;
  type: 'ministry' | 'church';
  description: string;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  meeting_time?: string;
  meeting_location?: string;
  filters: string[];
}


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
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMinistries();
  }, []);

  const loadMinistries = async () => {
    try {
      const { data, error } = await supabase
        .from('ministries')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setMinistries(data || []);
    } catch (error) {
      console.error('Error loading ministries:', error);
    } finally {
      setLoading(false);
    }
  };

  // Dynamically extract unique filters from database
  const categories = useMemo(() => {
    const filterSet = new Set<string>();
    ministries
      .filter(m => isChurchView ? m.type === 'church' : m.type === 'ministry')
      .forEach(m => {
        if (m.filters && Array.isArray(m.filters)) {
          m.filters.forEach(f => filterSet.add(f));
        }
      });
    return ['All', ...Array.from(filterSet).sort()];
  }, [ministries, isChurchView]);

  const filteredMinistries = useMemo(() => {
    return ministries.filter(m => {
      const matchesType = isChurchView ? m.type === 'church' : m.type === 'ministry';
      const matchesCategory = activeCategory === 'All' || (m.filters && m.filters.includes(activeCategory));
      const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           m.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesCategory && matchesSearch;
    });
  }, [ministries, isChurchView, activeCategory, searchQuery]);

  // Get autocorrect suggestion
  const suggestion = useMemo(() => {
    if (searchQuery && filteredMinistries.length === 0) {
      const allOfType = ministries.filter(m =>
        isChurchView ? m.type === 'church' : m.type === 'ministry'
      );
      return findClosestMatch(searchQuery, allOfType);
    }
    return null;
  }, [searchQuery, filteredMinistries.length, isChurchView, ministries]);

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
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading {isChurchView ? 'churches' : 'ministries'}...</p>
                </motion.div>
              ) : filteredMinistries.length > 0 ? (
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
                        {ministry.filters && ministry.filters.length > 0 && (
                          <span className="inline-block text-xs font-bold uppercase tracking-widest mb-3 text-gray-500 group-hover:text-white transition-colors">
                            {ministry.filters[0]}
                          </span>
                        )}
                        <h3 className="text-2xl font-heading font-bold mb-3 text-gray-900 group-hover:text-white transition-colors">
                          {ministry.name}
                        </h3>
                        <p className="text-gray-600 mb-6 leading-relaxed group-hover:text-white/90 transition-colors flex-grow">
                          {ministry.description}
                        </p>
                        <div className="mt-auto">
                          {ministry.meeting_time && (
                            <p className="text-sm font-medium mb-4 text-gray-500 group-hover:text-white/80 transition-colors">
                              {ministry.meeting_time}
                            </p>
                          )}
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
                    {selectedMinistry.filters && selectedMinistry.filters.length > 0 && (
                      <span className="text-xs font-bold uppercase tracking-widest text-gold mb-2 block">
                        {selectedMinistry.filters.join(' • ')}
                      </span>
                    )}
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
                  {selectedMinistry.description}
                </p>

                <div className="space-y-4 mb-8">
                  {selectedMinistry.meeting_time && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Clock className="w-5 h-5 text-gold" />
                      <span>{selectedMinistry.meeting_time}</span>
                    </div>
                  )}
                  {selectedMinistry.meeting_location && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <MapPin className="w-5 h-5 text-gold" />
                      <span>{selectedMinistry.meeting_location}</span>
                    </div>
                  )}
                  {selectedMinistry.contact_email && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Mail className="w-5 h-5 text-gold" />
                      <a href={`mailto:${selectedMinistry.contact_email}`} className="hover:text-gold transition-colors">
                        {selectedMinistry.contact_email}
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
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

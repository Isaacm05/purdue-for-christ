import React, { useState, useEffect } from 'react';
import { BookOpen, Users, Library, Shield, ExternalLink, ChevronRight, Heart, Home, Book, MessageCircle, ArrowRight, FileText, Star, Info } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';
import { BlobMarkdown } from '../components/shared/BlobMarkdown';
import { supabase } from '../lib/supabase';

// Icon mapping for dynamic tabs
const ICON_MAP: Record<string, any> = {
  Heart, Book, Library, Users, BookOpen, MessageCircle, Home, Shield, Star, Info, FileText
};

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
];

interface Resource {
  id: string;
  category: string;
  title: string;
  description?: string;
  url?: string;
}

interface ResourceTab {
  id: string;
  slug: string;
  title: string;
  short_name: string;
  icon_name: string;
  content?: string;
  is_system: boolean;
}

const gospelPoints = [
  {
    letter: 'G',
    title: 'God Created Us To Be In Relationship With Him',
    content: 'There has always been one God eternally existing in three persons: the Father, the Son, and the Holy Spirit. Even before all creation, He was in relationship with Himself. Then, He created all things, including humans, and all throughout history God has provided a way for people to be with him. That is our purpose, to be with God and to love him and serve Him well by totally giving ourselves to Him, to glorify Him, to honor Him, to praise Him. More than knowing about God, we can know Him.',
  },
  {
    letter: 'O',
    title: 'Our Sins Separate Us From God And The Price of Sin Is Death',
    content: 'Despite being with God, with a clear purpose, humans either reject God, our purpose, or how God says we can best fulfill it. We want to be God and define good and evil on our own terms. Because God knows the best way to be with him, on our own, we inevitably put an uncrossable distance between ourselves and our perfect holy God. This rejection is known as sin. This rebellion introduces death and destruction into God\'s good world. This death is physical, but it is also spiritual because the separation we experience now would remain eternal unless someone would intervene to bridge the gap between us and God.',
  },
  {
    letter: 'S',
    title: 'Sins Cannot Be Removed By Good Deeds',
    content: 'How do we bridge this gap? Many people think it is by being a good person and to claw our way back to God. However, our good deeds are like dirty rags compared to God\'s perfect holiness (Isa 64:6). The human heart is desperately wicked (Jer. 17:9-10) and despite Him reaching out to us, we constantly reject Him. We cannot do enough good to balance out the bad we have done. It isn\'t merely quantitative it is qualitative (Eph. 2:8-10). When you are convicted of a crime, you are guilty no matter how much good you do. So we don\'t bridge the gap at all. Rather, God bridged the gap for us.',
  },
  {
    letter: 'P',
    title: 'Paying The Price For Sin, Jesus Died and Rose Again',
    content: 'To bridge that gap, God came as a human, Jesus who was fully God and fully man. He lived the perfect life we couldn\'t (2 Cor. 5:21) yet fully experienced humanity (Heb. 2:17). He gave the devotion we couldn\'t and loved us perfectly. He loved us so much that he was willing to pay the death penalty that we earned because of our sin. Yet, he did not stay dead. Rather, he rose from the dead breaking death\'s power to separate us from God (1 Cor. 15). Instead, we have access to eternal life with God, fulfilling our purpose to love and glorify Him forever after we die. But how?',
  },
  {
    letter: 'E',
    title: 'Everyone Who Repents and Believes Has Access To Salvation',
    content: 'Jesus calls us to repent and believe (Mark 1:15). We must believe that Jesus is God, that he died for our sins, that he rose from the grave, and that He is the only way to be with God. We do not just believe these as facts (James 2:19), but we place our faith and trust in it as truth which leads to a changed life (John 3:16). Repentance is abandoning our sinful life of rejecting God, asking God to forgive us, and choosing to live for God every day (Eph. 2:1-10). Jesus is our savior, and He is also our Lord. Our commitment and love for him is not distilled into a single moment. Rather, it is a life-long commitment (Rom. 12:1) where Jesus makes us more like Him (Heb. 10:10).',
  },
  {
    letter: 'L',
    title: 'Life With Jesus Starts Now And Lasts Forever',
    content: 'One day, the whole world will be judged and there will be a new heaven and earth where all evil is cast out and we will live in perfect harmony with God forever (Rev. 21-22). However, we do not wait until then to live life with God. In this current world we live for God and with God and all who follow Him, the Church. We are called to spread the good news of who He is and what He has done for humanity (Matt. 28:16-20). We fulfill the two greatest commandments to love God and love others (Matt. 22:36-40) as Jesus transforms us making us more like Him until the day we are united with Him.',
  },
];

export function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tabs, setTabs] = useState<ResourceTab[]>([]);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('tab') || 'gospel');
  const [expandedLibraryCategory, setExpandedLibraryCategory] = useState<string | null>(null);
  const [libraryResources, setLibraryResources] = useState<Resource[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);

  useEffect(() => {
    loadTabs();
  }, []);

  const loadTabs = async () => {
    const { data } = await supabase.from('resource_tabs').select('*').order('order_index');
    if (data && data.length > 0) {
      setTabs(data);
      if (!searchParams.get('tab')) {
        setActiveCategory(data[0].slug);
      }
    }
  };

  // Update URL when tab changes and scroll to navigation section
  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    setSearchParams({ tab: categoryId });
    // Scroll to the Bible banner section (sticks the nav bar right below it)
    const bibleBanner = document.getElementById('bible-banner');
    if (bibleBanner) {
      const headerHeight = window.innerWidth >= 768 ? 80 : 64; // md breakpoint for header
      const bannerTop = bibleBanner.offsetTop - headerHeight;
      window.scrollTo({ top: bannerTop, behavior: 'smooth' });
    }
  };

  // Update active category when URL changes (back/forward button)
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabFromUrl !== activeCategory) {
      setActiveCategory(tabFromUrl);
    }
  }, [searchParams]);

  // Load resources from Supabase when Library tab is active
  useEffect(() => {
    if (activeCategory === 'library') {
      loadLibraryResources();
    }
  }, [activeCategory]);

  const loadLibraryResources = async () => {
    try {
      setLoadingResources(true);
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('order_index', { ascending: true });
      
      if (error) throw error;
      setLibraryResources(data || []);
    } catch (error) {
      console.error('Error loading resources:', error);
    } finally {
      setLoadingResources(false);
    }
  };

  // Group resources by category
  const groupedResources = libraryResources.reduce((acc, resource) => {
    if (!acc[resource.category]) {
      acc[resource.category] = [];
    }
    acc[resource.category].push(resource);
    return acc;
  }, {} as Record<string, Resource[]>);

  const activeTab = tabs.find(t => t.slug === activeCategory);


  const renderContent = () => {
      if (activeCategory === 'library') {
        return (
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl font-bold text-gray-900 mb-4">
                Resource Library
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                A curated collection of helpful digital resources for studying God's Word, growing in faith, and equipping yourself for ministry.
              </p>
            </div>

            {loadingResources ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading library...</p>
              </div>
            ) : libraryResources.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                <Library className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No resources found in the library yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedResources).map(([categoryName, resources]) => {
                  const isExpanded = expandedLibraryCategory === categoryName;
                  
                  return (
                    <div key={categoryName} className="border border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => setExpandedLibraryCategory(isExpanded ? null : categoryName)}
                        className="w-full flex items-center gap-4 p-6 bg-gray-50 hover:bg-gold/10 transition-colors text-left"
                      >
                        <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center shrink-0">
                          <Library className="w-6 h-6 text-gold" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-heading font-bold text-lg md:text-xl text-gray-900">
                            {categoryName}
                          </h3>
                          <p className="text-sm text-gray-500">{resources.length} resources</p>
                        </div>
                        <ChevronRight className={`w-6 h-6 text-gray-400 transition-transform shrink-0 ${isExpanded ? 'rotate-90' : ''}`} />
                      </button>
                      
                      {isExpanded && (
                        <div className="p-6 bg-white border-t border-gray-200">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {resources.map((resource) => (
                              <a
                                key={resource.id}
                                href={resource.url || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gold/10 rounded-lg transition-colors group"
                              >
                                <div className="min-w-0">
                                  <h4 className="font-heading font-bold text-gray-900 group-hover:text-gold transition-colors">
                                    {resource.title}
                                  </h4>
                                  <p className="text-sm text-gray-500 truncate">{resource.description}</p>
                                </div>
                                {resource.url && <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-gold transition-colors shrink-0 ml-4" />}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      }

    if (!activeTab) return null;

    // All other tabs render their content from the DB with blob markdown styling
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm">
          <BlobMarkdown content={activeTab.content || '# No content yet\n\nThis resource page is currently empty.'} />
        </div>
      </div>
    );
    };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-16 md:py-24 overflow-hidden">
          <DecorativeRectangle top="64px" right="96px" width={96} height={96} rotation={12} />
          <DecorativeRectangle bottom="40px" left="80px" width={80} height={80} rotation={-6} opacity={0.15} />
          <DecorativeRectangle top="40%" left="10%" width={64} height={64} rotation={45} opacity={0.1} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-heading font-bold tracking-tight mb-6 text-gray-900">
              Resources
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Grow in faith with curated guides, studies, and tools for your spiritual journey.
            </p>
          </div>
        </section>

        {/* Free Bible Banner */}
        <section id="bible-banner" className="bg-gold py-4 px-6 sticky top-16 md:top-20 z-40">
          <div className="max-w-7xl mx-auto">
            <Link
              to="/free-bible"
              className="flex items-center justify-center gap-3 text-black hover:opacity-90 transition-opacity"
            >
              <Book className="w-5 h-5" />
              <span className="font-heading font-bold">Need a Bible? Get one for free!</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>

        {/* Category Navigation - Improved */}
        <section className="bg-white py-6 px-4 sticky top-[calc(4rem+2.5rem)] md:top-[calc(5rem+2.5rem)] z-30 border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto">
            <div className="flex overflow-x-auto gap-2 pb-2 -mb-2 scrollbar-hide">
              {tabs.map((tab) => {
                const Icon = ICON_MAP[tab.icon_name] || FileText;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleCategoryChange(tab.slug)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-heading text-sm font-bold whitespace-nowrap transition-all duration-300 ${
                      activeCategory === tab.slug
                        ? 'bg-gold text-black shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden md:inline">{tab.title}</span>
                    <span className="md:hidden">{tab.short_name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Content */}
        <section id="resource-content" className="bg-gray-100 py-16 px-6 relative overflow-hidden">
          <DecorativeRectangle top="100px" right="5%" width={80} height={80} rotation={-15} opacity={0.1} />
          <DecorativeRectangle bottom="100px" left="8%" width={96} height={96} rotation={20} opacity={0.08} />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Suggest Resource CTA */}
        <section className="bg-white py-16 px-6 border-t border-gray-200">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-gray-900 mb-4">
              Have a resource to share?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Help other students grow by suggesting a resource for our library.
            </p>
            <BlobButton to="/contact" variant="outline" size="lg">
              Suggest a Resource
            </BlobButton>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

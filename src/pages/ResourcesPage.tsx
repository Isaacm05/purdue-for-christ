import React, { useState, useEffect } from 'react';
import { BookOpen, Users, Library, Shield, ExternalLink, ChevronRight, Heart, Home, Book, MessageCircle, ArrowRight, FileText } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BrushStrokeText } from '../components/shared/BrushStrokeText';
import { BlobButton } from '../components/shared/BlobButton';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
];

const categories = [
  { id: 'gospel', name: 'The Gospel', shortName: 'Gospel', icon: Heart },
  { id: 'how-to-read', name: 'How to Read the Bible', shortName: 'Reading', icon: Book },
  { id: 'library', name: 'Resource Library', shortName: 'Library', icon: Library },
  { id: 'accountability', name: 'Accountability Groups', shortName: 'Accountability', icon: Users },
  { id: 'bible-study', name: 'Bible Study Guide', shortName: 'Bible Study', icon: BookOpen },
  { id: 'evangelism', name: 'Sharing the Gospel', shortName: 'Evangelism', icon: MessageCircle },
  { id: 'parents', name: 'For Parents', shortName: 'Parents', icon: Home },
];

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

const resourceCategories = [
  {
    id: 'study-tools',
    title: 'Bible Study Tools',
    icon: BookOpen,
    description: 'Tools for studying God\'s Word in its original languages with dictionaries, maps, and encyclopedias.',
    resources: [
      { name: 'Blue Letter Bible', url: 'https://www.blueletterbible.org/', description: 'Comprehensive Bible study with original languages' },
      { name: 'Bible Hub', url: 'https://biblehub.com/', description: 'Parallel translations and commentaries' },
      { name: 'BibleGateway', url: 'https://www.biblegateway.com/', description: 'Multiple translations and reading plans' },
      { name: 'Logos', url: 'https://www.logos.com/get-started', description: 'Professional Bible software' },
    ],
  },
  {
    id: 'commentaries',
    title: 'Bible Commentaries',
    icon: Library,
    description: 'Wisdom and insight from teachers to help you understand Scripture as you read.',
    resources: [
      { name: 'Enduring Word', url: 'https://enduringword.com/#commentary', description: 'Free verse-by-verse commentary' },
      { name: 'Gospel Coalition Commentary', url: 'https://www.thegospelcoalition.org/commentary/', description: 'Reformed commentary resources' },
      { name: 'BibleRef', url: 'https://www.bibleref.com/', description: 'Accessible Bible reference' },
      { name: 'StudyLight Commentaries', url: 'https://www.studylight.org/commentaries.html', description: 'Compilation of classic commentaries' },
    ],
  },
  {
    id: 'digital-libraries',
    title: 'Free Digital Libraries',
    icon: Library,
    description: 'Free books, articles, and writings to help you grow in faith and ministry.',
    resources: [
      { name: 'Christian Worldview Library', url: 'https://christianworldview.net/resources/free-christian-e-book-library/', description: 'Comprehensive free eBook collection' },
      { name: 'Libby (via WLPL)', url: 'https://libbyapp.com/', description: 'Free with library card' },
      { name: 'Free Christian eBooks', url: 'https://www.freechristianebooks.org/', description: 'Classic Christian writings' },
      { name: 'Tony Evans Library', url: 'https://tonyevans.org/freebies-from-tony-evans/free-ebooks/', description: 'Free resources from Tony Evans' },
    ],
  },
  {
    id: 'apologetics',
    title: 'Apologetics',
    icon: Shield,
    description: 'Defense of the faith. Reasoning to the core beliefs of Christianity.',
    resources: [
      { name: 'Reasonable Faith', url: 'https://www.reasonablefaith.org/', description: 'William Lane Craig\'s ministry' },
      { name: 'Cold Case Christianity', url: 'https://coldcasechristianity.com/', description: 'J. Warner Wallace' },
      { name: 'Answers in Genesis', url: 'https://answersingenesis.org/', description: 'Creation apologetics' },
      { name: 'CrossExamined', url: 'https://crossexamined.org/', description: 'Frank Turek\'s ministry' },
    ],
  },
  {
    id: 'ministry-resources',
    title: 'Ministry Resources',
    icon: Users,
    description: 'Free resources from national ministry organizations with chapters at Purdue.',
    resources: [
      { name: 'Cru', url: 'https://www.cru.org/', description: 'Campus Crusade resources' },
      { name: 'Navigators', url: 'https://www.navigators.org/', description: 'Discipleship resources' },
      { name: 'InterVarsity', url: 'https://intervarsity.org/', description: 'Campus ministry resources' },
      { name: 'Ratio Christi', url: 'https://ratiochristi.org/resources/', description: 'Apologetics on campus' },
    ],
  },
];

export function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('tab') || 'gospel');
  const [expandedLibraryCategory, setExpandedLibraryCategory] = useState<string | null>('study-tools');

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

  const renderContent = () => {
    switch (activeCategory) {
      case 'gospel':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                The <BrushStrokeText variant={1}>Gospel</BrushStrokeText>
              </h2>
              <p className="text-lg text-gray-600 italic max-w-3xl mx-auto">
                "For it is by <BrushStrokeText variant={2}>grace</BrushStrokeText> you have been saved, through <BrushStrokeText variant={3}>faith</BrushStrokeText>—and this is not from yourselves, it is the gift of God—not by works, so that no one can boast."
              </p>
              <p className="text-sm text-gold font-bold mt-2">— Ephesians 2:8-9</p>
            </div>

            <div className="space-y-6">
              {gospelPoints.map((point, idx) => (
                <div key={idx} className="group relative p-6 md:p-8">
                  <div
                    className="absolute inset-0 bg-white shadow-sm z-0"
                    style={{ borderRadius: BLOB_SHAPES[idx % BLOB_SHAPES.length] }}
                  />
                  <div className="relative z-10 flex gap-4 md:gap-6">
                    <div className="shrink-0">
                      <span className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-gold text-white font-heading font-bold text-xl md:text-2xl rounded-full">
                        {point.letter}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-lg md:text-xl text-gray-900 mb-3">
                        {point.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                        {point.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <div className="bg-gold/20 p-8 md:p-10" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-4">
                  Want to respond to the Gospel?
                </h3>
                <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
                  If you want to learn more about following Jesus or have questions about faith, we'd love to connect you with someone who can help.
                </p>
                <BlobButton to="/contact">
                  Talk to Someone
                </BlobButton>
              </div>
            </div>
          </div>
        );

      case 'how-to-read':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl font-bold text-gray-900 mb-4">
                How to Read the <BrushStrokeText variant={1}>Bible</BrushStrokeText>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                The Bible can feel overwhelming at first. Here's how to <BrushStrokeText variant={2}>get started</BrushStrokeText>.
              </p>
            </div>

            <div className="space-y-8">
              {/* Need a Bible? */}
              <div className="bg-gold/20 p-6 md:p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <Book className="w-12 h-12 text-gold shrink-0" />
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="font-heading font-bold text-xl text-gray-900 mb-2">Need a Bible?</h3>
                    <p className="text-gray-700">We'd love to give you one for free!</p>
                  </div>
                  <BlobButton to="/free-bible">
                    Get a Free Bible
                  </BlobButton>
                </div>
              </div>

              {/* Where to Start */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[1] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Where to Start</h3>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-heading font-bold text-gray-900">The Gospel of Mark</h4>
                    <p className="text-gray-600 text-sm">The shortest Gospel, action-packed, focuses on what Jesus did. Great for first-time readers.</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-heading font-bold text-gray-900">The Gospel of John</h4>
                    <p className="text-gray-600 text-sm">Focuses on who Jesus is and why He came. Rich with meaning and symbolism.</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-heading font-bold text-gray-900">Psalms & Proverbs</h4>
                    <p className="text-gray-600 text-sm">Poetry and wisdom literature. Great for daily reading alongside a Gospel.</p>
                  </div>
                </div>
              </div>

              {/* Tips */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[2] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Tips for Reading</h3>
                <ul className="space-y-4 text-gray-700">
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0 text-sm">1</span>
                    <div>
                      <strong>Start small.</strong> Even 5-10 minutes a day is better than nothing. Consistency beats intensity.
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0 text-sm">2</span>
                    <div>
                      <strong>Pray before you read.</strong> Ask God to help you understand and apply His Word.
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0 text-sm">3</span>
                    <div>
                      <strong>Read in context.</strong> Don't just pull out single verses. Read whole chapters and books.
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0 text-sm">4</span>
                    <div>
                      <strong>Ask questions.</strong> Who wrote this? To whom? What's the main point?
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0 text-sm">5</span>
                    <div>
                      <strong>Apply it.</strong> Ask "How does this change how I live today?"
                    </div>
                  </li>
                </ul>
              </div>

              {/* Reading Plans */}
              <div className="bg-gold/10 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[3] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-6">Recommended Reading Plans</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <a href="https://www.navigators.org/resource/bible-reading-plans/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-white rounded-lg hover:bg-gold/10 transition-colors group">
                    <div>
                      <h4 className="font-bold text-gray-900 group-hover:text-gold">Navigators Reading Plans</h4>
                      <p className="text-sm text-gray-500">Various plans for different goals</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-gold" />
                  </a>
                  <a href="https://www.biblegateway.com/reading-plans/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 bg-white rounded-lg hover:bg-gold/10 transition-colors group">
                    <div>
                      <h4 className="font-bold text-gray-900 group-hover:text-gold">BibleGateway Plans</h4>
                      <p className="text-sm text-gray-500">Free online reading plans</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-gold" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        );

      case 'library':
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

            <div className="space-y-4">
              {resourceCategories.map((category) => {
                const Icon = category.icon;
                const isExpanded = expandedLibraryCategory === category.id;
                
                return (
                  <div key={category.id} className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setExpandedLibraryCategory(isExpanded ? null : category.id)}
                      className="w-full flex items-center gap-4 p-6 bg-gray-50 hover:bg-gold/10 transition-colors text-left"
                    >
                      <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 text-gold" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading font-bold text-lg md:text-xl text-gray-900">
                          {category.title}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">{category.description}</p>
                      </div>
                      <ChevronRight className={`w-6 h-6 text-gray-400 transition-transform shrink-0 ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>
                    
                    {isExpanded && (
                      <div className="p-6 bg-white border-t border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {category.resources.map((resource, idx) => (
                            <a
                              key={idx}
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gold/10 rounded-lg transition-colors group"
                            >
                              <div className="min-w-0">
                                <h4 className="font-heading font-bold text-gray-900 group-hover:text-gold transition-colors">
                                  {resource.name}
                                </h4>
                                <p className="text-sm text-gray-500 truncate">{resource.description}</p>
                              </div>
                              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-gold transition-colors shrink-0 ml-4" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'accountability':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl font-bold text-gray-900 mb-4">
                Armored: <BrushStrokeText variant={1}>Accountability</BrushStrokeText> Group Template
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                A framework for building <BrushStrokeText variant={2}>authentic accountability</BrushStrokeText> with brothers and sisters in Christ.
              </p>
            </div>

            <div className="space-y-8">
              {/* Getting Started */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Getting Started</h3>
                <div className="space-y-4 text-gray-700">
                  <p>First, establish what you want accountability for. Is it for spiritual disciplines (like prayer or Bible reading), sin, or something else?</p>
                  <p>Then, find friends who share that common goal. <strong>Between 3 and 5 are ideal.</strong> 8 or more warrants splitting for effectiveness.</p>
                  <p>We also recommend finding a <strong>mentor</strong> over the group who everyone trusts and who has succeeded in the area where the group wants accountability.</p>
                </div>
              </div>

              {/* Initial Meeting */}
              <div className="bg-gold/10 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[1] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-6">Initial Meeting</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Make a group chat
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Each member introduces themselves and shares why they want to join
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Share what you hope to get out of it
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For sin accountability: discuss the roots behind the sin
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For spiritual disciplines: discuss obstacles in your way
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Consider having each member write out personal struggles and goals
                  </li>
                </ul>
              </div>

              {/* Ongoing Structure */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[2] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Ongoing Structure</h3>
                <p className="text-gray-700 mb-6">Schedule times to meet <strong>at least once every two weeks</strong> to deliberately discuss accountability, and another time to simply grow together as brothers/sisters in Christ and as friends.</p>
                
                <h4 className="font-heading font-bold text-lg text-gray-900 mb-4">Daily Reports (in group chat)</h4>
                <p className="text-gray-600 mb-4">Each night, everyone reports the following:</p>
                <div className="bg-gray-50 p-6 rounded-lg space-y-3 font-mono text-sm">
                  <p><strong>Did you meet your accountability goal:</strong> Yes or No</p>
                  <p><strong>What you read in the Bible today:</strong> (Chapters or Verses)</p>
                  <p><strong>Key takeaways:</strong></p>
                  <p><strong>Prayer Requests:</strong></p>
                  <p><strong>Overall wellbeing rating (1-10):</strong></p>
                  <p className="pl-4">• Mentally/Emotionally:</p>
                  <p className="pl-4">• Spiritually:</p>
                  <p className="pl-4">• Physically:</p>
                  <p><strong>Daily High:</strong></p>
                  <p><strong>Daily Low:</strong></p>
                </div>
              </div>

              {/* For Sin Accountability */}
              <div className="bg-gold/10 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[3] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-6">For Sin Accountability Groups</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>As soon as you sin, confess it to someone.</strong> It does not have to be the same person every time.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    This way no one person is overwhelmed pastorally.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Because of the daily reports, everyone stays on the same page about where you're at in your accountability journey.
                  </li>
                </ul>
              </div>

              {/* Remember */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Remember</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    The chat is always open for prayer requests
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    If tempted or in need of motivation, ask for help
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Share encouragement and what God is doing
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Celebrate successes!</strong>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Build relationships outside of confession and accountability
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'bible-study':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl font-bold text-gray-900 mb-4">
                DIVE: Bible Study Template
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                A comprehensive guide for leading or participating in a Bible study.
              </p>
            </div>

            <div className="space-y-8">
              {/* Holistic Logistics */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Holistic Logistics</h3>
                <p className="text-gray-700 mb-6">Before you begin, establish the logistics of your Bible study:</p>
                <ul className="space-y-4 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Target demographic:</strong> Who is your Bible study for? Why are you doing it? (e.g., "new believers in Tarkington to introduce them to the Gospel")
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Scripture:</strong> What part of scripture will you be studying? A book? A topic/theme?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>When & Where:</strong> What day, time, and location?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Timeline:</strong> How regularly will you meet? How long will each meeting be?
                  </li>
                </ul>
              </div>

              {/* The DIVE Method */}
              <div className="bg-gold/10 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[1] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-6">The DIVE Method</h3>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-12 h-12 bg-gold text-white font-bold text-xl rounded-full shrink-0">D</span>
                    <div>
                      <h4 className="font-heading font-bold text-xl text-gray-900">What Does The Passage Say?</h4>
                      <p className="text-gray-600">Make observations. What is happening? What is being said? Who are the characters? What words are repeated?</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-12 h-12 bg-gold text-white font-bold text-xl rounded-full shrink-0">I</span>
                    <div>
                      <h4 className="font-heading font-bold text-xl text-gray-900">What Does This Say For Then?</h4>
                      <p className="text-gray-600">Interpretation. What was the author saying to the original audience at the time?</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-12 h-12 bg-gold text-white font-bold text-xl rounded-full shrink-0">V</span>
                    <div>
                      <h4 className="font-heading font-bold text-xl text-gray-900">What Does This Say For Forever?</h4>
                      <p className="text-gray-600">What eternal truths can we learn about God, humanity, and life from this passage?</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-12 h-12 bg-gold text-white font-bold text-xl rounded-full shrink-0">E</span>
                    <div>
                      <h4 className="font-heading font-bold text-xl text-gray-900">What Does This Say For Now?</h4>
                      <p className="text-gray-600">Application. How does this passage change or reinforce your perspective and apply to your life?</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Meeting Structure */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[2] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Meeting Structure</h3>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0">1</span>
                    <div>
                      <h4 className="font-heading font-bold text-gray-900">Introductions & Prayer</h4>
                      <p className="text-gray-600 text-sm">Welcome people, open in prayer, use a hook question to transition to the passage.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0">2</span>
                    <div>
                      <h4 className="font-heading font-bold text-gray-900">Read the Passage</h4>
                      <p className="text-gray-600 text-sm">Read aloud together. Provide context (author, setting, book type).</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0">3</span>
                    <div>
                      <h4 className="font-heading font-bold text-gray-900">Discussion (DIVE)</h4>
                      <p className="text-gray-600 text-sm">Work through observation, interpretation, eternal truths, and application questions.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex items-center justify-center w-8 h-8 bg-gold/20 text-gold font-bold rounded-full shrink-0">4</span>
                    <div>
                      <h4 className="font-heading font-bold text-gray-900">Conclusion</h4>
                      <p className="text-gray-600 text-sm">Pray to close, share announcements, find accountability for application.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Premade Studies */}
              <div className="bg-gold/20 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[3] }}>
                <h3 className="font-heading font-bold text-xl text-gray-900 mb-4">
                  If the template feels intimidating, don't let that stop you!
                </h3>
                <p className="text-gray-700 mb-6">
                  There are plenty of premade Bible studies out there. A great place to start is the Gospel of John, however, whatever study the Lord leads you into is the best place to start!
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <a href="https://www.throughtheword.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col p-6 bg-white rounded-xl hover:shadow-md transition-shadow group">
                    <h4 className="font-heading font-bold text-lg text-gray-900 group-hover:text-gold mb-2">Through the Word</h4>
                    <p className="text-sm text-gray-600 flex-1">A website and app with over four years of devotional content. Download the app, start the Gospel of John, and invite others to join you.</p>
                    <span className="text-gold font-bold text-sm mt-3 flex items-center gap-1">
                      Visit Site <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                  <a href="https://www.thegospelcoalition.org/course/knowing-bible-101/" target="_blank" rel="noopener noreferrer" className="flex flex-col p-6 bg-white rounded-xl hover:shadow-md transition-shadow group">
                    <h4 className="font-heading font-bold text-lg text-gray-900 group-hover:text-gold mb-2">The Gospel Coalition</h4>
                    <p className="text-sm text-gray-600 flex-1">Free, online, substantial Bible studies in their "Knowing the Bible" series. Follow the plan and start leading others.</p>
                    <span className="text-gold font-bold text-sm mt-3 flex items-center gap-1">
                      Visit Site <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                </div>
              </div>

              {/* Remember */}
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Remember</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Don't feel like you have to do this on your own! Consult peers, mentors, commentaries, teachings, and videos.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Make sure your study is a safe space for people to share what they're drawing from the passage.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Don't feel like you have to have all the answers. It's in God's hands; you can trust Him!
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'evangelism':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl font-bold text-gray-900 mb-4">
                Introduction to Sharing the Gospel
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Practical guidance for sharing your faith naturally and effectively.
              </p>
            </div>

            <div className="space-y-8">
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Your Story Matters</h3>
                <p className="text-gray-700 mb-6">
                  One of the most powerful ways to share the Gospel is through your personal testimony. Here's a simple framework:
                </p>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-heading font-bold text-gray-900">Before Christ</h4>
                    <p className="text-gray-600 text-sm">What was your life like before you knew Jesus? What were you living for?</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-heading font-bold text-gray-900">How You Met Christ</h4>
                    <p className="text-gray-600 text-sm">How did you come to faith? What happened? Who was involved?</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-heading font-bold text-gray-900">After Christ</h4>
                    <p className="text-gray-600 text-sm">How has your life changed? What difference has Jesus made?</p>
                  </div>
                </div>
              </div>

              <div className="bg-gold/10 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[1] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-6">Conversation Starters</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    "Do you have any spiritual beliefs?" (Open-ended, non-threatening)
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    "I've been reading the Bible lately—have you ever read it?"
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    "What do you think happens after we die?"
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    "Can I share something that's changed my life?"
                  </li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[2] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Remember</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Listen well.</strong> People want to be heard before they'll hear you.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Be genuine.</strong> Don't use people as projects. Love them.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Trust the Holy Spirit.</strong> It's His job to convict and convert—yours is to be faithful.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    <strong>Don't be afraid of questions.</strong> "I don't know, but I'll find out" is a great answer.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'parents':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl font-bold text-gray-900 mb-4">
                For Parents
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Resources to help your Boilermaker stay connected to faith during their college years.
              </p>
            </div>

            <div className="space-y-8">
              <div className="bg-white p-8 rounded-2xl shadow-sm" style={{ borderRadius: BLOB_SHAPES[0] }}>
                <h3 className="font-heading font-bold text-2xl text-gold mb-6">Connect Your Student</h3>
                <p className="text-gray-700 mb-6">
                  College is a critical time for faith development. Here's how you can help your student find Christian community at Purdue:
                </p>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Explore the <Link to="/ministries" className="text-gold hover:underline font-bold">Ministries page</Link> together before they arrive
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Encourage them to attend a welcome week event
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Help them find a local church to attend regularly
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    Pray with them before they leave and throughout the semester
                  </li>
                </ul>
              </div>

              <div className="bg-gold/10 p-8 rounded-2xl" style={{ borderRadius: BLOB_SHAPES[1] }}>
                <h3 className="font-heading font-bold text-2xl text-gray-900 mb-6">How to Pray for Your Student</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For godly friendships and Christian community
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For protection from temptation and wisdom in decisions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For growth in their personal relationship with Jesus
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For boldness to share their faith
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For academic success and good time management
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gold font-bold">•</span>
                    For physical and mental health
                  </li>
                </ul>
              </div>

              <div className="text-center">
                <BlobButton to="/contact" size="lg">
                  Connect Your Student
                </BlobButton>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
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
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-heading text-sm font-bold whitespace-nowrap transition-all duration-300 ${
                      activeCategory === cat.id
                        ? 'bg-gold text-black shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden md:inline">{cat.name}</span>
                    <span className="md:hidden">{cat.shortName}</span>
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

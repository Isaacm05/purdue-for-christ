import React from 'react';
import { Heart, MessageCircle, Users2, Lightbulb, FileText, ExternalLink } from 'lucide-react';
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

const values = [
  {
    icon: Users2,
    title: 'Building Bridges',
    description: 'We are relationship focused. We build enduring contacts, friendships, and partnerships between ministries and brothers and sisters in Christ.',
  },
  {
    icon: Heart,
    title: 'Pouring out Prayer',
    description: 'We can do nothing without God. In all things we seek His counsel, strength, and will. First, pray... and pray twice as much as anything else we do.',
  },
  {
    icon: MessageCircle,
    title: 'Sharing Stories & Battles',
    description: 'We share testimonies of the work God is doing through the Church at Purdue, inviting people into that work and the battles we face.',
  },
  {
    icon: Lightbulb,
    title: 'Inspire & Empower Outreach',
    description: 'We help generate ideas and momentum to pursue outreach initiatives, then provide the means to pursue those callings.',
  },
];

const vehicles = [
  {
    title: 'Networking',
    description: 'Through the Missional Unity Network (MUN), we connect everyone committed to Reaching Purdue for Christ Together.',
  },
  {
    title: 'Supportive Operations',
    description: 'We, as the Church at Purdue, come alongside what a ministry is already doing, in whatever way is appropriate.',
  },
  {
    title: 'Creative Operations',
    description: 'We, as the Church at Purdue, see a need or opportunity we wish to fill together and so create something new to address it.',
  },
];

const victories = [
  {
    title: 'Genuine & Constructive Communication',
    description: 'Ministries and individuals dialogue, form bonds, and learn about each other.',
  },
  {
    title: 'Genuine & Constructive Collaboration',
    description: 'Ministries and individuals work together in some capacity, especially to reach campus.',
  },
  {
    title: 'Genuine & Constructive Shared Experiences',
    description: 'Ministries and individuals fellowship together with God, bonding through these encounters.',
  },
];

export function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative py-20 md:py-32 overflow-hidden">
          <DecorativeRectangle top="80px" left="40px" width={96} height={96} rotation={12} />
          <DecorativeRectangle bottom="40px" right="40px" width={128} height={128} rotation={-6} />
          <DecorativeRectangle top="160px" right="25%" width={64} height={64} rotation={45} opacity={0.1} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="font-heading text-5xl md:text-7xl font-bold text-gray-900 mb-6">
              About <span className="text-gold">Purdue for Christ</span>
            </h1>
          </div>
        </section>

        {/* Mission Statement */}
        <section className="py-20 bg-gray-100 relative">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <blockquote className="font-heading text-3xl md:text-5xl font-bold text-gray-900 leading-tight">
              "We exist to <BrushStrokeText variant={1}>unite</BrushStrokeText> and{' '}
              <BrushStrokeText variant={2}>mobilize</BrushStrokeText> the{' '}
              <BrushStrokeText variant={3}>body of Christ</BrushStrokeText> at Purdue."
            </blockquote>
          </div>
        </section>

{/* Our Story */}
<section className="py-24 bg-white">
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
    <h2 className="font-heading text-4xl font-bold text-gold mb-8 tracking-tight">
      Our Story
    </h2>
    <div className="space-y-6">
      <p className="text-lg md:text-xl text-gray-900 leading-relaxed">
        Purdue for Christ grew out of the conviction that{' '}
        <BrushStrokeText variant={1}>God was ready to move</BrushStrokeText>{' '}
        at Purdue if His people were ready.
      </p>

      <p className="text-base md:text-lg text-gray-700 leading-relaxed">
        The first step was the uniting and mobilizing of the Church. We believed that God desires unity in His Church (John 17), and that such unity is deeply valuable (Psalm 133). To pursue this vision,{' '}
        <BrushStrokeText variant={2}>Ecumenical Euangelion (E2)</BrushStrokeText>{' '}
        was founded during the 2021/22 school year.
      </p>

      <p className="text-base md:text-lg text-gray-700 leading-relaxed">
        Though E2 did not gain traction and was disbanded at the beginning of the 2023/24 school year, the story did not end there.{' '}
        <BrushStrokeText variant={3}>God had other plans</BrushStrokeText>.
      </p>

      <p className="text-base md:text-lg text-gray-700 leading-relaxed">
        In August 2023, students from across ministries came together to plan a{' '}
        <BrushStrokeText variant={4}>cross-ministry worship night</BrushStrokeText>,{' '}
        created by students of many ministries for students of many ministries.{' '}
        <BrushStrokeText variant={1}>YHWH Night</BrushStrokeText>{' '}
        was born.
      </p>

      <p className="text-base md:text-lg text-gray-700 leading-relaxed">
        The heart of the night was not to ask anything of God, but simply to worship Him for who He is and for the truth of the Gospel. During the planning of YHWH Night,{' '}
        <BrushStrokeText variant={2}>a new identity and movement was formed</BrushStrokeText>.
      </p>

      <p className="text-base md:text-lg text-gray-700 leading-relaxed">
        After a powerful night of worship and surrender,{' '}
        <BrushStrokeText variant={3}>Purdue for Christ</BrushStrokeText>{' '}
        emerged as an organization centered on relationship and outreach. Over the next year, God brought the right people at the right time as the movement’s identity solidified and the structure needed to serve the Church was built.
      </p>

      <p className="text-base md:text-lg text-gray-700 leading-relaxed">
        On March 5, 2025, with the support of our Christian community, P4C hosted{' '}
        <BrushStrokeText variant={4}>UniteUS Purdue</BrushStrokeText>.{' '}
        Now, we pursue the mission God has laid before us with expectancy, trusting how He will continue to move through the{' '}
        <BrushStrokeText variant={1}>whole Church</BrushStrokeText>{' '}
        on campus.
      </p>
    </div>
  </div>
</section>


        {/* What We Do */}
        <section className="py-24 bg-gray-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-4xl font-bold text-gold mb-8 tracking-tight">
              What We Do
            </h2>
            <div className="space-y-5">
              <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                Purdue for Christ is both a <strong>movement</strong> and an <strong>organization</strong>. As a movement, we're made up of students across the Church at Purdue who share the vision of reaching campus together. As an organization, we provide structure and support to make that vision a reality.
              </p>
              <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                We host cross-ministry worship nights like <strong>YHWH Night</strong>, facilitate connections between ministries, coordinate collaborative outreach efforts, and create resources to equip students in their faith and evangelism.
              </p>
              <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                We believe that when the Church at Purdue works together, we can accomplish far more than any single ministry could alone. Through unity, the world will know that God sent Jesus and loves us deeply (John 17:22-23).
              </p>
            </div>
          </div>
        </section>

        {/* Our Identity Section Header */}
        <section id="identity" className="py-16 bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Identity
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our values, vehicles, and victories guide everything we do.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h3 className="font-heading text-3xl font-bold text-gray-900 mb-2">Values</h3>
              <p className="text-gray-600">Our values ground and guide us as we pursue our vision.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {values.map((value, idx) => {
                const Icon = value.icon;
                return (
                  <div
                    key={idx}
                    className="group relative p-8 min-h-[200px] flex flex-col"
                  >
                    <div
                      className="absolute inset-0 bg-gold/20 transition-all duration-500 ease-out group-hover:bg-gold/90 z-0"
                      style={{ borderRadius: BLOB_SHAPES[idx % BLOB_SHAPES.length] }}
                    />
                    <div
                      className="absolute inset-0 bg-gold/10 transition-all duration-700 ease-out group-hover:scale-105 z-[-1]"
                      style={{ borderRadius: BLOB_SHAPES[(idx + 1) % BLOB_SHAPES.length], transform: 'rotate(1deg)' }}
                    />
                    
                    <div className="relative z-10">
                      <div className="w-10 h-10 mb-4 text-gold group-hover:text-white transition-colors">
                        <Icon className="w-full h-full" />
                      </div>
                      <h4 className="font-heading font-bold text-xl text-gray-900 mb-2 group-hover:text-white transition-colors">
                        {value.title}
                      </h4>
                      <p className="text-gray-600 leading-relaxed group-hover:text-white/90 transition-colors">
                        {value.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Vehicles */}
        <section className="py-20 bg-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h3 className="font-heading text-3xl font-bold text-gray-900 mb-2">Vehicles</h3>
              <p className="text-gray-600">Vehicles are the means by which we pursue our vision.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {vehicles.map((vehicle, idx) => (
                <div
                  key={idx}
                  className="group relative p-8 min-h-[180px] flex flex-col"
                >
                  <div
                    className="absolute inset-0 bg-gold/25 transition-all duration-500 ease-out group-hover:bg-gold/90 z-0"
                    style={{ borderRadius: BLOB_SHAPES[idx % BLOB_SHAPES.length] }}
                  />
                  
                  <div className="relative z-10">
                    <h4 className="font-heading font-bold text-xl text-gray-900 mb-3 group-hover:text-white transition-colors">
                      {vehicle.title}
                    </h4>
                    <p className="text-gray-600 leading-relaxed group-hover:text-white/90 transition-colors">
                      {vehicle.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Victories */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h3 className="font-heading text-3xl font-bold text-gray-900 mb-2">Victories</h3>
              <p className="text-gray-600">Victories are how we measure progress and success.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {victories.map((victory, idx) => (
                <div
                  key={idx}
                  className="group relative p-8 min-h-[160px] flex flex-col"
                >
                  <div
                    className="absolute inset-0 bg-gold/20 transition-all duration-500 ease-out group-hover:bg-gold/90 z-0"
                    style={{ borderRadius: BLOB_SHAPES[(idx + 2) % BLOB_SHAPES.length] }}
                  />
                  
                  <div className="relative z-10">
                    <h4 className="font-heading font-bold text-xl text-gray-900 mb-3 group-hover:text-white transition-colors">
                      {victory.title}
                    </h4>
                    <p className="text-gray-600 leading-relaxed group-hover:text-white/90 transition-colors">
                      {victory.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Learn More / Documents */}
        <section className="py-20 bg-gray-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-heading text-3xl font-bold text-gray-900 mb-4">
              Learn More
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Dive deeper into who we are and what we believe.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/P4C-Identity-Statement.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gold text-black font-heading font-bold text-sm uppercase tracking-wide blob-button"
              >
                <FileText className="w-5 h-5" />
                Full Identity Statement
                <ExternalLink className="w-4 h-4" />
              </a>
              <BlobButton to="/about/statement-of-faith" variant="outline">
                Statement of Faith
              </BlobButton>
            </div>
          </div>
        </section>

        {/* Get Involved CTA */}
        <section className="py-24 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900 mb-8">
              Want to join us?
            </h2>
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              <BlobButton to="/join" size="lg">
                Get Involved
              </BlobButton>
              <BlobButton to="/contact" variant="outline" size="lg">
                Contact Us
              </BlobButton>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

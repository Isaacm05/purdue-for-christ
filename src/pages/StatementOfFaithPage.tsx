import React from 'react';
import { BookOpen } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
];

const beliefs = [
  {
    title: 'The Bible',
    content: 'We believe that the 66 books of Holy Scripture as originally given are in their entirety the Word of God inspired and wholly without error in all that they declare and, therefore, are the supreme and final authority of faith and life.',
  },
  {
    title: 'The Trinity',
    content: 'We believe that there is one God eternally existing in three persons: the Father, the Son and the Holy Spirit.',
  },
  {
    title: 'The Father',
    content: 'We believe in God the Father, an infinite, personal Spirit, perfect in holiness, wisdom, power and love; that He concerns Himself mercifully in the affairs of men; that he hears and answers prayer; and that he saves from sin and death all who come to him through Jesus Christ.',
  },
  {
    title: 'The Son: Jesus',
    content: 'We believe in the complete deity of Jesus Christ, his complete humanity, his virgin birth, sinless life, miracles, vicarious substitutionary death on the cross to provide our redemption, atonement for the sin of the world, and make salvation available to all who repent and believe. We believe in his literal bodily resurrection and ascension to Heaven, present ministry of intercession for us, and his future, visible, and bodily return to earth in power and glory to judge the living and the dead ruling over an everlasting kingdom.',
  },
  {
    title: 'The Holy Spirit',
    content: 'We believe in the deity of the Holy Spirit, that he performs the miracle of new birth in an unbeliever and indwells believers, enabling them to live a godly life that would otherwise be impossible if attempted in our human efforts. We believe that the Holy Spirit is responsible for the quickening from death into life and for the continuous work of sanctification in the believer.',
  },
  {
    title: 'Humanity and Sin',
    content: 'We believe that man was created in the image of God, but that by voluntary disobedience, through the first Adam, fell from perfection, thereby imputing sinfulness to all human beings, becoming alienated from God. Sin cannot be removed by human merit and the price of sin is spiritual and physical death.',
  },
  {
    title: 'Salvation',
    content: 'We believe that salvation from everlasting punishment and adoption by God are secured only by a personal belief in the person and work of Jesus Christ, that He died on the cross for our sins and was resurrected, defeating death. One must repent of sin and thus definitively receive Christ through the Person of the Holy Spirit into one\'s inner being, declaring submission to His Lordship over one\'s life. This is to receive eternal life and to be sealed unto the Day of Redemption. This is accomplished by grace through faith, not by human merit.',
  },
  {
    title: 'The Church',
    content: 'We believe that the Church is the body of Christ, a spiritual organism of born again believers who are called to be identified with Christ in baptism and to remember His death in the Lord\'s Supper. There is a spiritual unity between these believers in our Lord Jesus Christ. All believers are called to live in the world, but not of the world. All believers are also called to evangelize, fulfilling the Great Commission discipling, baptizing, and teaching the ways of Jesus.',
  },
  {
    title: 'The Resurrection',
    content: 'We believe Christ\'s resurrection ensures the resurrection of all believers who have received God\'s gift of eternal life. We also believe in a resurrection of judgment in regard to unbelievers who reject the gospel.',
  },
  {
    title: 'Human Sexuality',
    content: 'We believe that God created human beings – male and female – as co-equal bearers of the image of God. Gender is divinely designed, part of the goodness of creation. Human sexuality is a gift, intended to be expressed exclusively in a monogamous, lifelong marital union between one man and one woman. The Bible also affirms the sacredness of the single state and that some may have the gift of lifetime celibacy.',
  },
];

export function StatementOfFaithPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative py-20 md:py-28 overflow-hidden">
          <DecorativeRectangle top="80px" right="10%" width={100} height={100} rotation={12} />
          <DecorativeRectangle bottom="40px" left="5%" width={80} height={80} rotation={-8} opacity={0.15} />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="font-heading text-5xl md:text-7xl font-bold text-gray-900 mb-6">
              Statement of <span className="text-gold">Faith</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              What we believe as the foundation of our unity in Christ.
            </p>
          </div>
        </section>

        {/* Preamble */}
        <section className="bg-gray-100 py-16 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-gold" />
                </div>
                <h2 className="font-heading font-bold text-xl text-gray-900">Preamble</h2>
              </div>
              <p className="text-gray-700 leading-relaxed mb-4">
                We the Church, in order to more perfectly serve God in unity and pursue The Great Commission, building upon the only foundation already laid, Jesus Christ, do establish this Faith Statement of Purdue for Christ.
              </p>
              <p className="text-gray-700 leading-relaxed">
                We affirm Jesus is the way, the truth, and the light and that no one comes to the Father except through Him (John 14:6). Jesus is the head of the Church. Our love for Him fuels our commitment to advance Christ's cause as we unite to exalt, seek and make Him known (Eph. 1:22-23). We will love and value each other as Jesus would, live with biblical integrity, and rely totally on God's guidance and strength as He transforms us and our campus.
              </p>
            </div>
          </div>
        </section>

        {/* Beliefs */}
        <section className="bg-white py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-heading font-bold text-3xl text-gray-900 mb-12 text-center">
              In all we do, Purdue for Christ affirms the following as truth:
            </h2>
            
            <div className="space-y-8">
              {beliefs.map((belief, idx) => (
                <div
                  key={idx}
                  className="group relative p-8"
                >
                  <div
                    className="absolute inset-0 bg-gold/10 z-0"
                    style={{ borderRadius: BLOB_SHAPES[idx % BLOB_SHAPES.length] }}
                  />
                  
                  <div className="relative z-10">
                    <h3 className="font-heading font-bold text-xl text-gold mb-4">
                      {belief.title}
                    </h3>
                    <p className="text-gray-700 leading-relaxed">
                      {belief.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Back to About */}
        <section className="bg-gray-100 py-16 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <BlobButton to="/about" variant="outline" size="lg">
              ← Back to About
            </BlobButton>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

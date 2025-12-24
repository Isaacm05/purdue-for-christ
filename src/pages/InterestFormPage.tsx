import React, { useState } from 'react';
import { CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DecorativeRectangle } from '../components/shared/DecorativeRectangles';
import { BlobButton } from '../components/shared/BlobButton';

const questions = [
  {
    id: 'style',
    question: 'What kind of gathering are you looking for?',
    options: [
      { value: 'large', label: 'Large group worship & teaching' },
      { value: 'small', label: 'Small group Bible study' },
      { value: 'service', label: 'Service & outreach focused' },
      { value: 'social', label: 'Social & community focused' },
    ],
  },
  {
    id: 'day',
    question: 'When are you most available?',
    options: [
      { value: 'weekday-evening', label: 'Weekday evenings' },
      { value: 'weekend', label: 'Weekends' },
      { value: 'weekday-morning', label: 'Weekday mornings' },
      { value: 'flexible', label: 'I\'m flexible' },
    ],
  },
  {
    id: 'denomination',
    question: 'Do you have a denominational preference?',
    options: [
      { value: 'none', label: 'No preference / Non-denominational' },
      { value: 'reformed', label: 'Reformed / Presbyterian' },
      { value: 'baptist', label: 'Baptist' },
      { value: 'other', label: 'Other' },
    ],
  },
  {
    id: 'interests',
    question: 'What interests you most?',
    options: [
      { value: 'worship', label: 'Worship & music' },
      { value: 'study', label: 'Deep Bible study' },
      { value: 'evangelism', label: 'Evangelism & outreach' },
      { value: 'community', label: 'Building friendships' },
    ],
  },
];

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
];

export function InterestFormPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [contactInfo, setContactInfo] = useState({ name: '', email: '' });

  const currentQuestion = questions[currentStep];
  const isLastQuestion = currentStep === questions.length - 1;
  const showContactForm = currentStep === questions.length;

  const handleSelect = (value: string) => {
    setAnswers({ ...answers, [currentQuestion.id]: value });
  };

  const handleNext = () => {
    if (currentStep < questions.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Bot protection - reject if honeypot is filled
    if (honeypot) {
      console.log('Bot detected');
      return;
    }

    // TODO: Save to database
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-20">
          <section className="min-h-[80vh] flex items-center justify-center px-6">
            <div className="text-center max-w-lg">
              <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle className="w-10 h-10 text-gold" />
              </div>
              <h1 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 mb-4">
                We've got your preferences!
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Based on your answers, we'll send you personalized ministry recommendations. Check your email soon!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <BlobButton to="/ministries">
                  Browse All Ministries
                </BlobButton>
                <BlobButton to="/" variant="outline">
                  Back to Home
                </BlobButton>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        {/* Hero */}
        <section className="relative bg-white py-16 md:py-24 overflow-hidden">
          <DecorativeRectangle top="40px" right="10%" width={100} height={100} rotation={12} />
          <DecorativeRectangle bottom="20px" left="5%" width={80} height={80} rotation={-8} opacity={0.15} />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-4 tracking-tight">
              Find Your <span className="text-gold">Community</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              Answer a few questions and we'll help match you with ministries that fit.
            </p>
          </div>
        </section>

        {/* Progress Bar */}
        <section className="bg-gray-100 py-4 px-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">
                {showContactForm ? 'Almost done!' : `Question ${currentStep + 1} of ${questions.length}`}
              </span>
              <span className="text-sm font-medium text-gold">
                {Math.round(((showContactForm ? questions.length : currentStep) / questions.length) * 100)}%
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gold transition-all duration-500 ease-out rounded-full"
                style={{ width: `${((showContactForm ? questions.length : currentStep) / questions.length) * 100}%` }}
              />
            </div>
          </div>
        </section>

        {/* Question or Contact Form */}
        <section className="bg-gray-100 py-16 px-6 min-h-[500px]">
          <div className="max-w-2xl mx-auto">
            {showContactForm ? (
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Honeypot field - hidden from users, catches bots */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  style={{ position: 'absolute', left: '-9999px' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-heading font-bold text-gray-900 mb-4">
                    Where should we send your recommendations?
                  </h2>
                  <p className="text-gray-600">
                    We'll email you a personalized list of ministries based on your answers.
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Your Name</label>
                    <input
                      type="text"
                      value={contactInfo.name}
                      onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={contactInfo.email}
                      onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                      required
                      className="w-full p-4 bg-white blob-input border-2 border-gold/30 focus:border-gold focus:outline-none"
                      placeholder="you@purdue.edu"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-8">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <BlobButton type="submit" size="lg">
                    Get My Recommendations
                  </BlobButton>
                </div>
              </form>
            ) : (
              <div className="space-y-8">
                <h2 className="text-2xl md:text-3xl font-heading font-bold text-gray-900 text-center">
                  {currentQuestion.question}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = answers[currentQuestion.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => handleSelect(option.value)}
                        className={`group relative p-6 text-left transition-all duration-300 ${
                          isSelected ? 'scale-[1.02]' : 'hover:scale-[1.01]'
                        }`}
                      >
                        <div
                          className={`absolute inset-0 transition-all duration-300 z-0 ${
                            isSelected ? 'bg-gold' : 'bg-gold/20 group-hover:bg-gold/40'
                          }`}
                          style={{ borderRadius: BLOB_SHAPES[idx % BLOB_SHAPES.length] }}
                        />
                        <div className="relative z-10 flex items-center gap-4">
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                              isSelected ? 'border-white bg-white' : 'border-gray-400'
                            }`}
                          >
                            {isSelected && <div className="w-3 h-3 rounded-full bg-gold" />}
                          </div>
                          <span
                            className={`font-medium text-lg transition-colors ${
                              isSelected ? 'text-white' : 'text-gray-900'
                            }`}
                          >
                            {option.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-between pt-8">
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                    className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors ${
                      currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <BlobButton
                    onClick={handleNext}
                    disabled={!answers[currentQuestion.id]}
                    size="lg"
                  >
                    {isLastQuestion ? 'Continue' : 'Next'} <ArrowRight className="w-4 h-4 ml-2" />
                  </BlobButton>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Skip Option */}
        <section className="bg-white py-12 px-6 border-t border-gray-200">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-gray-600 mb-4">
              Rather browse on your own?
            </p>
            <BlobButton to="/ministries" variant="outline">
              View All Ministries
            </BlobButton>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

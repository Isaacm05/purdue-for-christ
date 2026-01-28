import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, ExternalLink } from 'lucide-react';

const footerLinks = {
  ministries: [
    { label: 'Find a Ministry', href: '/ministries' },
    { label: 'Find a Church', href: '/ministries?view=churches' },
    { label: 'Submit Your Ministry', href: '/submit-ministry' },
  ],
  resources: [
    { label: 'The Gospel', href: '/resources#gospel' },
    { label: 'Bible Study', href: '/resources#bible-study' },
    { label: 'Evangelism', href: '/resources#evangelism' },
  ],
  about: [
    { label: 'Our Story', href: '/about' },
    { label: 'Statement of Faith', href: '/about#faith' },
    { label: 'Become an Ambassador', href: '/ambassador-application' },
  ],
  connect: [
    { label: 'Events', href: '/events' },
    { label: 'For Parents', href: '/parents' },
    { label: 'Contact Us', href: '/contact' },
  ],
};

export function Footer() {
  return (
    <footer className="bg-gray-100 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="font-heading font-bold text-lg text-gray-900">
              PURDUE FOR CHRIST
            </Link>
            <p className="mt-4 text-sm text-gray-600 leading-relaxed">
              Uniting and mobilizing the body of Christ at Purdue University.
            </p>
            <div className="flex gap-4 mt-6">
              <a
                href="https://www.instagram.com/purdue_worship/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-gold transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="mailto:purdueforchrist@gmail.com"
                className="text-gray-400 hover:text-gold transition-colors"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Ministries */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wide text-gray-900 mb-4">
              Ministries
            </h4>
            <ul className="space-y-3">
              {footerLinks.ministries.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-gray-600 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wide text-gray-900 mb-4">
              Resources
            </h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-gray-600 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wide text-gray-900 mb-4">
              About
            </h4>
            <ul className="space-y-3">
              {footerLinks.about.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-gray-600 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wide text-gray-900 mb-4">
              Connect
            </h4>
            <ul className="space-y-3">
              {footerLinks.connect.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-gray-600 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Purdue for Christ. All rights reserved.
          </p>
          <p className="text-sm text-gray-500">
            A student-led movement at Purdue University.
          </p>
          <Link to="/admin/login" className="text-sm text-gray-400 hover:text-gold transition-colors">
            Admin Access
          </Link>
        </div>
      </div>
    </footer>
  );
}

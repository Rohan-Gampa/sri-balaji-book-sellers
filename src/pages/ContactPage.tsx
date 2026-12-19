import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { Enquiry, StoreInfo } from '../types/store';
import { buildPhoneUrl, buildWhatsAppUrl } from '../utils/storage';
import { StoreMap } from '../components/StoreMap';

interface ContactPageProps {
  storeInfo: StoreInfo;
  onAddEnquiry: (enquiry: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ storeInfo, onAddEnquiry }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    name: string;
    phone: string;
    message: string;
  } | null>(null);

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${storeInfo.shopName}, ${storeInfo.addressLine1}, ${storeInfo.cityState}`
  )}`;

  const generalWhatsApp = buildWhatsAppUrl(
    storeInfo.whatsappNumber,
    `Hello ${storeInfo.shopName}, I would like to visit your store or enquire about product availability.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedPhone || !trimmedMsg) {
      setError('Please fill in your name, phone number, and message.');
      return;
    }

    setError('');
    onAddEnquiry({
      name: trimmedName,
      phone: trimmedPhone,
      message: trimmedMsg,
    });
    setSubmitted({ name: trimmedName, phone: trimmedPhone, message: trimmedMsg });
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B365D] tracking-tight">
          Contact &amp; Visit Us
        </h1>
        <p className="text-sm sm:text-base text-[#5A626D] mt-2 leading-relaxed">
          Have a booklist, sports kit request, or gift order? Call us, message on WhatsApp, send an enquiry below, or visit our shop in Kamareddy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-12">
        {/* Left: Store Details */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3.5">
            <User className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-semibold text-[#5A626D]">Proprietor</h2>
              <p className="text-base font-semibold text-[#1E242B] mt-0.5">
                {storeInfo.ownerName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 border-t border-[#E6E2D8]">
            <MapPin className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-semibold text-[#5A626D]">Store Address</h2>
              <p className="text-sm text-[#1E242B] mt-0.5 leading-relaxed">
                {storeInfo.shopName}
                <br />
                {storeInfo.addressLine1}, {storeInfo.addressLine2}
                <br />
                {storeInfo.cityState}
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] hover:underline mt-2"
              >
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 border-t border-[#E6E2D8]">
            <Phone className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-semibold text-[#5A626D]">Phone &amp; WhatsApp</h2>
              <a
                href={buildPhoneUrl(storeInfo.phone)}
                className="text-base font-semibold text-[#1E242B] hover:text-[#1B365D] tabular-nums block mt-0.5"
              >
                +91 {storeInfo.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 border-t border-[#E6E2D8]">
            <Mail className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-semibold text-[#5A626D]">Email</h2>
              <a
                href={`mailto:${storeInfo.email}`}
                className="text-sm font-medium text-[#1E242B] hover:text-[#1B365D] break-all block mt-0.5"
              >
                {storeInfo.email}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 border-t border-[#E6E2D8]">
            <Clock className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-semibold text-[#5A626D]">Opening Hours</h2>
              <p className="text-sm text-[#1E242B] tabular-nums mt-0.5 whitespace-pre-line leading-relaxed">
                {storeInfo.openingHours}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-[#E6E2D8]">
            <a
              href={generalWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-md transition-colors min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              WhatsApp Us
            </a>
            <a
              href={buildPhoneUrl(storeInfo.phone)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1B365D] bg-[#FAF9F6] border border-[#1B365D]/30 hover:bg-[#F2EFE9] rounded-md transition-colors min-h-[44px]"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call Store
            </a>
          </div>
        </div>

        {/* Right: Simple Enquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-[#1E242B] mb-1.5">
            Send an Enquiry
          </h2>
          <p className="text-sm text-[#5A626D] mb-6">
            Leave your name, phone number, and the item or booklist you are looking for. {storeInfo.ownerName} will get back to you promptly.
          </p>

          {submitted && (
            <div className="mb-6 rounded-lg border border-[#166534]/30 bg-[#166534]/5 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#166534]">
                    Enquiry saved for {storeInfo.ownerName}
                  </p>
                  <p className="text-xs text-[#1E242B]/80 mt-1">
                    Thank you, {submitted.name}. You can also send this message directly on WhatsApp for the fastest reply.
                  </p>
                  <a
                    href={buildWhatsAppUrl(
                      storeInfo.whatsappNumber,
                      `Hello ${storeInfo.shopName},\nName: ${submitted.name}\nPhone: ${submitted.phone}\nEnquiry: ${submitted.message}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#166534] hover:underline underline-offset-4"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Send copy on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="enquiry-name"
                  className="block text-sm font-medium text-[#1E242B] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="enquiry-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., G. Anjaneyulu"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2D8] rounded-md text-[#1E242B] placeholder:text-[#5A626D]/60 focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[44px]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="enquiry-phone"
                  className="block text-sm font-medium text-[#1E242B] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 9885122374"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2D8] rounded-md text-[#1E242B] placeholder:text-[#5A626D]/60 focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[44px] tabular-nums"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="enquiry-message"
                className="block text-sm font-medium text-[#1E242B] mb-1.5"
              >
                Message / Book or Product Request
              </label>
              <textarea
                id="enquiry-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us the book title, class, sports item, or gift you need..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2D8] rounded-md text-[#1E242B] placeholder:text-[#5A626D]/60 focus:bg-white focus:border-[#1B365D] focus:outline-none resize-y"
                required
              />
            </div>

            {error && (
              <p className="text-sm font-medium text-[#8C3B2B]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors min-h-[46px] cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              Submit Enquiry
            </button>
          </form>
        </div>
      </div>

      {/* Embedded Interactive Google Map */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1E242B]">
              Find Us in Kamareddy
            </h2>
            <p className="text-sm text-[#5A626D] mt-0.5">
              {storeInfo.addressLine1}, {storeInfo.addressLine2}, {storeInfo.cityState}
            </p>
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:underline underline-offset-4 whitespace-nowrap"
          >
            Open directions
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
        <StoreMap storeInfo={storeInfo} />
      </section>
    </div>
  );
};

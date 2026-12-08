"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRight,
  Send,
} from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const INQUIRY_TOPICS = [
  "Private Club Tour",
  "Membership Application",
  "Personal Training & Diagnostics",
  "Corporate & Executive Wellness",
] as const;

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setTopic(INQUIRY_TOPICS[0]);
    setMessage("");
    setSubmitted(false);
  };

  return (
    <main className="flex-1 bg-obsidian-black">
      {/* Hero Header */}
      <section className="border-b border-champagne-gold/25">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg flex flex-col gap-gutter-lg">
          <EditorialReveal immediate delay={0.05}>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
              Private Concierge • Worli Sea Face, Mumbai
            </span>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.12}>
            <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-crisp-white uppercase tracking-[1.6px] md:tracking-[3.2px] max-w-4xl">
              CONTACT THE SANCTUARY
            </h1>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.2}>
            <p className="font-body text-body-lg text-silver-gray max-w-2xl text-pretty">
              Arrange a private architectural tour, discuss membership
              availability, or coordinate executive wellness with our Member
              Concierge desk.
            </p>
          </EditorialReveal>
        </div>
      </section>

      {/* Contact Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Left Column: Club Coordinates & Hours */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <EditorialReveal delay={0.06} className="h-full">
              <SpotlightCard className="h-full p-gutter-xl">
                <div className="h-full flex flex-col justify-between gap-gutter-xl">
                  <div className="flex flex-col gap-gutter-lg">
                    <div>
                      <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                        Flagship Sanctuary
                      </span>
                      <h2 className="font-headline text-headline-md text-crisp-white mt-2">
                        CONCIERGE &amp; LOCATION
                      </h2>
                    </div>

                    <div className="space-y-6 border-t border-champagne-gold/20 pt-6">
                      <div className="flex items-start gap-4">
                        <MapPin className="w-5 h-5 text-champagne-gold shrink-0 mt-0.5" />
                        <div>
                          <p className="font-body text-label-sm text-crisp-white uppercase tracking-[1.4px]">
                            Address
                          </p>
                          <p className="font-body text-body-md text-silver-gray mt-1">
                            18 Worli Sea Face, Seafront Monolith
                            <br />
                            Mumbai, Maharashtra 400030
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <Clock className="w-5 h-5 text-champagne-gold shrink-0 mt-0.5" />
                        <div>
                          <p className="font-body text-label-sm text-crisp-white uppercase tracking-[1.4px]">
                            Sanctuary Hours
                          </p>
                          <p className="font-body text-body-md text-silver-gray mt-1 font-mono text-sm">
                            Mon – Sat: 05:30 – 22:30
                            <br />
                            Sunday: 07:00 – 20:00
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <Phone className="w-5 h-5 text-champagne-gold shrink-0 mt-0.5" />
                        <div>
                          <p className="font-body text-label-sm text-crisp-white uppercase tracking-[1.4px]">
                            Direct Desk
                          </p>
                          <a
                            href="tel:+912248907200"
                            className="font-mono text-sm text-silver-gray hover:text-champagne-gold transition-colors mt-1 inline-block"
                          >
                            +91 22 4890 7200
                          </a>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <Mail className="w-5 h-5 text-champagne-gold shrink-0 mt-0.5" />
                        <div>
                          <p className="font-body text-label-sm text-crisp-white uppercase tracking-[1.4px]">
                            Concierge Email
                          </p>
                          <a
                            href="mailto:concierge@apexfitness.club"
                            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors mt-1 inline-block"
                          >
                            concierge@apexfitness.club
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-charcoal-border">
                    <p className="font-body text-body-sm text-silver-gray">
                      Private tours are conducted by appointment only to
                      preserve acoustic stillness on the training floor.
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </EditorialReveal>
          </div>

          {/* Right Column: Concierge Inquiry Form */}
          <div className="lg:col-span-7">
            <EditorialReveal delay={0.12} className="h-full">
              <div className="h-full bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-gutter-xl flex flex-col justify-between">
                {submitted ? (
                  <div className="h-full flex flex-col items-start justify-center gap-6 py-8">
                    <div className="w-12 h-12 rounded-sm bg-champagne-gold/15 border border-champagne-gold/50 flex items-center justify-center text-champagne-gold">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                        Inquiry Received
                      </span>
                      <h2 className="font-headline text-headline-md text-crisp-white mt-2">
                        THE CONCIERGE WILL RESPOND SHORTLY.
                      </h2>
                      <p className="font-body text-body-md text-silver-gray mt-2 max-w-lg text-pretty">
                        Thank you, <span className="text-crisp-white">{name}</span>.
                        Your request regarding{" "}
                        <span className="text-champagne-gold">{topic}</span> has
                        been logged. Expect a personal response at{" "}
                        <span className="text-crisp-white">{email}</span> within
                        one business day.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={resetForm}
                        data-cursor="magnetic"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-champagne-gold/50 text-champagne-gold font-body text-label-sm uppercase tracking-[1.4px] hover:bg-champagne-gold/10 transition-colors"
                      >
                        Send Another Inquiry
                      </button>
                      <Link
                        href="/memberships"
                        data-cursor="magnetic"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.4px] hover:bg-warm-amber-glow transition-colors"
                      >
                        <span>Explore Memberships</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="h-full flex flex-col justify-between gap-6"
                  >
                    <div className="flex flex-col gap-6">
                      <div>
                        <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                          Direct Correspondence
                        </span>
                        <h2 className="font-headline text-headline-md text-crisp-white mt-2">
                          REQUEST A PRIVATE TOUR OR CONSULTATION
                        </h2>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="contact-name"
                            className="font-body text-label-sm text-silver-gray uppercase tracking-[1.4px]"
                          >
                            Full Name *
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Aarav Mehta"
                            className="w-full px-4 py-3 rounded-sm bg-obsidian-black border border-charcoal-border text-crisp-white placeholder:text-silver-gray/50 font-body text-body-md focus:outline-none focus:border-champagne-gold transition-colors"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="contact-email"
                            className="font-body text-label-sm text-silver-gray uppercase tracking-[1.4px]"
                          >
                            Email Address *
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="aarav@domain.com"
                            className="w-full px-4 py-3 rounded-sm bg-obsidian-black border border-charcoal-border text-crisp-white placeholder:text-silver-gray/50 font-body text-body-md focus:outline-none focus:border-champagne-gold transition-colors"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="contact-phone"
                            className="font-body text-label-sm text-silver-gray uppercase tracking-[1.4px]"
                          >
                            Phone Number
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98200 00000"
                            className="w-full px-4 py-3 rounded-sm bg-obsidian-black border border-charcoal-border text-crisp-white placeholder:text-silver-gray/50 font-body text-body-md focus:outline-none focus:border-champagne-gold transition-colors"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label
                            htmlFor="contact-topic"
                            className="font-body text-label-sm text-silver-gray uppercase tracking-[1.4px]"
                          >
                            Inquiry Topic
                          </label>
                          <select
                            id="contact-topic"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="w-full px-4 py-3 rounded-sm bg-obsidian-black border border-charcoal-border text-crisp-white font-body text-body-md focus:outline-none focus:border-champagne-gold transition-colors"
                          >
                            {INQUIRY_TOPICS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="contact-message"
                          className="font-body text-label-sm text-silver-gray uppercase tracking-[1.4px]"
                        >
                          Message &amp; Preferred Time *
                        </label>
                        <textarea
                          id="contact-message"
                          required
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share your training goals or preferred window for a private tour..."
                          className="w-full px-4 py-3 rounded-sm bg-obsidian-black border border-charcoal-border text-crisp-white placeholder:text-silver-gray/50 font-body text-body-md focus:outline-none focus:border-champagne-gold transition-colors resize-none"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-silver-gray hidden sm:inline">
                        Response within 24 hours
                      </span>
                      <button
                        type="submit"
                        data-cursor="magnetic"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.4px] hover:bg-warm-amber-glow transition-colors"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send Inquiry</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </EditorialReveal>
          </div>
        </div>
      </section>
    </main>
  );
}

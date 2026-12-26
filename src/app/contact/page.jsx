"use client";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import PageShell, { Field, IconTile, box, button, inputClass, quietButton, wrap } from "@/components/PageUI";

const CONTACT_INFO = [
  { icon: "pin", title: "Address", lines: ["123 Food Street", "Flavor City, FC 10001"] },
  { icon: "phone", title: "Phone", lines: ["+1 (555) 123-4567", "Monday to Friday, 9am to 6pm"] },
  { icon: "mail", title: "Email", lines: ["hello@foodflow.com", "support@foodflow.com"] },
  { icon: "clock", title: "Opening hours", lines: ["Monday to Friday, 9am to 10pm", "Weekends, 10am to 11pm"] },
];

const FAQS = [
  { q: "How long does delivery take?", a: "Most orders arrive within 30 to 45 minutes, depending on where you are." },
  { q: "Can I track my order?", a: "Yes. Once your order is confirmed, follow it on the My orders page." },
  { q: "How do I cancel an order?", a: "You can cancel within 5 minutes of ordering. Contact support for help." },
  { q: "Do you offer refunds?", a: "Yes. We give a full refund if an order does not meet our quality standards." },
];

const EMPTY = { name: "", email: "", subject: "", message: "" };
const title = "text-[28px] font-bold leading-tight tracking-[-0.02em]";

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/api/contact", formData);
      setSubmitted(true);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send your message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell title="Contact us" lead="A question, feedback or a problem with an order? We are happy to help.">
      <div className={`${wrap} pb-20 pt-12`}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_INFO.map((info) => (
            <div key={info.title} className={`${box} p-6`}>
              <IconTile name={info.icon} />
              <h2 className="mb-1 mt-3.5 text-[19px] font-semibold">{info.title}</h2>
              {info.lines.map((line) => <p key={line} className="text-fresh-mute">{line}</p>)}
            </div>
          ))}
        </div>

        <div className="grid items-start gap-x-14 gap-y-10 pt-14 lg:grid-cols-2">
          <section className={`${box} p-6 sm:p-8`}>
            <h2 className={title}>Send us a message</h2>
            <p className="mb-6 mt-1.5 text-fresh-mute">We reply within 24 hours.</p>
            {submitted ? (
              <>
                <p role="status" className="mb-6 rounded-xl bg-fresh-soft p-5 font-semibold">Message sent. Thanks for reaching out.</p>
                <button type="button" onClick={() => { setSubmitted(false); setFormData(EMPTY); }} className={quietButton}>Send another</button>
              </>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
                <div className="grid gap-[18px] sm:grid-cols-2">
                  <Field label="Name" id="contact-name" name="name" required autoComplete="name" placeholder="Your name" value={formData.name} onChange={handleChange} />
                  <Field label="Email" id="contact-email" name="email" type="email" required autoComplete="email" placeholder="your@email.com" value={formData.email} onChange={handleChange} />
                </div>
                <Field label="Subject" id="contact-subject">
                  <select id="contact-subject" name="subject" value={formData.subject} onChange={handleChange} className={inputClass}>
                    <option value="">Select a subject</option>
                    <option value="order">Order issue</option>
                    <option value="delivery">Delivery problem</option>
                    <option value="payment">Payment query</option>
                    <option value="feedback">General feedback</option>
                    <option value="partnership">Restaurant partnership</option>
                    <option value="other">Other</option>
                  </select>
                </Field>
                <Field label="Message" id="contact-message">
                  <textarea
                    id="contact-message" name="message" required rows={5} placeholder="Tell us how we can help"
                    value={formData.message} onChange={handleChange}
                    className={`${inputClass} block h-auto resize-y py-3.5`}
                  />
                </Field>
                <button type="submit" disabled={loading} className={`${button} self-start`}>{loading ? "Sending…" : "Send message"}</button>
              </form>
            )}
          </section>

          <section>
            <h2 className={title}>Common questions</h2>
            <div className="pt-3">
              {FAQS.map((faq, i) => (
                <div key={faq.q} className="border-b border-fresh-line">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      aria-expanded={openFaq === i}
                      className="flex min-h-[64px] w-full items-center justify-between gap-4 text-left text-lg font-semibold hover:text-fresh"
                    >
                      {faq.q}
                      <span aria-hidden="true" className="text-[26px] font-normal text-fresh">{openFaq === i ? "−" : "+"}</span>
                    </button>
                  </h3>
                  {openFaq === i && <p className="pb-5 text-fresh-mute">{faq.a}</p>}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}

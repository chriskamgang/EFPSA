"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, MapPin, Phone, Mail, Clock } from "lucide-react";
import HeroBanner from "@/components/HeroBanner";

const contactInfo = [
  {
    icon: MapPin,
    title: "Notre Adresse",
    details: "Douala, Cameroun",
  },
  {
    icon: Phone,
    title: "Telephone",
    details: "+237 XXX XXX XXX",
  },
  {
    icon: Mail,
    title: "Email",
    details: "contact@efpsa.com",
  },
  {
    icon: Clock,
    title: "Horaires",
    details: "Lun-Ven: 8h-17h / Sam: 8h-12h",
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    nom: "",
    email: "",
    telephone: "",
    sujet: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Message envoye avec succes!");
    setFormData({ nom: "", email: "", telephone: "", sujet: "", message: "" });
  };

  return (
    <>
      <HeroBanner
        title="Contact"
        subtitle="N'hesitez pas a nous contacter"
      />

      {/* Contact Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
            {/* Left - Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="lg:col-span-3 bg-white rounded-3xl shadow-2xl p-10 border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-gray-900">
                Envoyez-nous un message
              </h2>
              <p className="text-gray-500 text-sm mt-1 mb-8">
                Nous vous repondrons dans les plus brefs delais
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Nom + Email - 2 cols */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Nom complet
                    </label>
                    <input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={handleChange}
                      required
                      placeholder="Votre nom"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all duration-300"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="votre@email.com"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Telephone */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Telephone
                  </label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    placeholder="+237 XXX XXX XXX"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all duration-300"
                  />
                </div>

                {/* Sujet */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Sujet
                  </label>
                  <select
                    name="sujet"
                    value={formData.sujet}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all duration-300 bg-white"
                  >
                    <option value="">Choisir un sujet</option>
                    <option value="Inscription">Inscription</option>
                    <option value="Renseignements">Renseignements</option>
                    <option value="Stage hospitalier">Stage hospitalier</option>
                    <option value="Partenariat">Partenariat</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Ecrivez votre message ici..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all duration-300 resize-none"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#00b4d8] to-[#0096b7] text-white py-3.5 rounded-xl font-semibold hover:shadow-xl hover:shadow-[#00b4d8]/25 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Envoyer le message
                </button>
              </form>
            </motion.div>

            {/* Right - Contact Info */}
            <div className="lg:col-span-2 space-y-4">
              {contactInfo.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                    ease: "easeOut",
                  }}
                  className="group rounded-2xl p-5 bg-gray-50 hover:bg-white hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#00b4d8] to-[#0096b7] flex items-center justify-center text-white shrink-0 group-hover:shadow-lg group-hover:shadow-[#00b4d8]/25 transition-all duration-300">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-0.5">
                        {item.details}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Map Placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-16 w-full h-72 rounded-3xl bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col items-center justify-center"
          >
            <div className="h-16 w-16 rounded-2xl bg-white/80 flex items-center justify-center mb-4 shadow-sm">
              <MapPin className="h-8 w-8 text-[#00b4d8]" />
            </div>
            <p className="font-semibold text-gray-700 text-lg">
              Douala, Cameroun
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Emplacement sur la carte
            </p>
          </motion.div>
        </div>
      </section>
    </>
  );
}

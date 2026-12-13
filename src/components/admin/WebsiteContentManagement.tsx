import React, { useState } from 'react';
import { WebsiteContent, WebsiteServiceItem, SocialLinkItem, AnnouncementItem, User } from '../../types';
import { StorageService } from '../../services/storage';
import {
  Globe,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Building,
  Phone,
  Mail,
  Share2,
  FileText,
  ShieldCheck,
  Eye,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface WebsiteContentManagementProps {
  currentUser: User;
  lang: 'ur' | 'en';
  onContentUpdated?: () => void;
}

export const WebsiteContentManagement: React.FC<WebsiteContentManagementProps> = ({
  currentUser,
  lang,
  onContentUpdated,
}) => {
  const isUrdu = lang === 'ur';

  const [content, setContent] = useState<WebsiteContent>(() => StorageService.getWebsiteContent());
  const [activeSubTab, setActiveSubTab] = useState<'about' | 'services' | 'announcements' | 'contact' | 'legal'>('about');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    StorageService.saveWebsiteContent(content, currentUser.full_name);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    if (onContentUpdated) onContentUpdated();
  };

  return (
    <div className={`space-y-6 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-emerald-200 dark:border-slate-700/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-400 text-slate-950 font-bold tracking-wider">
              PUBLIC PORTAL CMS
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">Dynamic Content Management</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif mt-1 flex items-center gap-2">
            <Globe className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <span>
              {isUrdu ? 'پبلک ویب سائٹ مواد و معلومات کا انتظام' : 'Public Website Content Management'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
            {isUrdu
              ? 'مرکزی صفحہ کے اعلانات، ہمارے متعلق (About Us)، سروسز، رابطے کی معلومات، اور شرائط و پالیسیوں کا انتظام کریں۔'
              : 'Add, update, and manage homepage announcements, about us text, services, contact details, and statutory terms.'}
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{isUrdu ? 'تمام تبدیلیاں محفوظ کریں' : 'Save Changes'}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {isUrdu
              ? 'ویب سائٹ کا مواد کامیابی سے محفوظ اور اپ ڈیٹ کر دیا گیا ہے۔'
              : 'Website content successfully saved and published.'}
          </span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('about')}
          className={`px-3.5 py-2 rounded-xl font-medium transition-colors whitespace-nowrap ${
            activeSubTab === 'about'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isUrdu ? 'ہمارے متعلق (About Us)' : 'About Us & Mission'}
        </button>
        <button
          onClick={() => setActiveSubTab('services')}
          className={`px-3.5 py-2 rounded-xl font-medium transition-colors whitespace-nowrap ${
            activeSubTab === 'services'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isUrdu ? 'سروسز کی تفصیلات (Services)' : 'Services Showcase'}
        </button>
        <button
          onClick={() => setActiveSubTab('announcements')}
          className={`px-3.5 py-2 rounded-xl font-medium transition-colors whitespace-nowrap ${
            activeSubTab === 'announcements'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isUrdu ? 'اعلانات و فلیش الرٹس' : 'Announcements & Alerts'}
        </button>
        <button
          onClick={() => setActiveSubTab('contact')}
          className={`px-3.5 py-2 rounded-xl font-medium transition-colors whitespace-nowrap ${
            activeSubTab === 'contact'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isUrdu ? 'رابطہ و سوشل لنکس' : 'Contact & Social Links'}
        </button>
        <button
          onClick={() => setActiveSubTab('legal')}
          className={`px-3.5 py-2 rounded-xl font-medium transition-colors whitespace-nowrap ${
            activeSubTab === 'legal'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {isUrdu ? 'شرائط و پرائیویسی پالیسی' : 'Terms & Privacy Policy'}
        </button>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 1: ABOUT US */}
      {/* ===================================================================== */}
      {activeSubTab === 'about' && (
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white font-serif">
            {isUrdu ? 'کمپنی تعارف و وژن (About Us & Story)' : 'Company Profile & Strategic Story'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Title (English)
              </label>
              <input
                type="text"
                value={content.about_us.title}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, title: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                عنوان (اردو)
              </label>
              <input
                type="text"
                value={content.about_us.title_ur}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, title_ur: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 text-right"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Company Story (English)
              </label>
              <textarea
                rows={4}
                value={content.about_us.story}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, story: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                ادارے کا تعارف و تاریخ (اردو)
              </label>
              <textarea
                rows={4}
                value={content.about_us.story_ur}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, story_ur: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 text-right"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Years of Experience
              </label>
              <input
                type="number"
                value={content.about_us.experience_years}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, experience_years: Number(e.target.value) },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Served Clients Count
              </label>
              <input
                type="number"
                value={content.about_us.clients_count}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, clients_count: Number(e.target.value) },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Documents Drafted
              </label>
              <input
                type="number"
                value={content.about_us.documents_count}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    about_us: { ...prev.about_us, documents_count: Number(e.target.value) },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 2: SERVICES SHOWCASE */}
      {/* ===================================================================== */}
      {activeSubTab === 'services' && (
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-base font-bold text-white font-serif">
              {isUrdu ? 'اہم پیش کردہ قانونی و تکنیکی سروسز' : 'Featured Services on Public Website'}
            </h3>
            <button
              onClick={() => {
                const newSrv: WebsiteServiceItem = {
                  id: `srv-${Date.now()}`,
                  title: 'New Legal Service',
                  title_ur: 'نئی قانونی سروس',
                  description: 'Comprehensive drafting and verification services.',
                  description_ur: 'جامع قانونی ڈرافٹنگ اور تصدیقی خدمات۔',
                  icon: 'FileText',
                  is_active: true,
                  display_order: content.services.length + 1,
                };
                setContent((prev) => ({ ...prev, services: [...prev.services, newSrv] }));
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'سروس شامل کریں' : 'Add Service'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.services.map((srv, idx) => (
              <div
                key={srv.id}
                className="p-4 rounded-xl bg-slate-900 border border-slate-700/80 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs font-mono">
                      #{idx + 1}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={srv.is_active}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setContent((prev) => ({
                            ...prev,
                            services: prev.services.map((item, i) =>
                              i === idx ? { ...item, is_active: val } : item
                            ),
                          }));
                        }}
                        className="rounded text-amber-400"
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  <button
                    onClick={() =>
                      setContent((prev) => ({
                        ...prev,
                        services: prev.services.filter((item) => item.id !== srv.id),
                      }))
                    }
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={srv.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((prev) => ({
                        ...prev,
                        services: prev.services.map((item, i) =>
                          i === idx ? { ...item, title: val } : item
                        ),
                      }));
                    }}
                    placeholder="Service Title (EN)"
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={srv.title_ur}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((prev) => ({
                        ...prev,
                        services: prev.services.map((item, i) =>
                          i === idx ? { ...item, title_ur: val } : item
                        ),
                      }));
                    }}
                    placeholder="سروس عنوان (اردو)"
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white text-right"
                  />
                </div>

                <textarea
                  rows={2}
                  value={srv.description}
                  onChange={(e) => {
                    const val = e.target.value;
                    setContent((prev) => ({
                      ...prev,
                      services: prev.services.map((item, i) =>
                        i === idx ? { ...item, description: val } : item
                      ),
                    }));
                  }}
                  placeholder="English Description"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 3: ANNOUNCEMENTS */}
      {/* ===================================================================== */}
      {activeSubTab === 'announcements' && (
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-base font-bold text-white font-serif">
              {isUrdu ? 'اعلانات و فلیش الرٹس (Announcements)' : 'Homepage Flash Announcements'}
            </h3>
            <button
              onClick={() => {
                const newAnn: AnnouncementItem = {
                  id: `ann-${Date.now()}`,
                  text_en: 'New public announcement text here.',
                  text_ur: 'نیا باضابطہ اعلان یہاں درج کریں۔',
                  badge_en: 'UPDATE',
                  badge_ur: 'اہم',
                  is_active: true,
                  created_at: new Date().toISOString(),
                };
                setContent((prev) => ({
                  ...prev,
                  announcements: [newAnn, ...prev.announcements],
                }));
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'اعلان شامل کریں' : 'Add Announcement'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {content.announcements.map((ann, idx) => (
              <div
                key={ann.id}
                className="p-4 rounded-xl bg-slate-900 border border-slate-700/80 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-400/20 text-amber-300 font-bold">
                      {ann.badge_en || 'NOTICE'}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ann.is_active}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setContent((prev) => ({
                            ...prev,
                            announcements: prev.announcements.map((item, i) =>
                              i === idx ? { ...item, is_active: val } : item
                            ),
                          }));
                        }}
                        className="rounded text-amber-400"
                      />
                      <span>Active on Website</span>
                    </label>
                  </div>

                  <button
                    onClick={() =>
                      setContent((prev) => ({
                        ...prev,
                        announcements: prev.announcements.filter((item) => item.id !== ann.id),
                      }))
                    }
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={ann.text_en}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((prev) => ({
                        ...prev,
                        announcements: prev.announcements.map((item, i) =>
                          i === idx ? { ...item, text_en: val } : item
                        ),
                      }));
                    }}
                    placeholder="Announcement in English"
                    className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={ann.text_ur}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((prev) => ({
                        ...prev,
                        announcements: prev.announcements.map((item, i) =>
                          i === idx ? { ...item, text_ur: val } : item
                        ),
                      }));
                    }}
                    placeholder="اعلان اردو زبان میں"
                    className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white text-right"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 4: CONTACT & SOCIAL LINKS */}
      {/* ===================================================================== */}
      {activeSubTab === 'contact' && (
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white font-serif">
            {isUrdu ? 'رابطے کی معلومات و سوشل میڈیا لنکس' : 'Public Contact & Official Social Links'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Phone Number</label>
              <input
                type="text"
                value={content.contact_info.phone}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    contact_info: { ...prev.contact_info, phone: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">WhatsApp Hotline</label>
              <input
                type="text"
                value={content.contact_info.whatsapp}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    contact_info: { ...prev.contact_info, whatsapp: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Email Address</label>
              <input
                type="email"
                value={content.contact_info.email}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    contact_info: { ...prev.contact_info, email: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Office Hours</label>
              <input
                type="text"
                value={content.contact_info.office_hours}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    contact_info: { ...prev.contact_info, office_hours: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 font-mono">SOCIAL MEDIA LINKS</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {content.social_links.map((soc, idx) => (
                <div key={soc.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-400 w-24">{soc.platform}:</span>
                  <input
                    type="text"
                    value={soc.url}
                    onChange={(e) => {
                      const val = e.target.value;
                      setContent((prev) => ({
                        ...prev,
                        social_links: prev.social_links.map((item, i) =>
                          i === idx ? { ...item, url: val } : item
                        ),
                      }));
                    }}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 5: TERMS & PRIVACY */}
      {/* ===================================================================== */}
      {activeSubTab === 'legal' && (
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white font-serif">
            {isUrdu ? 'قانونی شرائط و پرائیویسی پالیسی کا متن' : 'Statutory Terms & Privacy Policy'}
          </h3>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-300 font-mono block">
              TERMS & CONDITIONS (شرائط و ضوابط)
            </label>
            <textarea
              rows={4}
              value={content.terms_conditions.content}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  terms_conditions: { ...prev.terms_conditions, content: e.target.value },
                }))
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-slate-300 font-mono block">
              PRIVACY POLICY & DATA PROTECTION (پرائیویسی پالیسی)
            </label>
            <textarea
              rows={4}
              value={content.privacy_policy.content}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  privacy_policy: { ...prev.privacy_policy, content: e.target.value },
                }))
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>
      )}
    </div>
  );
};

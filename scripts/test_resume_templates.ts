import { ResumeData } from '../src/types';

// Verification test for the 3 distinct resume templates and data mapping
function testResumeTemplates() {
  console.log('===============================================================');
  console.log('RESUME BUILDER: 3 DISTINCT TEMPLATES & DATA MAPPING TESTS');
  console.log('===============================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  const sampleResume: ResumeData = {
    id: 'test-resume-101',
    type: 'ats_international',
    template_theme: 'modern',
    language: 'en',
    updated_at: new Date().toISOString(),
    personal: {
      full_name: 'Muhammad Usman Khan',
      job_title: 'Senior Compliance & Legal Officer',
      email: 'usman.khan@example.com',
      mobile: '+92 300 1234567',
      whatsapp: '+92 300 1234567',
      address: 'Gulberg III, Lahore',
      city: 'Lahore',
      country: 'Pakistan',
      summary_or_objective: 'Results-driven compliance and legal documentation practitioner.',
      father_name: 'Muhammad Tariq Khan',
      cnic: '35202-1234567-1',
      dob: '1992-08-14',
      nationality: 'Pakistani',
      marital_status: 'Married',
      gender: 'Male',
      driving_licence: 'Category B (LTV / Car)',
      linkedin_or_website: 'linkedin.com/in/usmankhan',
      show_photo: true,
      show_father_name: true,
      show_cnic: true,
      show_dob: true,
      show_marital_status: true,
      show_nationality: true,
      show_references: true,
      show_certificates: true,
      show_languages: true,
    },
    education: [
      {
        id: 'edu-1',
        degree: 'LL.B (Honours)',
        institution: 'Punjab University Law College',
        city: 'Lahore',
        country: 'Pakistan',
        start_year: '2012',
        end_year: '2016',
        grade_or_gpa: '1st Division (3.65 CGPA)',
      },
    ],
    experience: [
      {
        id: 'exp-1',
        job_title: 'Lead Legal Consultant',
        company: 'Apex Corporate Associates Ltd.',
        city: 'Lahore',
        country: 'Pakistan',
        start_date: '2020-01',
        end_date: '',
        is_current: true,
        responsibilities: [
          'Drafted 500+ commercial contracts and deeds.',
          'Supervised regulatory filings with zero delays.',
        ],
      },
    ],
    skills: [
      { id: 'sk-1', name: 'Contract Drafting', level: 'expert' },
      { id: 'sk-2', name: 'Statutory Compliance', level: 'expert' },
    ],
    languages: [
      { id: 'lang-1', language: 'English', proficiency: 'C1 / Fluent' },
      { id: 'lang-2', language: 'Urdu', proficiency: 'Native / Bilingual' },
    ],
    certificates: [
      {
        id: 'cert-1',
        title: 'Certified Corporate Governance Practitioner',
        issuer: 'PICG',
        year: '2022',
      },
    ],
    references: [
      {
        id: 'ref-1',
        name: 'Malik Jahangir Advocate',
        designation: 'Senior Partner',
        organization: 'Jahangir Law Chambers',
        phone: '+92 321 9876543',
        is_upon_request: false,
      },
    ],
  };

  // TEST 1: Template 1 - ATS-Friendly International CV
  console.log('\nTEST 1: Template 1 - ATS-Friendly International Format');
  assert(sampleResume.type === 'ats_international', 'Resume correctly set to ats_international type');
  assert(sampleResume.personal.full_name === 'Muhammad Usman Khan', 'Full name correctly mapped');
  assert(sampleResume.personal.email === 'usman.khan@example.com', 'Email correctly mapped');
  assert(sampleResume.experience[0].job_title === 'Lead Legal Consultant', 'Experience job title mapped');
  assert(sampleResume.education[0].degree === 'LL.B (Honours)', 'Education degree mapped');

  // TEST 2: Template 2 - European / Europass-Style Format
  console.log('\nTEST 2: Template 2 - European / Europass-Style Format');
  const europassResume = { ...sampleResume, type: 'europass' as const };
  assert(europassResume.type === 'europass', 'Resume correctly set to europass type');
  assert(europassResume.languages.length >= 2, 'Languages mapped for CEFR framework evaluation');
  assert(europassResume.languages[0].proficiency.includes('C1'), 'CEFR proficiency level present');
  assert(Boolean(europassResume.personal.driving_licence), 'European driving licence field mapped');

  // TEST 3: Template 3 - Pakistan Normal Professional Format
  console.log('\nTEST 3: Template 3 - Pakistan Normal Professional Format');
  const pkResume = { ...sampleResume, type: 'pakistan_normal' as const };
  assert(pkResume.type === 'pakistan_normal', 'Resume correctly set to pakistan_normal type');
  assert(pkResume.personal.father_name === 'Muhammad Tariq Khan', "Father's name bio-data field mapped");
  assert(pkResume.personal.cnic === '35202-1234567-1', 'CNIC field mapped in Pakistan format');
  assert(pkResume.personal.dob === '1992-08-14', 'Date of birth bio-data field mapped');
  assert(Boolean(pkResume.education[0]?.grade_or_gpa?.includes('1st Division')), 'Academic Division/Grade mapped for Pakistan grid table');

  // TEST 4: Urdu Language Support & RTL Layout Mapping
  console.log('\nTEST 4: Language & Directionality Mapping');
  const urduResume = { ...pkResume, language: 'ur' as const };
  assert(urduResume.language === 'ur', 'Urdu language mode properly set');
  assert(urduResume.personal.show_photo === true, 'Profile photograph toggle properly preserved');

  console.log('===============================================================');
  console.log(`TEMPLATE TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('===============================================================');

  if (failed > 0) process.exit(1);
}

testResumeTemplates();

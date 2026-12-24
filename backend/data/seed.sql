-- Seed data for local exploration. Safe to re-run: removes prior seed rows first.
BEGIN;

-- Clean previous seed data (catalog + profiles + drafts)
DELETE FROM application_checklist_item WHERE application_id IN (
  SELECT id FROM application_draft WHERE id::text LIKE 'c0000000-%');
DELETE FROM application_draft WHERE id::text LIKE 'c0000000-%';
DELETE FROM saved_scholarship WHERE scholarship_id::text LIKE 'a1000000-%';
DELETE FROM scholarship_version WHERE scholarship_id::text LIKE 'a1000000-%';
DELETE FROM scholarship WHERE id::text LIKE 'a1000000-%';
DELETE FROM education WHERE student_profile_id IN (SELECT id FROM student_profiles WHERE user_id IN (1,2,4,5));
DELETE FROM financial_info WHERE student_profile_id IN (SELECT id FROM student_profiles WHERE user_id IN (1,2,4,5));
DELETE FROM student_profiles WHERE user_id IN (1,2,4,5);

-- ============================================================
-- Catalog scholarships (parent rows)
-- ============================================================
INSERT INTO scholarship (id, slug, title, provider, created_at) VALUES
('a1000000-0000-4000-8000-000000000001','post-matric-merit-cum-means','Post-Matric Merit-cum-Means Scholarship','Department of Social Welfare, Uttar Pradesh', now()),
('a1000000-0000-4000-8000-000000000002','central-sector-undergraduate','Central Sector Scholarship for Undergraduate Students','Ministry of Education, Government of India', now()),
('a1000000-0000-4000-8000-000000000003','state-minority-support','State Minority Community Support Grant','State Minority Welfare Department', now()),
('a1000000-0000-4000-8000-000000000004','closed-window-merit','Merit-cum-Means Grant (Closed Window)','State Technical University', now()),
('a1000000-0000-4000-8000-000000000005','upcoming-freshers-merit','Merit Freshers Entrance-cum-Merit Scholarship','National Scholarship Portal', now());

-- ============================================================
-- Published catalog versions with eligibility rule trees
-- ============================================================
INSERT INTO scholarship_version (
  id, scholarship_id, revision, status,
  version_title, version_provider, academic_year, summary, description,
  provider_type, benefit_text, start_date, deadline,
  official_application_url, source_title, source_url, source_reviewed_at,
  provenance, rules_json, demo_reference_text, document_requirements_reviewed, document_requirements,
  optimistic_lock_version, published_at, reviewed_by, created_at, updated_at
) VALUES

-- V1: Post-Matric (OPEN) — VERIFIED_SOURCE
('b1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001',1,'PUBLISHED',
 'Post-Matric Scholarship 2026-27','Department of Social Welfare, Uttar Pradesh','2026-27',
 'Merit-cum-means scholarship for SC/ST/OBC students domiciled in Uttar Pradesh pursuing UG/PG courses.',
 'Financial assistance covering tuition fee and maintenance allowance for eligible post-matric students. Selection is based on academic merit and family income.',
 'GOVERNMENT','Tuition fee reimbursement up to ₹50,000/year plus ₹1,000/month maintenance allowance.',
 '2026-07-01','2027-02-28',
 'https://scholarships.up.gov.in/pmss','UP Post-Matric Scholarship Guidelines 2026-27',
 'https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf','2026-11-15',
 'VERIFIED_SOURCE',
 '{
   "id":"root","operator":"AND","conditions":[
     {"id":"r-income","operator":"LTE","field":"annualFamilyIncome","value":300000,
      "label":"Annual family income is at most ₹3,00,000",
      "source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Eligibility Criteria","excerpt":"Candidates whose annual family income does not exceed Rs. 3,00,000/- are eligible to apply.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
     {"id":"r-category","operator":"IN","field":"category","value":["SC","ST","OBC"],
      "label":"Belongs to SC, ST or OBC category",
      "source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Eligibility Criteria","excerpt":"Applicants belonging to Scheduled Castes, Scheduled Tribes and Other Backward Classes are eligible.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
     {"id":"r-education","operator":"IN","field":"educationLevel","value":["UNDERGRADUATE","POSTGRADUATE"],
      "label":"Enrolled in a recognized UG or PG programme",
      "source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Course Eligibility","excerpt":"Students enrolled in recognized undergraduate or postgraduate courses of at least one year duration are eligible.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
     {"id":"r-domicile","operator":"EQ","field":"domicileState","value":"Uttar Pradesh",
      "label":"Domiciled in Uttar Pradesh",
      "source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Domicile Requirement","excerpt":"Applicants must be permanent residents (domiciled) of the State of Uttar Pradesh.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}}
   ]
 }'::jsonb,
 NULL, true,
 '[
   {"documentTypeCode":"INCOME_CERT","label":"Income certificate issued by Tehsildar","required":true,"source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Document Checklist","excerpt":"Income certificate, caste certificate, marksheets and domicile proof must be uploaded.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
   {"documentTypeCode":"CASTE_CERT","label":"Caste/category certificate","required":true,"source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Document Checklist","excerpt":"Income certificate, caste certificate, marksheets and domicile proof must be uploaded.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
   {"documentTypeCode":"MARKSHEET","label":"Previous examination marksheets","required":true,"source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Document Checklist","excerpt":"Income certificate, caste certificate, marksheets and domicile proof must be uploaded.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
   {"documentTypeCode":"DOMICILE_PROOF","label":"Domicile certificate","required":true,"source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Document Checklist","excerpt":"Income certificate, caste certificate, marksheets and domicile proof must be uploaded.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}},
   {"documentTypeCode":"BANK_PASSBOOK","label":"Bank passbook / cancelled cheque","required":false,"source":{"title":"UP Post-Matric Scholarship Guidelines 2026-27","section":"Document Checklist","excerpt":"Income certificate, caste certificate, marksheets and domicile proof must be uploaded.","url":"https://scholarships.up.gov.in/pmss/guidelines-2026-27.pdf"}}
 ]'::jsonb,
 0, now(), 3, now(), now()),

-- V2: Central Sector UG (OPEN) — VERIFIED_SOURCE
('b1000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002',1,'PUBLISHED',
 'Central Sector Scholarship for College Students 2026-27','Ministry of Education, Government of India','2026-27',
 'Central sector scholarship for meritorious undergraduate students from low-income families.',
 'Tuition fee support and annual allowance for undergraduate students admitted to colleges and universities.',
 'GOVERNMENT','Tuition fee up to ₹20,000/year plus ₹10,000/year academic allowance.',
 '2026-08-01','2027-01-31',
 'https://scholarships.gov.in/css','Central Sector Scholarship Guidelines',
 'https://scholarships.gov.in/css/guidelines.pdf','2026-11-20',
 'VERIFIED_SOURCE',
 '{
   "id":"root","operator":"AND","conditions":[
     {"id":"r-income","operator":"LTE","field":"annualFamilyIncome","value":450000,
      "label":"Annual family income is at most ₹4,50,000",
      "source":{"title":"Central Sector Scholarship Guidelines","section":"Income Criteria","excerpt":"Students whose parents\u0027 annual income does not exceed Rs. 4,50,000/- are eligible.","url":"https://scholarships.gov.in/css/guidelines.pdf"}},
     {"id":"r-edu","operator":"IN","field":"educationLevel","value":["UNDERGRADUATE"],
      "label":"Enrolled in a recognized undergraduate programme",
      "source":{"title":"Central Sector Scholarship Guidelines","section":"Course Eligibility","excerpt":"Only students enrolled in undergraduate degree programmes are covered under this scheme.","url":"https://scholarships.gov.in/css/guidelines.pdf"}},
     {"id":"r-marks","operator":"GTE","field":"graduationPercent","value":60,
      "label":"Graduation percentage at least 60% (or equivalent CGPA)",
      "source":{"title":"Central Sector Scholarship Guidelines","section":"Academic Criteria","excerpt":"Applicants must have secured at least 60 per cent marks or equivalent grade in the qualifying examination.","url":"https://scholarships.gov.in/css/guidelines.pdf"}}
   ]
 }'::jsonb,
 NULL, true,
 '[
   {"documentTypeCode":"INCOME_CERT","label":"Income certificate","required":true,"source":{"title":"Central Sector Scholarship Guidelines","section":"Documents","excerpt":"Income certificate and marksheets of the qualifying examination must be submitted.","url":"https://scholarships.gov.in/css/guidelines.pdf"}},
   {"documentTypeCode":"MARKSHEET","label":"Qualifying examination marksheet","required":true,"source":{"title":"Central Sector Scholarship Guidelines","section":"Documents","excerpt":"Income certificate and marksheets of the qualifying examination must be submitted.","url":"https://scholarships.gov.in/css/guidelines.pdf"}},
   {"documentTypeCode":"BONAFIDE_CERT","label":"Bonafide / admission confirmation","required":true,"source":{"title":"Central Sector Scholarship Guidelines","section":"Documents","excerpt":"Income certificate and marksheets of the qualifying examination must be submitted.","url":"https://scholarships.gov.in/css/guidelines.pdf"}},
   {"documentTypeCode":"BANK_PASSBOOK","label":"Bank account details","required":false,"source":{"title":"Central Sector Scholarship Guidelines","section":"Documents","excerpt":"Income certificate and marksheets of the qualifying examination must be submitted.","url":"https://scholarships.gov.in/css/guidelines.pdf"}}
 ]'::jsonb,
 0, now(), 3, now(), now()),

-- V3: State Minority Support (OPEN) — DEMO, manual verification
('b1000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000003',1,'PUBLISHED',
 'State Minority Community Support Grant 2026-27','State Minority Welfare Department','2026-27',
 'Annual grant for students belonging to notified minority communities pursuing higher education.',
 'One-time annual grant supporting tuition and study material costs for minority community students.',
 'GOVERNMENT','Annual grant of ₹25,000 per student.',
 '2026-09-01','2027-03-15',
 NULL,'State Minority Support Scheme (Synthetic Demo)','',NULL,
 'DEMO',
 '{
   "id":"root","operator":"MANUAL",
   "label":"Minority community certificate must be verified manually by the district welfare office",
   "source":{"title":"State Minority Support Scheme (Synthetic Demo)","section":"Verification","excerpt":"Minority status certificates are verified manually by the district minority welfare office before sanction.","demoReference":true}
 }'::jsonb,
 'SYNTHETIC DEMO REFERENCE — State Minority Support Scheme. Minority community students (Muslim, Christian, Sikh, Buddhist, Jain, Parsi) enrolled in recognized courses may apply. Minority status certificates are verified manually by the district minority welfare office before sanction. Applications open from 1 September 2026 and close on 15 March 2027.',
 true,
 '[
   {"documentTypeCode":"MINORITY_CERT","label":"Minority community certificate","required":true,"source":{"title":"State Minority Support Scheme (Synthetic Demo)","section":"Documents","excerpt":"Minority status certificates are verified manually by the district minority welfare office before sanction.","demoReference":true}},
   {"documentTypeCode":"MARKSHEET","label":"Previous marksheets","required":true,"source":{"title":"State Minority Support Scheme (Synthetic Demo)","section":"Documents","excerpt":"Minority status certificates are verified manually by the district minority welfare office before sanction.","demoReference":true}},
   {"documentTypeCode":"INCOME_CERT","label":"Income certificate","required":false,"source":{"title":"State Minority Support Scheme (Synthetic Demo)","section":"Documents","excerpt":"Minority status certificates are verified manually by the district minority welfare office before sanction.","demoReference":true}}
 ]'::jsonb,
 0, now(), 3, now(), now()),

-- V4: Closed window (CLOSED) — DEMO
('b1000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000004',1,'PUBLISHED',
 'Merit-cum-Means Grant (Closed Window)','State Technical University','2026-27',
 'Institution-level merit-cum-means grant. Application window has closed.',
 'Need-based grant for meritorious students with family income below ₹2,00,000.',
 'INSTITUTION','One-time grant of ₹15,000.',
 '2025-07-01','2025-11-30',
 NULL,'Institution Grant Circular (Synthetic Demo)','',NULL,
 'DEMO',
 '{
   "id":"root","operator":"AND","conditions":[
     {"id":"r-open","operator":"ALWAYS_TRUE","label":"Scheme open to all enrolled students","source":{"title":"Institution Grant Circular (Synthetic Demo)","section":"Scope","excerpt":"The grant is open to all regularly enrolled students of the institution.","demoReference":true}},
     {"id":"r-income","operator":"LTE","field":"annualFamilyIncome","value":200000,
      "label":"Annual family income at most ₹2,00,000",
      "source":{"title":"Institution Grant Circular (Synthetic Demo)","section":"Income Criteria","excerpt":"Students whose annual family income does not exceed Rs. 2,00,000 are eligible.","demoReference":true}}
   ]
 }'::jsonb,
 'SYNTHETIC DEMO REFERENCE — Institution Grant Circular. The grant is open to all regularly enrolled students of the institution. Students whose annual family income does not exceed Rs. 2,00,000 are eligible. The application window closed on 30 November 2025.',
 true,
 '[]'::jsonb,
 0, now(), 3, now(), now()),

-- V5: Upcoming freshers merit (UPCOMING) — VERIFIED_SOURCE
('b1000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000005',1,'PUBLISHED',
 'Merit Freshers Entrance-cum-Merit Scholarship 2027','National Scholarship Portal','2027-28',
 'Merit scholarship for fresh undergraduate entrants with strong board results.',
 'Entrance-cum-merit scholarship for students taking admission to undergraduate programmes in the 2027-28 session.',
 'GOVERNMENT','₹50,000 per year for the duration of the programme.',
 '2027-06-01','2027-08-31',
 'https://scholarships.gov.in/freshers-merit','Freshers Merit Scholarship Guidelines 2027',
 'https://scholarships.gov.in/freshers-merit/guidelines.pdf','2026-12-01',
 'VERIFIED_SOURCE',
 '{
   "id":"root","operator":"AND","conditions":[
     {"id":"r-category","operator":"IN","field":"category","value":["GENERAL","OBC","SC","ST","EWS"],
      "label":"Open to all reservation categories",
      "source":{"title":"Freshers Merit Scholarship Guidelines 2027","section":"Eligibility","excerpt":"Students of all categories (General, OBC, SC, ST, EWS) are eligible to apply.","url":"https://scholarships.gov.in/freshers-merit/guidelines.pdf"}},
     {"id":"r-edu","operator":"IN","field":"educationLevel","value":["UNDERGRADUATE"],
      "label":"Fresh entrant to an undergraduate programme",
      "source":{"title":"Freshers Merit Scholarship Guidelines 2027","section":"Eligibility","excerpt":"Only fresh entrants to undergraduate degree programmes are eligible.","url":"https://scholarships.gov.in/freshers-merit/guidelines.pdf"}},
     {"id":"r-twelfth","operator":"GTE","field":"twelfthPercent","value":80,
      "label":"Class XII percentage at least 80% (or equivalent)",
      "source":{"title":"Freshers Merit Scholarship Guidelines 2027","section":"Merit Criteria","excerpt":"Candidates must have secured at least 80 per cent marks in the qualifying board examination.","url":"https://scholarships.gov.in/freshers-merit/guidelines.pdf"}}
   ]
 }'::jsonb,
 NULL, true,
 '[
   {"documentTypeCode":"MARKSHEET","label":"Class XII marksheet","required":true,"source":{"title":"Freshers Merit Scholarship Guidelines 2027","section":"Documents","excerpt":"Class XII marksheet and admission proof must be uploaded.","url":"https://scholarships.gov.in/freshers-merit/guidelines.pdf"}},
   {"documentTypeCode":"ADMISSION_PROOF","label":"Admission confirmation letter","required":true,"source":{"title":"Freshers Merit Scholarship Guidelines 2027","section":"Documents","excerpt":"Class XII marksheet and admission proof must be uploaded.","url":"https://scholarships.gov.in/freshers-merit/guidelines.pdf"}}
 ]'::jsonb,
 0, now(), 3, now(), now());

-- ============================================================
-- Student profiles + education + financial info
-- ============================================================
INSERT INTO student_profiles (user_id, date_of_birth, gender, category, state, domicile, disability_status, annual_family_income, father_name, mother_name, parent_mobile, address, city, pincode, created_at, updated_at) VALUES
(1,'2001-03-12','MALE','GENERAL','Delhi','Delhi',false,900000,'Ramesh Kumar','Sunita Devi','9811002233','14, Rajpath, Karol Bagh','New Delhi','110005', now(), now()),
(2,'2003-05-14','MALE','OBC','Uttar Pradesh','Uttar Pradesh',false,180000,'Sharma Ji','Rekha Sharma','9876543210','22, Civil Lines','Lucknow','226001', now(), now()),
(4,'2002-11-02','FEMALE','SC','Uttar Pradesh','Uttar Pradesh',false,120000,'Singh','Kamla Devi','9811223344','B-14, Alambagh','Lucknow','226005', now(), now()),
(5,'2000-08-25','MALE','ST','Maharashtra','Maharashtra',true,260000,'Kumar','Lakshmi Bai','9822334455','9, Wardha Road','Nagpur','440001', now(), now());

INSERT INTO education (student_profile_id, course, education_level, university, academic_year, percentage_10th, percentage_12th, percentage_graduation, board_10th, board_12th, school_10th, school_12th, current_cgpa, created_at, updated_at)
SELECT sp.id, e.course, e.education_level, e.university, e.academic_year, e.p10, e.p12, e.pgrad, e.b10, e.b12, e.s10, e.s12, e.cgpa, now(), now()
FROM student_profiles sp
JOIN (VALUES
  (1,'B.Tech Computer Science','UNDERGRADUATE','Delhi Technological University','2023-24',78.5,82.1,8.4,'CBSE','CBSE','DPS Karol Bagh','DPS Karol Bagh',8.4),
  (2,'Master of Computer Applications (MCA)','POSTGRADUATE','State Technical University','2025-26',86.4,81.2,74.8,'UP Board','UP Board','Government Hr Sec School','Government Hr Sec School',7.9),
  (4,'B.Sc Computer Science','UNDERGRADUATE','Bundelkhand University','2024-25',88.0,85.6,71.3,'UP Board','UP Board','Kendriya Vidyalaya','Kendriya Vidyalaya',7.5),
  (5,'M.Sc Physics','POSTGRADUATE','University of Mumbai','2022-23',74.0,79.5,68.9,'MH Board','MH Board','St. Xavier\u0027s','St. Xavier\u0027s',6.9)
) AS e(user_id, course, education_level, university, academic_year, p10, p12, pgrad, b10, b12, s10, s12, cgpa) ON e.user_id = sp.user_id;

INSERT INTO financial_info (student_profile_id, aadhar_number, account_holder_name, account_number, annual_income, bank_name, ifsc_code, income_source, pan_number, created_at, updated_at)
SELECT sp.id, f.aadhaar, f.holder, f.acct, f.income, f.bank, f.ifsc, f.source, f.pan, now(), now()
FROM student_profiles sp
JOIN (VALUES
  (2,'XXXX-XXXX-4521','Aditya Sharma','50100234567890',180000,'State Bank of India','SBIN0001234','Father\u0027s salary','ABCDE1234F'),
  (4,'XXXX-XXXX-7832','Priya Singh','30109876543210',120000,'Bank of Baroda','BARB0MUM400', 'Family agriculture income','FGHIJ5678K')
) AS f(user_id, aadhaar, holder, acct, income, bank, ifsc, source, pan) ON f.user_id = sp.user_id;

-- ============================================================
-- Application drafts + checklist items
-- ============================================================
INSERT INTO application_draft (id, student_id, version_id, application_type, status, self_reported_applied_at, lock_version, created_at, updated_at) VALUES
('c0000000-0000-4000-8000-0000000000d1', 2, 'b1000000-0000-4000-8000-000000000001', 'FRESH', 'PREPARING', NULL, 0, now(), now()),
('c0000000-0000-4000-8000-0000000000d2', 4, 'b1000000-0000-4000-8000-000000000002', 'FRESH', 'READY', NULL, 0, now(), now());

INSERT INTO application_checklist_item (id, application_id, document_type_code, availability, updated_at) VALUES
('c1000000-0000-4000-8000-0000000000e1','c0000000-0000-4000-8000-0000000000d1','INCOME_CERT','AVAILABLE',now()),
('c1000000-0000-4000-8000-0000000000e2','c0000000-0000-4000-8000-0000000000d1','CASTE_CERT','AVAILABLE',now()),
('c1000000-0000-4000-8000-0000000000e3','c0000000-0000-4000-8000-0000000000d1','MARKSHEET','MISSING',now()),
('c1000000-0000-4000-8000-0000000000e4','c0000000-0000-4000-8000-0000000000d1','DOMICILE_PROOF','AVAILABLE',now()),
('c1000000-0000-4000-8000-0000000000e5','c0000000-0000-4000-8000-0000000000d1','BANK_PASSBOOK','NOT_SURE',now()),
('c1000000-0000-4000-8000-0000000000f1','c0000000-0000-4000-8000-0000000000d2','INCOME_CERT','AVAILABLE',now()),
('c1000000-0000-4000-8000-0000000000f2','c0000000-0000-4000-8000-0000000000d2','MARKSHEET','AVAILABLE',now()),
('c1000000-0000-4000-8000-0000000000f3','c0000000-0000-4000-8000-0000000000d2','BONAFIDE_CERT','AVAILABLE',now()),
('c1000000-0000-4000-8000-0000000000f4','c0000000-0000-4000-8000-0000000000d2','BANK_PASSBOOK','AVAILABLE',now());

-- ============================================================
-- Saved scholarships
-- ============================================================
INSERT INTO saved_scholarship (scholarship_id, student_id, saved_version_id, created_at) VALUES
('a1000000-0000-4000-8000-000000000002', 2, 'b1000000-0000-4000-8000-000000000002', now()),
('a1000000-0000-4000-8000-000000000001', 4, 'b1000000-0000-4000-8000-000000000001', now());

COMMIT;

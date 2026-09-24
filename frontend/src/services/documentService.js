/**
 * documentService.js — Manages student uploaded documents and admin guideline documents for RAG ingestion
 * Conforms to SRS §16, §24 and design.md §35.11, §35.19
 */

const DEFAULT_STUDENT_DOCS = [
  {
    id: 1,
    name: 'Aadhaar_Card_Verified.pdf',
    category: 'Identity',
    size: '1.2 MB',
    uploadedAt: 'Sep 05, 2026',
    status: 'VERIFIED',
    type: 'PDF',
  },
  {
    id: 2,
    name: 'Income_Certificate_Tehsildar_2025.pdf',
    category: 'Financial',
    size: '1.8 MB',
    uploadedAt: 'Sep 06, 2026',
    status: 'VERIFIED',
    type: 'PDF',
  },
  {
    id: 3,
    name: 'OBC_Caste_Certificate_State.pdf',
    category: 'Category / Reservation',
    size: '1.4 MB',
    uploadedAt: 'Sep 06, 2026',
    status: 'VERIFIED',
    type: 'PDF',
  },
  {
    id: 4,
    name: 'Graduation_Final_Marksheet_74.8.pdf',
    category: 'Academic',
    size: '2.4 MB',
    uploadedAt: 'Sep 08, 2026',
    status: 'VERIFIED',
    type: 'PDF',
  },
  {
    id: 5,
    name: 'College_ID_Fee_Receipt_2026.pdf',
    category: 'Academic',
    size: '890 KB',
    uploadedAt: 'Sep 10, 2026',
    status: 'VERIFIED',
    type: 'PDF',
  },
];

const DEFAULT_GUIDELINES = [
  {
    id: 1,
    name: 'UP_Post_Matric_Guidelines_2025-26.pdf',
    scholarshipName: 'Post-Matric Scholarship Scheme for SC/ST/OBC Students',
    size: '3.4 MB',
    uploadedAt: 'Aug 15, 2026',
    status: 'INDEXED',
    chunkCount: 48,
    embeddingModel: 'all-MiniLM-L6-v2 (384-dim)',
    vectorDb: 'Qdrant (scholarship_chunks collection)',
  },
  {
    id: 2,
    name: 'MoE_Central_Sector_Guidelines.pdf',
    scholarshipName: 'Central Sector Scheme of Scholarships for College Students',
    size: '2.1 MB',
    uploadedAt: 'Aug 20, 2026',
    status: 'INDEXED',
    chunkCount: 34,
    embeddingModel: 'all-MiniLM-L6-v2 (384-dim)',
    vectorDb: 'Qdrant (scholarship_chunks collection)',
  },
  {
    id: 3,
    name: 'AICTE_Pragati_Scheme_Guidelines.pdf',
    scholarshipName: 'AICTE Pragati Scholarship Scheme for Girl Students',
    size: '1.8 MB',
    uploadedAt: 'Sep 01, 2026',
    status: 'INDEXED',
    chunkCount: 26,
    embeddingModel: 'all-MiniLM-L6-v2 (384-dim)',
    vectorDb: 'Qdrant (scholarship_chunks collection)',
  },
  {
    id: 4,
    name: 'MCM_Minority_Affairs_Scheme.pdf',
    scholarshipName: 'Merit-cum-Means Scholarship for Professional & Technical Courses',
    size: '1.5 MB',
    uploadedAt: 'Sep 05, 2026',
    status: 'INDEXED',
    chunkCount: 22,
    embeddingModel: 'all-MiniLM-L6-v2 (384-dim)',
    vectorDb: 'Qdrant (scholarship_chunks collection)',
  },
  {
    id: 5,
    name: 'NSP_Common_Document_Matrix_2026.pdf',
    scholarshipName: 'All Schemes (Global Policy)',
    size: '4.2 MB',
    uploadedAt: 'Sep 10, 2026',
    status: 'INDEXED',
    chunkCount: 62,
    embeddingModel: 'all-MiniLM-L6-v2 (384-dim)',
    vectorDb: 'Qdrant (scholarship_chunks collection)',
  },
];

const documentService = {
  getStudentDocuments: async () => {
    const saved = localStorage.getItem('student_documents_data');
    if (!saved) {
      localStorage.setItem('student_documents_data', JSON.stringify(DEFAULT_STUDENT_DOCS));
      return DEFAULT_STUDENT_DOCS;
    }
    return JSON.parse(saved);
  },

  uploadStudentDocument: async (docData) => {
    const all = await documentService.getStudentDocuments();
    const newDoc = {
      id: Date.now(),
      name: docData.name,
      category: docData.category || 'General',
      size: docData.size || '1.5 MB',
      uploadedAt: 'Just now',
      status: 'VERIFIED',
      type: 'PDF',
    };
    const updated = [newDoc, ...all];
    localStorage.setItem('student_documents_data', JSON.stringify(updated));
    return newDoc;
  },

  deleteStudentDocument: async (id) => {
    const all = await documentService.getStudentDocuments();
    const updated = all.filter((d) => d.id !== id);
    localStorage.setItem('student_documents_data', JSON.stringify(updated));
    return { success: true };
  },

  // Guidelines for Admin RAG
  getGuidelines: async () => {
    const saved = localStorage.getItem('rag_guidelines_data');
    if (!saved) {
      localStorage.setItem('rag_guidelines_data', JSON.stringify(DEFAULT_GUIDELINES));
      return DEFAULT_GUIDELINES;
    }
    return JSON.parse(saved);
  },

  uploadGuideline: async (fileData) => {
    const all = await documentService.getGuidelines();
    const newGuide = {
      id: Date.now(),
      name: fileData.name,
      scholarshipName: fileData.scholarshipName || 'General Scheme Guidelines',
      size: fileData.size || '2.0 MB',
      uploadedAt: 'Just now',
      status: 'INDEXED',
      chunkCount: Math.floor(20 + Math.random() * 30),
      embeddingModel: 'all-MiniLM-L6-v2 (384-dim)',
      vectorDb: 'Qdrant (scholarship_chunks collection)',
    };
    const updated = [newGuide, ...all];
    localStorage.setItem('rag_guidelines_data', JSON.stringify(updated));
    return newGuide;
  },

  reindexGuideline: async (id) => {
    const all = await documentService.getGuidelines();
    const updated = all.map((g) => {
      if (g.id === id) {
        return {
          ...g,
          status: 'INDEXED',
          uploadedAt: 'Re-indexed just now',
        };
      }
      return g;
    });
    localStorage.setItem('rag_guidelines_data', JSON.stringify(updated));
    return updated.find((g) => g.id === id);
  },
};

export default documentService;

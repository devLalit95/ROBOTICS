import React, { useState, useEffect } from 'react';
import {
  FolderOpen,
  UploadCloud,
  FileText,
  ShieldCheck,
  Plus,
  Download,
  Eye,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import DocumentCard from '../components/documents/DocumentCard';
import FileUpload from '../components/documents/FileUpload';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useToast } from '../context/ToastContext';
import documentService from '../services/documentService';

/**
 * DocumentsPage conforming to design.md §35.11
 * Grid/list of DocumentCards grouped by category, file upload dropzone
 */
const DocumentsPage = () => {
  const { addToast } = useToast();
  const [documents, setDocuments] = useState([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [activePreviewDoc, setActivePreviewDoc] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Academic');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await documentService.getStudentDocuments();
        setDocuments(data);
      } catch (e) {
        console.error('Failed to load documents:', e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleFileUpload = async (fileInfo) => {
    const created = await documentService.uploadStudentDocument({
      name: fileInfo.name,
      category: selectedCategory,
      size: fileInfo.size,
    });
    setDocuments((prev) => [created, ...prev]);
    setIsUploadModalOpen(false);
    addToast({
      type: 'success',
      title: 'Document Uploaded',
      message: `${fileInfo.name} was successfully uploaded and verified.`,
    });
  };

  const handleDelete = async (id) => {
    await documentService.deleteStudentDocument(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    addToast({
      type: 'info',
      title: 'Document Deleted',
      message: 'Document deleted from your vault.',
    });
  };

  const categories = ['All Documents', 'Academic', 'Financial', 'Identity', 'Category / Reservation'];

  const filteredDocs = (category) => {
    if (category === 'All Documents') return documents;
    return documents.filter((d) => (d.category || '').toLowerCase().includes(category.toLowerCase().split('/')[0].trim()));
  };

  return (
    <AppShell title="My Document Vault">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-h2 font-semibold text-primary">Student Documents</h2>
          <p className="text-body-sm text-secondary">
            Verified academic, income, and category certificates for instant scholarship applications
          </p>
        </div>

        <Button
          variant="primary"
          size="medium"
          onClick={() => setIsUploadModalOpen(true)}
          icon={Plus}
        >
          Upload New Document
        </Button>
      </div>

      {/* Categorized Document Groups (§35.11) */}
      <div className="space-y-8">
        {['Academic', 'Financial', 'Identity', 'Category / Reservation'].map((catName) => {
          const docsInCat = filteredDocs(catName);
          return (
            <div key={catName}>
              <div className="flex items-center justify-between pb-2 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <div className="flex items-center gap-2">
                  <h3 className="text-h4 font-semibold text-primary">{catName} Certificates</h3>
                  <span className="text-caption font-semibold text-muted bg-surface-sunken px-2 py-0.5 rounded-sm">
                    {docsInCat.length} files
                  </span>
                </div>
              </div>

              {docsInCat.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {docsInCat.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      onView={(d) => setActivePreviewDoc(d)}
                      onDownload={(d) => addToast({ type: 'success', title: 'Download Started', message: `Downloading ${d.name}` })}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              ) : (
                <div className="card text-center p-6" style={{ backgroundColor: 'var(--color-surface-sunken)', borderStyle: 'dashed' }}>
                  <p className="text-body-sm text-muted">No {catName.toLowerCase()} certificates uploaded yet.</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <Modal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          title="Upload Certificate"
          subtitle="PDF or high resolution scan up to 5MB"
        >
          <div className="space-y-4">
            <div className="form-group">
              <label className="form-label">Certificate Category</label>
              <select
                className="select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="Academic">Academic (Marksheet / Bonafide / Fee Receipt)</option>
                <option value="Financial">Financial (Income Certificate)</option>
                <option value="Identity">Identity (Aadhaar / Domicile)</option>
                <option value="Category / Reservation">Category / Reservation (Caste Certificate)</option>
              </select>
            </div>

            <FileUpload
              label="Select Document File"
              onFileSelect={handleFileUpload}
            />
          </div>
        </Modal>
      )}

      {/* Preview Modal */}
      {activePreviewDoc && (
        <Modal
          isOpen={!!activePreviewDoc}
          onClose={() => setActivePreviewDoc(null)}
          title={activePreviewDoc.name}
          subtitle={`${activePreviewDoc.category} · ${activePreviewDoc.size} · Status: ${activePreviewDoc.status}`}
        >
          <div
            className="flex flex-col items-center justify-center p-12 text-center"
            style={{ backgroundColor: 'var(--color-surface-sunken)', borderRadius: 'var(--radius-sm)' }}
          >
            <FileText className="w-16 h-16 text-brand mb-3" />
            <h4 className="text-body font-semibold text-primary">{activePreviewDoc.name}</h4>
            <p className="text-caption text-secondary mt-1">Official verified PDF document stream</p>
            <div className="flex gap-2 mt-4">
              <Button
                variant="primary"
                size="small"
                onClick={() => addToast({ type: 'success', title: 'File Downloaded', message: `Downloaded ${activePreviewDoc.name}` })}
                icon={Download}
              >
                Download PDF
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default DocumentsPage;

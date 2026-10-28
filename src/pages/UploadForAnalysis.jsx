import { useState } from 'react';
import uploadIcon from '../assets/upload-icon.svg';
import { FileText } from 'lucide-react';
import trash from '../assets/trash.svg';
import success from '../assets/success.svg';
import FilePDF from '../assets/file-pdf.svg'
import { Spinner } from '../components/Spinner';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
];
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.jpg', '.jpeg', '.png'];

const UploadForAnalysis = ({ 
  selectedOption = "analysis", 
  files = [], 
  setFiles, 
  isLoading = false, 
  onActionTrigger 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const showTemporaryError = (message) => {
    setError(message);
    setTimeout(() => setError(""), 4000);
  };

  const validateAndAddFiles = (newFiles) => {
    const fileList = Array.from(newFiles);
    const validFiles = [];
    let hasDuplicateError = false;
    let hasSizeError = false;
    let hasTypeError = false;

    fileList.forEach((file) => {
      // 1. Format Validation (Extension + MIME fallback)
      const fileExtension = `.${file.name.split('.').pop().toLowerCase()}`;
      const isValidType = ALLOWED_MIME_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(fileExtension);
      
      if (!isValidType) {
        hasTypeError = true;
        return;
      }

      // 2. Duplicate Check
      const isDuplicate = files.some(
        (existingFile) => existingFile.name === file.name && existingFile.size === file.size
      );

      if (isDuplicate) {
        hasDuplicateError = true;
        return;
      }

      // 3. Size Check
      if (file.size <= MAX_FILE_SIZE) {
        validFiles.push(file);
      } else {
        hasSizeError = true;
      }
    });

    if (hasTypeError) {
      showTemporaryError("Unsupported format. Allowed: .pdf, .docx, .jpg, .png.");
    } else if (hasDuplicateError) {
      showTemporaryError("You've already uploaded a file with the same name and size.");
    } else if (hasSizeError) {
      showTemporaryError("One or more files exceed the 10MB limit.");
    }

    if (validFiles.length > 0 && setFiles) {
      setFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const removeFile = (indexToRemove) => {
    if (setFiles) {
      setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isLoading) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isLoading && e.dataTransfer.files) {
      validateAndAddFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files) {
      validateAndAddFiles(e.target.files);
      e.target.value = ""; // Reset input value so same file can be re-added if previously removed
    }
  };

  return (
    <div className="w-full max-w-md mx-auto mb-4 font-geist">
      <h2 className="text-xl font-medium text-[#424242] mb-4">
        {selectedOption === "analysis" ? "Upload Documents" : "Upload Practice Materials"}
      </h2>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative h-56 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all px-4 text-center ${
          isDragging 
            ? "border-[#0052cc] bg-[#f0f7ff]" 
            : "border-[#e0e0e0] bg-[#fafafa]"
        } ${isLoading ? "opacity-50 pointer-events-none" : ""}`}
      >
        <input 
          type="file" 
          multiple
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          disabled={isLoading}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />

        <div className="my-3 bg-white p-4 rounded-full shadow-sm">
          <img src={uploadIcon} alt="Upload Icon" className="w-6 h-6 text-[#424242]" />
        </div>
        <p className="text-[#424242] font-medium">
          Upload documents
        </p>
        <button 
          type="button"
          tabIndex={-1}
          className="bg-[#0052CC] text-[12px] text-white px-4 py-2 block mx-auto rounded-full my-3 pointer-events-none"
        >
          Select files
        </button>
        <p className="text-[#989898] text-xs">
          Allowed formats: .pdf, .docx, .jpg & .png (less than 10MB)
        </p>
      </div>

      {error && <p className="text-red-500 text-xs mt-2 text-center animate-in fade-in">{error}</p>}

      {/* Uploaded Documents List */}
      {files.length > 0 && (
        <div className={`mt-6 space-y-3 bg-[#fafafa] max-h-[200px] overflow-y-auto px-3 py-4 rounded-2xl`}>
          {files.map((f, index) =>{ 
            const handleFileType = (file) =>{
              if ( file.type === 'application/pdf') {
                return (<img src={FilePDF} alt="PDF" />)
              }
            }
            return(
            <div 
              key={`${f.name}-${f.size}-${index}`} 
              className="flex items-center justify-between p-3 bg-white rounded-xl shadow-xs animate-in fade-in slide-in-from-bottom-1"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 rounded-lg bg-gray-50 text-[#424242]">
                  {handleFileType(f)}
                </div>
                <div className="overflow-hidden text-left">
                  <p className="text-sm font-medium text-[#424242] truncate max-w-[180px]">
                    {f.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-[#989898]">
                      {(f.size / 1024).toFixed(1)} KB ●
                    </p>
                    <span className="flex items-center text-xs text-[#17B26A]">
                      <img src={success} alt="Uploaded" className="h-3 w-3 mr-1" />
                      Ready
                    </span>
                  </div>
                </div>
              </div>
              
              <button 
                type="button"
                disabled={isLoading}
                onClick={() => removeFile(index)}
                className="p-1.5 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
              >
                <img src={trash} alt="Delete file" className="w-4 h-4" />
              </button>
            </div>
          )})}
        </div>
      )}

      {files.length > 0 && (
        <p className="text-[#989898] text-xs text-center mt-3">
          Your documents are processed securely and privately.
        </p>
      )}

      <button
        onClick={() => onActionTrigger && onActionTrigger("analysis")}
        className={
          files.length > 0 && !isLoading
            ? "bg-[#0052CC] text-[16px] font-medium text-white px-8 py-3 block mx-auto rounded-full my-4 hover:bg-[#0041a3] transition-colors cursor-pointer shadow-sm" 
            : "bg-[#cccccc] text-[#999999] text-[16px] font-medium py-3 px-8 block mx-auto rounded-full my-4 cursor-not-allowed"
        }
        type="button"
        disabled={files.length === 0 || isLoading}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span>Analysing</span>
            <Spinner size="sm" color="text-white" />
          </span>
        ) : (
          "Analyse"
        )}
      </button>
    </div>
  );
};

export default UploadForAnalysis;
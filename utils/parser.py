
import PyPDF2
import docx
import io

def extract_text_from_pdf(file_stream):
    """Extract text from a PDF file using PyPDF2."""
    reader = PyPDF2.PdfReader(file_stream)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text
    return text

def extract_text_from_docx(file_stream):
    """Extract text from a DOCX file."""
    doc = docx.Document(file_stream)
    return "\n".join([para.text for para in doc.paragraphs])

def extract_text(file):
    """
    Main function to extract text from uploaded file.
    Supports PDF, DOCX, and TXT.
    """
    filename = file.filename.lower()
    
    if filename.endswith('.pdf'):
        return extract_text_from_pdf(file)
    elif filename.endswith('.docx'):
        return extract_text_from_docx(file)
    elif filename.endswith('.txt'):
        # Read text file with proper encoding
        return file.read().decode('utf-8', errors='ignore')
    else:
        raise ValueError("Unsupported file type. Please upload PDF, DOCX, or TXT.")
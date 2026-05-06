import os
import fitz  # PyMuPDF
from pdf2docx import Converter
from PIL import Image, UnidentifiedImageError
from docx2pdf import convert
import zipfile
import io

def convert_pdf_to_word(input_path: str, output_path: str):
    try:
        cv = Converter(input_path)
        # Advanced settings for professional-grade extraction:
        # - is_allow_overlap=True: Keeps images overlapping with text.
        # - is_extract_graphic=True: CAPTURES LOGOS AND DIAGRAMS (vector shapes) as images.
        # - multi_processing=True: Uses all CPU cores for speed on large files.
        # - lines_ratio=0.7: Higher sensitivity for grouping text and graphics correctly.
        cv.convert(output_path, start=0, end=None, multi_processing=True, is_allow_overlap=True, is_extract_graphic=True, lines_ratio=0.7)
        cv.close()
    except Exception as e:
        raise ValueError(f"Failed to convert PDF to Word: {str(e)}")

def convert_word_to_pdf(input_path: str, output_path: str):
    try:
        convert(input_path, output_path)
    except Exception as e:
        raise ValueError(f"Failed to convert Word to PDF: {str(e)}")

def convert_pdf_to_text(input_path: str, output_path: str):
    try:
        doc = fitz.open(input_path)
        text = ""
        for page in doc:
            text += page.get_text()
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(text)
    except Exception as e:
        raise ValueError(f"Failed to extract text from PDF: {str(e)}")

def convert_image_format(input_path: str, output_path: str, format: str):
    try:
        with Image.open(input_path) as im:
            if format.upper() in ["JPEG", "JPG"]:
                # Handle transparency for JPEG by pasting on white background
                if im.mode in ("RGBA", "P"):
                    im = im.convert("RGBA")
                    background = Image.new("RGB", im.size, (255, 255, 255))
                    background.paste(im, mask=im.split()[3])
                    im = background
                else:
                    im = im.convert("RGB")
            else:
                if im.mode == "RGBA" and format.upper() == "PNG":
                    pass # Keep transparency for PNG
                else:
                    im = im.convert("RGB")
            
            im.save(output_path, format=format, quality=95)
    except UnidentifiedImageError:
        raise ValueError(f"Invalid image format or corrupt file.")
    except Exception as e:
        raise ValueError(f"Failed to convert image to {format}: {str(e)}")

def merge_pdfs(input_paths: list, output_path: str):
    try:
        result = fitz.open()
        for path in input_paths:
            with fitz.open(path) as doc:
                result.insert_pdf(doc)
        result.save(output_path)
        result.close()
    except Exception as e:
        raise ValueError(f"Failed to merge PDFs: {str(e)}")

def split_pdf(input_path: str, output_path: str, page_range_str: str):
    """
    Splits a PDF based on a user-provided range string like '1-2' or '5'.
    Uses 0-based indexing for fitz (PyMuPDF).
    """
    try:
        # Open the source document
        src_doc = fitz.open(input_path)
        total_pages = len(src_doc)
        
        # Create a new document for the result
        new_doc = fitz.open()

        # Clean the input string and split by commas (to support multiple ranges if needed)
        # Requirement: Handle "1-2" or "3-5" safely
        parts = page_range_str.replace(" ", "").split(',')
        
        for part in parts:
            if not part:
                continue
                
            if '-' in part:
                # Handle range like '1-3'
                start_str, end_str = part.split('-')
                start_page = int(start_str)
                end_page = int(end_str)
                
                # Convert 1-based user input to 0-based indexing
                # e.g., User wants pages 1-2 -> fitz needs from_page=0, to_page=1
                start_idx = max(0, start_page - 1)
                end_idx = min(total_pages - 1, end_page - 1)
                
                if start_idx <= end_idx:
                    # insert_pdf appends the specified range to new_doc
                    new_doc.insert_pdf(src_doc, from_page=start_idx, to_page=end_idx)
            else:
                # Handle single page like '5'
                page_num = int(part)
                idx = page_num - 1
                
                if 0 <= idx < total_pages:
                    # For a single page, from_page and to_page are the same index
                    new_doc.insert_pdf(src_doc, from_page=idx, to_page=idx)

        # Final check: did we actually add any pages?
        if len(new_doc) == 0:
            new_doc.close()
            src_doc.close()
            raise ValueError("No valid pages were extracted based on your input.")

        # Save the new PDF
        new_doc.save(output_path)
        
        # Proper cleanup
        new_doc.close()
        src_doc.close()
        
    except ValueError as ve:
        raise ValueError(f"Invalid page range format: {str(ve)}")
    except Exception as e:
        if 'src_doc' in locals(): src_doc.close()
        if 'new_doc' in locals(): new_doc.close()
        raise ValueError(f"Failed to split PDF: {str(e)}")

def pdf_to_images(input_path: str, output_dir: str):
    try:
        doc = fitz.open(input_path)
        num_pages = len(doc)
        
        if num_pages == 0:
            doc.close()
            raise ValueError("PDF has no pages")

        if num_pages == 1:
            # Single page -> return PNG
            output_filename = "page_1.png"
            output_path = os.path.join(output_dir, output_filename)
            page = doc.load_page(0)
            # Optimized resolution (1.5x) for better performance
            pix = page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
            pix.save(output_path)
            doc.close()
            return output_path, output_filename
        else:
            # Multi page -> return ZIP
            output_filename = "images.zip"
            output_path = os.path.join(output_dir, output_filename)
            with zipfile.ZipFile(output_path, 'w') as zipf:
                for i in range(num_pages):
                    page = doc.load_page(i)
                    # Optimized resolution (1.5x) for better performance
                    pix = page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
                    img_data = pix.tobytes("png")
                    zipf.writestr(f"page_{i+1}.png", img_data)
            doc.close()
            return output_path, output_filename
    except Exception as e:
        if 'doc' in locals(): doc.close()
        raise ValueError(f"Failed to convert PDF to images: {str(e)}")

def images_to_pdf(input_paths: list, output_path: str):
    try:
        doc = fitz.open()
        for path in input_paths:
            img_doc = fitz.open(path)
            pdf_bytes = img_doc.convert_to_pdf()
            img_pdf = fitz.open("pdf", pdf_bytes)
            doc.insert_pdf(img_pdf)
        doc.save(output_path)
        doc.close()
    except Exception as e:
        raise ValueError(f"Failed to convert images to PDF: {str(e)}")

def resize_image(input_path: str, output_path: str, width: int, height: int):
    try:
        with Image.open(input_path) as im:
            resized = im.resize((width, height), Image.Resampling.LANCZOS)
            resized.save(output_path)
    except Exception as e:
        raise ValueError(f"Failed to resize image: {str(e)}")

def compress_image(input_path: str, output_path: str, quality: int):
    try:
        with Image.open(input_path) as im:
            rgb_im = im.convert("RGB")
            rgb_im.save(output_path, "JPEG", quality=quality, optimize=True)
    except Exception as e:
        raise ValueError(f"Failed to compress image: {str(e)}")

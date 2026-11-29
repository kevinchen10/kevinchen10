import pymupdf as fitz


def make_question_pdf(pages: int = 2, size: tuple[float, float] = (612, 792)) -> bytes:
    """A simple question PDF. Text runs near the page edges to test scaling."""
    doc = fitz.open()
    for i in range(pages):
        page = doc.new_page(width=size[0], height=size[1])
        page.insert_text((20, 30), f"Page {i + 1}: Questions", fontsize=14)
        page.insert_text((20, 80), "1. What is 2 + 3?", fontsize=12)
        page.insert_text((20, size[1] - 20), "End of page", fontsize=10)
    data = doc.tobytes()
    doc.close()
    return data

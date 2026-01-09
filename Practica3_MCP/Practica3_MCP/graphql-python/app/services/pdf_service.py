from reportlab.pdfgen import canvas
from io import BytesIO

class PDFService:
    @staticmethod
    def generate_pdf(contract):
        buffer = BytesIO()
        p = canvas.Canvas(buffer)

        p.drawString(100, 750, f"Contrato ID: {contract.id}")
        p.drawString(100, 730, f"Cliente: {contract.client_name}")
        p.drawString(100, 710, "Este es tu contrato generado automáticamente.")
        
        p.save()

        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes

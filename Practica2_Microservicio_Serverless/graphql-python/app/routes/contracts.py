from fastapi import APIRouter, HTTPException
from app.services.contract_service import ContractService
from app.services.pdf_service import PDFService
from fastapi.responses import Response

router = APIRouter()

@router.get("/contracts/{contract_id}/pdf")
async def get_contract_pdf(contract_id: str):
    contract = ContractService.get_contract_by_id(contract_id)

    if not contract:
        raise HTTPException(status_code=404, detail="Contrato no existe")

    pdf_bytes = PDFService.generate_pdf(contract)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=contrato_{contract_id}.pdf"
        }
    )

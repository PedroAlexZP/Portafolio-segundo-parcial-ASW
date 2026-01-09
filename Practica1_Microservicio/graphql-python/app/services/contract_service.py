class ContractService:
    @staticmethod
    def get_contract_by_id(contract_id: str):
        # Aquí debes traer el contrato desde tu REST (Node/TS)
        # Te dejo un dummy para que arranque
        return {
            "id": contract_id,
            "client_name": "Cliente Demo"
        }

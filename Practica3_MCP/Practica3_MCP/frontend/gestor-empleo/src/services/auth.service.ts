export class authService{
    static async login(correo: string, password: string){
        const API = import.meta.env.VITE_API_URL;

        const res = await fetch(`${API}/auth/login`,{
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({correo, password}),
        });

        if(!res.ok){
            const error = await res.json();
            throw new Error(error.message || 'Error al iniciar sesion');
        }
        return await res.json();
    }
}